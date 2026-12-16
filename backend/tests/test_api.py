from datetime import UTC, datetime, timedelta
from io import BytesIO

import pandas as pd
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.main import app
from app.models import Anomaly, Building, EnergyReading, Prediction
from app.services import ai_engine


def add_building(db: Session, code: str = "CS001") -> Building:
    building = Building(
        code=code,
        name="Computer Science Block",
        building_type="Academic",
        location="Main Campus",
    )
    db.add(building)
    db.commit()
    db.refresh(building)
    return building


def add_hourly_readings(
    db: Session,
    building: Building,
    *,
    count: int = 168,
    gap_at: int | None = None,
    offset: float = 0.0,
) -> list[EnergyReading]:
    start = datetime(2026, 1, 1, tzinfo=UTC)
    readings = []
    for index in range(count):
        actual_index = index + 1 if gap_at is not None and index >= gap_at else index
        timestamp = start + timedelta(hours=actual_index)
        readings.append(
            EnergyReading(
                building_id=building.id,
                timestamp=timestamp,
                electricity_kw=10.0 + offset + index,
                cooling_kw=5.0 + offset + index,
                heating_kw=3.0 + offset + index,
                hot_water_kw=2.0 + offset + index,
            )
        )
    db.add_all(readings)
    db.commit()
    return readings


def test_database_errors_are_redacted_and_request_ids_are_validated(client):
    original_dependency = app.dependency_overrides[get_db]

    def failing_db():
        raise SQLAlchemyError("database password must not appear in the response")
        yield

    app.dependency_overrides[get_db] = failing_db
    try:
        safe_id = client.get(
            "/api/buildings/",
            headers={"X-Request-ID": "test-request.123"},
        )
        assert safe_id.status_code == 503
        assert safe_id.json()["request_id"] == "test-request.123"
        assert safe_id.headers["X-Request-ID"] == "test-request.123"
        assert "password" not in safe_id.text

        unsafe_id = client.get(
            "/api/buildings/",
            headers={"X-Request-ID": "invalid request/id"},
        )
        assert unsafe_id.status_code == 503
        assert unsafe_id.json()["request_id"] != "invalid request/id"
        assert unsafe_id.headers["X-Request-ID"] == unsafe_id.json()["request_id"]
    finally:
        app.dependency_overrides[get_db] = original_dependency


def test_health_and_building_crud(client):
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["components"]["database"] == "healthy"

    created = client.post(
        "/api/buildings/",
        json={
            "code": " cs001 ",
            "name": "Computer Science Block",
            "building_type": "Academic",
            "location": "Main Campus",
        },
    )
    assert created.status_code == 201
    assert created.json()["code"] == "CS001"

    duplicate = client.post(
        "/api/buildings/",
        json={
            "code": "CS001",
            "name": "Duplicate",
            "building_type": "Academic",
        },
    )
    assert duplicate.status_code == 409
    assert client.get("/api/buildings/").json()[0]["name"] == "Computer Science Block"
    assert client.get(f"/api/buildings/{created.json()['id']}").status_code == 200
    assert client.get("/api/buildings/999").status_code == 404


def test_csv_upload_aliases_history_summary_and_idempotency(client, db_session):
    add_building(db_session)
    csv_text = (
        "timestamp,electricity_kw,cooling_kw,heating_kw,hot_water_kw\n"
        "2026-01-01T00:00:00Z,10,1,2,3\n"
        "2026-01-01T01:00:00Z,12,2,3,4\n"
    )
    upload = client.post(
        "/api/energy/upload",
        data={"building_code": "cs001"},
        files={"file": ("readings.csv", BytesIO(csv_text.encode()), "text/csv")},
    )
    assert upload.status_code == 201
    assert upload.json()["inserted_rows"] == 2
    assert upload.json()["unit"] == "kW"

    history = client.get("/api/energy/history?building_code=CS001&limit=10")
    assert history.status_code == 200
    assert history.json()["total_readings"] == 2
    assert [row["electricity_kw"] for row in history.json()["readings"]] == [10, 12]

    summary = client.get("/api/energy/summary?building_code=CS001")
    assert summary.status_code == 200
    assert summary.json()["by_energy_type"]["electricity"]["average_kw"] == 11.0
    assert summary.json()["unit"] == "kW"
    assert "not energy totals in kWh" in summary.json()["note"]

    duplicate_upload = client.post(
        "/api/energy/upload",
        data={"building_code": "CS001"},
        files={"file": ("readings.csv", BytesIO(csv_text.encode()), "text/csv")},
    )
    assert duplicate_upload.status_code == 201
    assert duplicate_upload.json()["inserted_rows"] == 0
    assert duplicate_upload.json()["skipped_duplicates"] == 2


def test_csv_upload_rejects_bad_units_headers_values_and_conflicting_duplicates(client, db_session):
    add_building(db_session)

    missing = client.post(
        "/api/energy/upload",
        data={"building_code": "CS001"},
        files={"file": ("bad.csv", b"date,gas_kw\n2026-01-01,2\n", "text/csv")},
    )
    assert missing.status_code == 400

    negative = client.post(
        "/api/energy/upload",
        data={"building_code": "CS001"},
        files={
            "file": (
                "negative.csv",
                b"Date,Electricity_kW\n2026-01-01T00:00:00Z,-1\n",
                "text/csv",
            )
        },
    )
    assert negative.status_code == 400

    duplicate_time = client.post(
        "/api/energy/upload",
        data={"building_code": "CS001"},
        files={
            "file": (
                "conflict.csv",
                b"Date,Electricity_kW\n2026-01-01T00:00:00Z,1\n2026-01-01T00:00:00Z,2\n",
                "text/csv",
            )
        },
    )
    assert duplicate_time.status_code == 400

    unknown_building = client.post(
        "/api/energy/upload",
        data={"building_code": "MISSING"},
        files={"file": ("readings.csv", b"Date,Electricity_kW\n", "text/csv")},
    )
    assert unknown_building.status_code == 404


def test_csv_upload_enforces_file_and_row_limits(client, db_session):
    building = add_building(db_session)

    oversized = client.post(
        "/api/energy/upload",
        data={"building_code": building.code},
        files={
            "file": (
                "oversized.csv",
                b"x" * (1024 * 1024 + 1),
                "text/csv",
            )
        },
    )
    assert oversized.status_code == 413

    start = datetime(2026, 1, 1, tzinfo=UTC)
    rows = ["Date,Electricity_kW\n"]
    rows.extend(f"{(start + timedelta(minutes=index)).isoformat()},1\n" for index in range(10_001))
    too_many_rows = client.post(
        "/api/energy/upload",
        data={"building_code": building.code},
        files={"file": ("too-many.csv", "".join(rows).encode(), "text/csv")},
    )
    assert too_many_rows.status_code == 413
    assert db_session.query(EnergyReading).count() == 0


def test_history_requires_known_building_and_timezone_aware_date_filters(client, db_session):
    add_building(db_session)
    assert client.get("/api/energy/history?building_code=NOPE").status_code == 404
    naive = client.get("/api/energy/history?building_code=CS001&start=2026-01-01T00:00:00")
    assert naive.status_code == 422
    reversed_range = client.get(
        "/api/energy/history?building_code=CS001"
        "&start=2026-01-02T00:00:00Z&end=2026-01-01T00:00:00Z"
    )
    assert reversed_range.status_code == 422


def test_forecast_requires_consecutive_168_hour_history(client, db_session, monkeypatch):
    building = add_building(db_session)
    add_hourly_readings(db_session, building, count=167)
    insufficient = client.get("/api/ai/forecast?building_code=CS001&energy_type=electricity")
    assert insufficient.status_code == 422

    db_session.query(EnergyReading).delete()
    db_session.commit()
    add_hourly_readings(db_session, building, count=168, gap_at=60)
    gap = client.post(
        "/api/predictions/run",
        json={"building_code": "CS001", "energy_type": "electricity"},
    )
    assert gap.status_code == 422
    assert "consecutive" in gap.json()["detail"]

    db_session.query(EnergyReading).delete()
    db_session.commit()
    add_hourly_readings(db_session, building, count=168)

    target_columns = {
        "electricity": "Electricity_kW",
        "cooling": "Cooling load (kW)",
        "heating": "Heating load (kW)",
        "hot_water": "Hot water load (kW)",
    }

    def fake_forecast(history, *, energy_type):
        assert len(history) == 168
        target_column = target_columns[energy_type]
        assert target_column in history.columns
        next_hour = pd.Timestamp(history["Date"].iloc[-1]) + pd.Timedelta(hours=1)
        return {
            "energy_type": energy_type,
            "target": target_column,
            "forecast_timestamp": next_hour.isoformat(),
            "predicted_value_kw": 200.5,
            "unit": "kW",
            "method": "test-double",
            "forecast_horizon": "next hour",
            "status": "success",
        }

    monkeypatch.setattr(
        ai_engine,
        "engine_function",
        lambda name: fake_forecast if name == "forecast" else None,
    )
    forecast = client.post(
        "/api/predictions/run",
        json={"building_code": "CS001", "energy_type": "electricity"},
    )
    assert forecast.status_code == 200
    assert forecast.json()["prediction"]["predicted_value_kw"] == 200.5
    for energy_type in ("cooling", "heating", "hot_water"):
        response = client.post(
            "/api/predictions/run",
            json={"building_code": "CS001", "energy_type": energy_type},
        )
        assert response.status_code == 200
        assert response.json()["prediction"]["target"] == target_columns[energy_type]

    predicted_at = forecast.json()["prediction"]["forecast_timestamp"]
    actual_upload = client.post(
        "/api/energy/upload",
        data={"building_code": "CS001"},
        files={
            "file": (
                "actual.csv",
                (
                    "Date,Electricity_kW,Cooling load (kW),Heating load (kW),"
                    "Hot water load (kW)\n"
                    f"{predicted_at},180,10,20,30\n"
                ).encode(),
                "text/csv",
            )
        },
    )
    assert actual_upload.status_code == 201
    saved_predictions = db_session.query(Prediction).all()
    assert {item.actual_value_kw for item in saved_predictions} == {180.0, 10.0, 20.0, 30.0}

    latest = client.get("/api/predictions/latest?building_code=CS001&energy_type=electricity")
    assert latest.status_code == 200
    assert latest.json()["prediction"]["method"] == "test-double"


def test_forecast_history_is_scoped_to_requested_building(client, db_session, monkeypatch):
    first_building = add_building(db_session, "CS001")
    second_building = add_building(db_session, "LIB001")
    add_hourly_readings(db_session, first_building)
    add_hourly_readings(db_session, second_building, offset=1000.0)
    observed_first_values = []

    def fake_forecast(history, *, energy_type):
        target_column = "Electricity_kW"
        observed_first_values.append(float(history[target_column].iloc[0]))
        next_hour = pd.Timestamp(history["Date"].iloc[-1]) + pd.Timedelta(hours=1)
        return {
            "energy_type": energy_type,
            "target": target_column,
            "forecast_timestamp": next_hour.isoformat(),
            "predicted_value_kw": float(history[target_column].iloc[-1]),
            "unit": "kW",
        }

    monkeypatch.setattr(
        ai_engine,
        "engine_function",
        lambda name: fake_forecast if name == "forecast" else None,
    )
    for building_code in ("CS001", "LIB001"):
        response = client.post(
            "/api/predictions/run",
            json={"building_code": building_code, "energy_type": "electricity"},
        )
        assert response.status_code == 200
        assert response.json()["building_code"] == building_code

    assert observed_first_values == [10.0, 1010.0]


def test_forecast_invalid_type_and_missing_engine_are_controlled(client, db_session, monkeypatch):
    building = add_building(db_session)
    add_hourly_readings(db_session, building)
    invalid_type = client.get("/api/ai/forecast?building_code=CS001&energy_type=gas")
    assert invalid_type.status_code == 400

    def wrong_energy_forecast(history, *, energy_type):
        next_hour = pd.Timestamp(history["Date"].iloc[-1]) + pd.Timedelta(hours=1)
        return {
            "energy_type": "cooling",
            "target": "Electricity_kW",
            "forecast_timestamp": next_hour.isoformat(),
            "predicted_value_kw": 42.0,
            "unit": "kW",
        }

    monkeypatch.setattr(
        ai_engine,
        "engine_function",
        lambda name: wrong_energy_forecast if name == "forecast" else None,
    )
    wrong_result = client.post(
        "/api/predictions/run",
        json={"building_code": "CS001", "energy_type": "electricity"},
    )
    assert wrong_result.status_code == 502

    def negative_forecast(history, *, energy_type):
        next_hour = pd.Timestamp(history["Date"].iloc[-1]) + pd.Timedelta(hours=1)
        return {
            "energy_type": energy_type,
            "target": "Electricity_kW",
            "forecast_timestamp": next_hour.isoformat(),
            "predicted_value_kw": -1.0,
            "unit": "kW",
        }

    monkeypatch.setattr(
        ai_engine,
        "engine_function",
        lambda name: negative_forecast if name == "forecast" else None,
    )
    negative_result = client.post(
        "/api/predictions/run",
        json={"building_code": "CS001", "energy_type": "electricity"},
    )
    assert negative_result.status_code == 502

    monkeypatch.setattr(ai_engine, "engine_function", lambda name: None)
    unavailable = client.post(
        "/api/predictions/run",
        json={"building_code": "CS001", "energy_type": "electricity"},
    )
    assert unavailable.status_code == 503


def test_prediction_deviation_anomaly_list_and_refresh(client, db_session):
    building = add_building(db_session)
    timestamp = datetime(2026, 1, 1, 12, tzinfo=UTC)
    prediction = Prediction(
        building_id=building.id,
        energy_type="electricity",
        forecast_timestamp=timestamp,
        predicted_value_kw=100.0,
        target="Electricity_kW",
        unit="kW",
        method="test-model",
        forecast_horizon="next hour",
        status="success",
        result_json={"forecast_timestamp": timestamp.isoformat(), "predicted_value_kw": 100.0},
    )
    reading = EnergyReading(
        building_id=building.id,
        timestamp=timestamp,
        electricity_kw=160.0,
        cooling_kw=0.0,
        heating_kw=0.0,
        hot_water_kw=0.0,
    )
    db_session.add_all([prediction, reading])
    db_session.commit()

    detected = client.post(
        "/api/anomalies/detect",
        json={"building_code": "CS001", "energy_type": "electricity"},
    )
    assert detected.status_code == 200
    assert detected.json()["created"] == 1
    assert detected.json()["anomalies"][0]["severity"] == "medium"

    anomaly_list = client.get("/api/anomalies?building_code=CS001&severity=medium")
    assert anomaly_list.status_code == 200
    assert anomaly_list.json()["total"] == 1

    refresh = client.post("/api/ai/anomalies/refresh")
    assert refresh.status_code == 200
    assert refresh.json()["source"] == "backend_prediction_deviation_fallback"

    refreshed_list = client.get("/api/ai/anomalies")
    assert refreshed_list.status_code == 200
    assert refreshed_list.json()["source"] == "backend_database"


def test_investigation_fallback_ticket_lifecycle_and_verification(client, db_session):
    building = add_building(db_session)
    timestamp = datetime(2026, 1, 1, 12, tzinfo=UTC)
    prediction = Prediction(
        building_id=building.id,
        energy_type="electricity",
        forecast_timestamp=timestamp,
        predicted_value_kw=100.0,
        target="Electricity_kW",
        unit="kW",
        method="test-model",
        forecast_horizon="next hour",
        status="success",
        result_json={"forecast_timestamp": timestamp.isoformat(), "predicted_value_kw": 100.0},
    )
    anomaly = Anomaly(
        building_id=building.id,
        prediction=prediction,
        energy_type="electricity",
        timestamp=timestamp,
        observed_value_kw=160.0,
        expected_value_kw=100.0,
        deviation_kw=60.0,
        deviation_percent=60.0,
        direction="above",
        severity="medium",
        detector="stored_prediction_deviation",
    )
    db_session.add(anomaly)
    db_session.commit()
    db_session.refresh(anomaly)

    investigation = client.post(
        "/api/agents/investigate",
        json={"anomaly_id": anomaly.id},
    )
    assert investigation.status_code == 200
    assert investigation.json()["provider"] == "deterministic_fallback"
    assert "not been verified" in investigation.json()["possible_causes"][2]

    ticket_response = client.post(
        "/api/tickets",
        json={"anomaly_id": anomaly.id, "assigned_team": "HVAC"},
    )
    assert ticket_response.status_code == 201
    assert ticket_response.json()["status"] == "open"
    assert ticket_response.json()["priority"] == "medium"

    duplicate_ticket = client.post(
        "/api/tickets",
        json={"anomaly_id": anomaly.id},
    )
    assert duplicate_ticket.status_code == 409

    ticket_id = ticket_response.json()["id"]
    assert (
        client.patch(
            f"/api/tickets/{ticket_id}",
            json={"status": "in_progress"},
        ).json()["status"]
        == "in_progress"
    )
    resolved = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"status": "resolved", "resolution_notes": "Technician inspected the unit."},
    )
    assert resolved.status_code == 200
    assert resolved.json()["resolved_at"] is not None

    resolved_at = datetime.fromisoformat(resolved.json()["resolved_at"].replace("Z", "+00:00"))
    followup_time = resolved_at + timedelta(hours=1)
    db_session.add(
        EnergyReading(
            building_id=building.id,
            timestamp=followup_time,
            electricity_kw=90.0,
            cooling_kw=0.0,
            heating_kw=0.0,
            hot_water_kw=0.0,
        )
    )
    db_session.add(
        Prediction(
            building_id=building.id,
            energy_type="electricity",
            forecast_timestamp=followup_time,
            predicted_value_kw=95.0,
            target="Electricity_kW",
            unit="kW",
            method="test-model",
            forecast_horizon="next hour",
            status="success",
            result_json={
                "forecast_timestamp": followup_time.isoformat(),
                "predicted_value_kw": 95.0,
            },
        )
    )
    db_session.commit()

    verification = client.get(f"/api/tickets/{ticket_id}/verification?hours=24")
    assert verification.status_code == 200
    assert verification.json()["status"] == "comparison_available"
    assert verification.json()["matched_prediction_readings"] == 1
    assert verification.json()["average_difference_kw"] == -5.0


def test_ai_investigation_alias_uses_saved_anomaly_and_unknown_is_404(client, db_session):
    building = add_building(db_session)
    timestamp = datetime(2026, 1, 1, 12, tzinfo=UTC)
    anomaly = Anomaly(
        building_id=building.id,
        energy_type="electricity",
        timestamp=timestamp,
        observed_value_kw=120.0,
        expected_value_kw=100.0,
        deviation_kw=20.0,
        deviation_percent=20.0,
        direction="above",
        severity="low",
        detector="test",
    )
    db_session.add(anomaly)
    db_session.commit()

    response = client.get(
        "/api/ai/anomalies/investigate",
        params={"timestamp": timestamp.isoformat(), "building_code": "CS001"},
    )
    assert response.status_code == 200
    assert response.json()["source"] == "backend_deterministic_investigation"
    missing = client.get(
        "/api/ai/anomalies/investigate",
        params={"timestamp": "2026-01-02T12:00:00Z"},
    )
    assert missing.status_code == 404

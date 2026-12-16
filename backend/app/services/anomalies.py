import logging
import math
from datetime import datetime
from typing import Any

from fastapi import HTTPException
from fastapi.encoders import jsonable_encoder
from sqlalchemy import and_
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models import Anomaly, Building, EnergyReading, Prediction
from app.schemas import AnomalyDetectionRequest
from app.services.predictions import ENERGY_COLUMNS
from app.services.time_utils import require_aware_utc

logger = logging.getLogger(__name__)


ENERGY_LABELS = {
    "electricity": "electricity",
    "cooling": "cooling",
    "heating": "heating",
    "hot_water": "hot water",
}


def _severity(deviation_percent: float | None, deviation_kw: float) -> str:
    if deviation_percent is None:
        return "high" if deviation_kw >= 10.0 else "medium"
    if deviation_percent >= 100.0:
        return "high"
    if deviation_percent >= 50.0:
        return "medium"
    return "low"


def _serialize(anomaly: Anomaly, building: Building | None = None) -> dict[str, Any]:
    building = building or anomaly.building
    return jsonable_encoder(
        {
            "id": anomaly.id,
            "building_code": building.code,
            "building_name": building.name,
            "prediction_id": anomaly.prediction_id,
            "energy_type": anomaly.energy_type,
            "timestamp": anomaly.timestamp,
            "observed_value_kw": anomaly.observed_value_kw,
            "expected_value_kw": anomaly.expected_value_kw,
            "deviation_kw": anomaly.deviation_kw,
            "deviation_percent": anomaly.deviation_percent,
            "direction": anomaly.direction,
            "severity": anomaly.severity,
            "detector": anomaly.detector,
            "created_at": anomaly.created_at,
        }
    )


def detect_prediction_deviations(
    db: Session,
    request: AnomalyDetectionRequest | None = None,
) -> dict[str, Any]:
    """Compare saved next-hour predictions with readings for the same hour.

    This transparent persisted-prediction rule is the local fallback when
    Member 1's historical anomaly engine is not installed. It is not a
    replacement for that engine's contextual MAD detector.
    """
    request = request or AnomalyDetectionRequest()
    start = require_aware_utc(request.start, "start")
    end = require_aware_utc(request.end, "end")
    if start and end and start > end:
        raise HTTPException(status_code=422, detail="start must not be later than end")

    query = (
        db.query(Prediction, Building, EnergyReading)
        .join(Building, Building.id == Prediction.building_id)
        .join(
            EnergyReading,
            and_(
                EnergyReading.building_id == Prediction.building_id,
                EnergyReading.timestamp == Prediction.forecast_timestamp,
            ),
        )
        .filter(Prediction.status == "success")
    )
    if request.building_code:
        query = query.filter(Building.code == request.building_code.strip().upper())
    if request.energy_type:
        query = query.filter(Prediction.energy_type == request.energy_type)
    if start:
        query = query.filter(Prediction.forecast_timestamp >= start)
    if end:
        query = query.filter(Prediction.forecast_timestamp <= end)

    rows = query.order_by(Prediction.forecast_timestamp.asc()).limit(10_000).all()
    created = 0
    updated = 0
    affected: list[dict[str, Any]] = []

    for prediction, building, reading in rows:
        db_field = ENERGY_COLUMNS[prediction.energy_type][0]
        actual = getattr(reading, db_field)
        expected = prediction.predicted_value_kw
        if actual is None or not math.isfinite(float(actual)):
            continue

        deviation = float(actual) - float(expected)
        magnitude = abs(deviation)
        percent = magnitude / abs(float(expected)) * 100.0 if float(expected) != 0.0 else None
        is_anomaly = (
            magnitude >= request.minimum_absolute_deviation_kw
            if percent is None
            else percent >= request.minimum_deviation_percent
        )
        if not is_anomaly:
            continue

        anomaly = db.query(Anomaly).filter(Anomaly.prediction_id == prediction.id).first()
        is_new = anomaly is None
        if is_new:
            anomaly = Anomaly(
                building_id=building.id,
                prediction_id=prediction.id,
                energy_type=prediction.energy_type,
                timestamp=prediction.forecast_timestamp,
                observed_value_kw=float(actual),
                expected_value_kw=float(expected),
                deviation_kw=deviation,
                deviation_percent=percent,
                direction="above" if deviation > 0 else "below" if deviation < 0 else "equal",
                severity=_severity(percent, magnitude),
                detector="stored_prediction_deviation",
            )
            db.add(anomaly)
            created += 1
        else:
            anomaly.observed_value_kw = float(actual)
            anomaly.expected_value_kw = float(expected)
            anomaly.deviation_kw = deviation
            anomaly.deviation_percent = percent
            anomaly.direction = "above" if deviation > 0 else "below" if deviation < 0 else "equal"
            anomaly.severity = _severity(percent, magnitude)
            updated += 1

        affected.append(
            {
                "building_code": building.code,
                "energy_type": prediction.energy_type,
                "timestamp": prediction.forecast_timestamp,
                "severity": anomaly.severity,
            }
        )

    if created or updated:
        try:
            db.commit()
        except SQLAlchemyError as error:
            db.rollback()
            logger.exception("Persisting prediction-deviation anomalies failed")
            raise HTTPException(
                status_code=503,
                detail="Anomaly results could not be saved right now.",
            ) from error

    logger.info(
        "prediction-deviation scan complete matched=%s created=%s updated=%s",
        len(rows),
        created,
        updated,
    )
    return {
        "message": "Prediction-deviation scan completed.",
        "method": "stored_prediction_deviation",
        "created": created,
        "updated": updated,
        "matched_predictions": len(rows),
        "anomalies": affected,
        "thresholds": {
            "minimum_deviation_percent": request.minimum_deviation_percent,
            "minimum_absolute_deviation_kw": request.minimum_absolute_deviation_kw,
        },
    }


def list_anomalies(
    db: Session,
    *,
    limit: int = 50,
    offset: int = 0,
    building_code: str | None = None,
    energy_type: str | None = None,
    severity: str | None = None,
    start: datetime | None = None,
    end: datetime | None = None,
) -> dict[str, Any]:
    start = require_aware_utc(start, "start")
    end = require_aware_utc(end, "end")
    if start and end and start > end:
        raise HTTPException(status_code=422, detail="start must not be later than end")

    query = db.query(Anomaly).join(Building, Building.id == Anomaly.building_id)
    if building_code:
        query = query.filter(Building.code == building_code.strip().upper())
    if energy_type:
        if energy_type not in ENERGY_COLUMNS:
            raise HTTPException(status_code=400, detail="Unsupported energy type")
        query = query.filter(Anomaly.energy_type == energy_type)
    if severity:
        if severity not in {"low", "medium", "high", "critical"}:
            raise HTTPException(status_code=400, detail="Unsupported severity")
        query = query.filter(Anomaly.severity == severity)
    if start:
        query = query.filter(Anomaly.timestamp >= start)
    if end:
        query = query.filter(Anomaly.timestamp <= end)

    total = query.count()
    anomalies = (
        query.order_by(Anomaly.timestamp.desc(), Anomaly.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "anomalies": [_serialize(anomaly) for anomaly in anomalies],
    }


def get_anomaly(db: Session, anomaly_id: int) -> Anomaly:
    anomaly = db.query(Anomaly).filter(Anomaly.id == anomaly_id).first()
    if anomaly is None:
        raise HTTPException(status_code=404, detail="Anomaly not found")
    return anomaly

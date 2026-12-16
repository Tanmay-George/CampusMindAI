import json
import logging
import math
import time
from datetime import UTC, datetime
from typing import Any

import pandas as pd
from fastapi import HTTPException
from fastapi.encoders import jsonable_encoder
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.models import Building, EnergyReading, Prediction
from app.services import ai_engine
from app.services.time_utils import database_datetime_to_utc

logger = logging.getLogger(__name__)

ENERGY_COLUMNS: dict[str, tuple[str, str]] = {
    "electricity": ("electricity_kw", "Electricity_kW"),
    "cooling": ("cooling_kw", "Cooling load (kW)"),
    "heating": ("heating_kw", "Heating load (kW)"),
    "hot_water": ("hot_water_kw", "Hot water load (kW)"),
}
HISTORY_HOURS = 168


def _validate_energy_type(energy_type: str) -> tuple[str, str]:
    try:
        return ENERGY_COLUMNS[energy_type]
    except KeyError as error:
        raise HTTPException(
            status_code=400,
            detail="Unsupported energy type. Use electricity, cooling, heating, or hot_water.",
        ) from error


def load_forecast_history(
    db: Session,
    building_code: str,
    energy_type: str,
) -> tuple[Building, pd.DataFrame, datetime]:
    db_field, target_column = _validate_energy_type(energy_type)
    building = db.query(Building).filter(Building.code == building_code.strip().upper()).first()
    if building is None:
        raise HTTPException(status_code=404, detail="Building not found")

    readings = (
        db.query(EnergyReading)
        .filter(EnergyReading.building_id == building.id)
        .order_by(EnergyReading.timestamp.desc(), EnergyReading.id.desc())
        .limit(HISTORY_HOURS)
        .all()
    )
    if len(readings) < HISTORY_HOURS:
        raise HTTPException(
            status_code=422,
            detail=(
                f"At least {HISTORY_HOURS} hourly observations are required; found {len(readings)}."
            ),
        )

    readings.reverse()
    raw_values = [getattr(reading, db_field) for reading in readings]
    if any(value is None for value in raw_values):
        raise HTTPException(
            status_code=422,
            detail=f"History contains missing values for {energy_type}.",
        )
    values = [float(value) for value in raw_values]
    if not all(math.isfinite(value) for value in values):
        raise HTTPException(
            status_code=422,
            detail=f"History contains non-finite values for {energy_type}.",
        )

    timestamps = pd.to_datetime([reading.timestamp for reading in readings], utc=True)
    intervals = timestamps.to_series().diff().dropna()
    if not intervals.eq(pd.Timedelta(hours=1)).all():
        raise HTTPException(
            status_code=422,
            detail=(
                "History must contain 168 consecutive hourly observations in chronological order."
            ),
        )

    history = pd.DataFrame({"Date": timestamps, target_column: values})
    latest_timestamp = database_datetime_to_utc(readings[-1].timestamp)
    return building, history, latest_timestamp


def _forecast_result_details(
    result: Any,
    expected_timestamp: datetime,
    energy_type: str,
) -> tuple[dict[str, Any], datetime, float]:
    encoded = jsonable_encoder(result)
    try:
        json.dumps(encoded, allow_nan=False)
    except (TypeError, ValueError) as error:
        raise HTTPException(
            status_code=502,
            detail="The AI engine returned a result that cannot be serialized as JSON.",
        ) from error

    if not isinstance(encoded, dict):
        raise HTTPException(
            status_code=502,
            detail="The AI engine returned an unexpected forecast structure.",
        )

    response_energy_type = encoded.get("energy_type")
    if response_energy_type is not None and response_energy_type != energy_type:
        raise HTTPException(
            status_code=502,
            detail="The AI engine returned a forecast for a different energy type.",
        )
    response_target = encoded.get("target")
    expected_target = ENERGY_COLUMNS[energy_type][1]
    if response_target is not None and response_target != expected_target:
        raise HTTPException(
            status_code=502,
            detail="The AI engine response target does not match the supplied history column.",
        )
    response_unit = encoded.get("unit")
    if response_unit is not None and str(response_unit).strip().lower() != "kw":
        raise HTTPException(
            status_code=502,
            detail="The AI engine returned an unsupported forecast unit; expected kW.",
        )

    raw_timestamp = encoded.get("forecast_timestamp")
    if not raw_timestamp:
        raise HTTPException(
            status_code=502,
            detail="The AI engine response is missing forecast_timestamp.",
        )
    try:
        parsed_timestamp = pd.Timestamp(raw_timestamp)
        if parsed_timestamp.tzinfo is None:
            parsed_timestamp = parsed_timestamp.tz_localize("UTC")
        else:
            parsed_timestamp = parsed_timestamp.tz_convert("UTC")
        forecast_timestamp = parsed_timestamp.to_pydatetime()
    except (TypeError, ValueError, OverflowError) as error:
        raise HTTPException(
            status_code=502,
            detail="The AI engine returned an invalid forecast_timestamp.",
        ) from error

    if forecast_timestamp != expected_timestamp:
        raise HTTPException(
            status_code=502,
            detail=(
                "The AI engine forecast timestamp is not the next hour after the supplied history."
            ),
        )

    raw_value = encoded.get("predicted_value_kw")
    if isinstance(raw_value, bool) or not isinstance(raw_value, (int, float)):
        raise HTTPException(
            status_code=502,
            detail="The AI engine response is missing a numeric predicted_value_kw.",
        )
    predicted_value = float(raw_value)
    if not math.isfinite(predicted_value):
        raise HTTPException(
            status_code=502,
            detail="The AI engine returned a non-finite predicted value.",
        )
    if predicted_value < 0:
        raise HTTPException(
            status_code=502,
            detail="The AI engine returned a negative load prediction.",
        )

    return encoded, forecast_timestamp, predicted_value


def run_prediction(
    db: Session,
    building_code: str,
    energy_type: str,
) -> dict[str, Any]:
    started_at = time.perf_counter()
    building, history, last_timestamp = load_forecast_history(db, building_code, energy_type)
    forecast_function = ai_engine.engine_function("forecast")
    if forecast_function is None:
        raise HTTPException(
            status_code=503,
            detail=(
                "Forecasting is unavailable because Member 1's ai_engine package is not installed."
            ),
        )

    expected_timestamp = last_timestamp + pd.Timedelta(hours=1).to_pytimedelta()
    try:
        result = forecast_function(history, energy_type=energy_type)
    except ValueError as error:
        logger.info(
            "Forecast input rejected building_code=%s energy_type=%s reason=%s",
            building.code,
            energy_type,
            error,
        )
        raise HTTPException(status_code=400, detail=str(error)) from error
    except Exception as error:
        logger.exception(
            "Forecast failed building_code=%s energy_type=%s history_rows=%s",
            building.code,
            energy_type,
            len(history),
        )
        raise HTTPException(
            status_code=500,
            detail="Forecast generation failed.",
        ) from error

    result_json, forecast_timestamp, predicted_value = _forecast_result_details(
        result,
        expected_timestamp,
        energy_type,
    )
    actual_reading = (
        db.query(EnergyReading)
        .filter(
            EnergyReading.building_id == building.id,
            EnergyReading.timestamp == forecast_timestamp,
        )
        .first()
    )
    actual_value = (
        getattr(actual_reading, ENERGY_COLUMNS[energy_type][0])
        if actual_reading is not None
        else None
    )

    prediction = (
        db.query(Prediction)
        .filter(
            Prediction.building_id == building.id,
            Prediction.energy_type == energy_type,
            Prediction.forecast_timestamp == forecast_timestamp,
        )
        .first()
    )
    if prediction is None:
        prediction = Prediction(
            building_id=building.id,
            energy_type=energy_type,
            forecast_timestamp=forecast_timestamp,
            predicted_value_kw=predicted_value,
            target=result_json.get("target"),
            unit=result_json.get("unit"),
            method=result_json.get("method"),
            forecast_horizon=result_json.get("forecast_horizon"),
            status=str(result_json.get("status", "success")),
            result_json=result_json,
        )
        db.add(prediction)
    else:
        prediction.predicted_value_kw = predicted_value
        prediction.target = result_json.get("target")
        prediction.unit = result_json.get("unit")
        prediction.method = result_json.get("method")
        prediction.forecast_horizon = result_json.get("forecast_horizon")
        prediction.status = str(result_json.get("status", "success"))
        prediction.result_json = result_json
        prediction.created_at = datetime.now(UTC)

    if actual_value is not None:
        prediction.actual_value_kw = float(actual_value)

    try:
        db.commit()
        db.refresh(prediction)
    except IntegrityError as error:
        db.rollback()
        logger.info(
            "Forecast persistence conflict building_code=%s energy_type=%s",
            building.code,
            energy_type,
        )
        raise HTTPException(
            status_code=409,
            detail="A forecast for this building, energy type, and hour was concurrently saved.",
        ) from error
    except SQLAlchemyError as error:
        db.rollback()
        logger.exception(
            "Unable to persist forecast building_code=%s energy_type=%s",
            building.code,
            energy_type,
        )
        raise HTTPException(
            status_code=503,
            detail="Forecast was generated but could not be saved right now.",
        ) from error

    logger.info(
        "forecast complete building_code=%s energy_type=%s history_rows=%s "
        "prediction_id=%s elapsed_ms=%.1f",
        building.code,
        energy_type,
        len(history),
        prediction.id,
        (time.perf_counter() - started_at) * 1000,
    )
    return {
        "id": prediction.id,
        "building_code": building.code,
        "energy_type": energy_type,
        "prediction": result_json,
        "created_at": prediction.created_at,
    }


def sync_actual_values(
    db: Session,
    building_id: int,
    readings: list[EnergyReading],
) -> int:
    """Attach newly persisted observations to forecasts for the same hour."""
    if not readings:
        return 0

    reading_by_timestamp = {
        database_datetime_to_utc(reading.timestamp): reading for reading in readings
    }
    start = min(reading_by_timestamp)
    end = max(reading_by_timestamp)
    predictions = (
        db.query(Prediction)
        .filter(
            Prediction.building_id == building_id,
            Prediction.forecast_timestamp >= start,
            Prediction.forecast_timestamp <= end,
        )
        .all()
    )

    updated = 0
    for prediction in predictions:
        reading = reading_by_timestamp.get(database_datetime_to_utc(prediction.forecast_timestamp))
        if reading is None:
            continue
        db_field = ENERGY_COLUMNS[prediction.energy_type][0]
        actual_value = getattr(reading, db_field)
        if actual_value is not None:
            prediction.actual_value_kw = float(actual_value)
            updated += 1
    return updated


def latest_prediction(
    db: Session,
    building_code: str,
    energy_type: str,
) -> dict[str, Any]:
    _validate_energy_type(energy_type)
    building = db.query(Building).filter(Building.code == building_code.strip().upper()).first()
    if building is None:
        raise HTTPException(status_code=404, detail="Building not found")

    prediction = (
        db.query(Prediction)
        .filter(
            Prediction.building_id == building.id,
            Prediction.energy_type == energy_type,
        )
        .order_by(Prediction.created_at.desc(), Prediction.id.desc())
        .first()
    )
    if prediction is None:
        raise HTTPException(status_code=404, detail="No saved prediction was found")

    return {
        "id": prediction.id,
        "building_code": building.code,
        "energy_type": prediction.energy_type,
        "prediction": prediction.result_json,
        "created_at": prediction.created_at,
    }

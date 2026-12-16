import logging
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Anomaly, Building
from app.schemas import AnomalyDetectionRequest
from app.services import ai_engine
from app.services.anomalies import detect_prediction_deviations, list_anomalies
from app.services.investigations import investigate_and_persist
from app.services.predictions import latest_prediction, run_prediction
from app.services.time_utils import require_aware_utc

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/forecast")
def get_energy_forecast(
    building_code: str = Query(..., min_length=1, max_length=30),
    energy_type: str = Query("electricity"),
    db: Session = Depends(get_db),
):
    return run_prediction(db, building_code, energy_type)


@router.get("/forecast/latest")
def get_latest_energy_forecast(
    building_code: str = Query(..., min_length=1, max_length=30),
    energy_type: str = Query("electricity"),
    db: Session = Depends(get_db),
):
    return latest_prediction(db, building_code, energy_type)


@router.post("/anomalies/refresh")
def refresh_energy_anomalies(db: Session = Depends(get_db)) -> dict[str, Any]:
    refresh_function = ai_engine.engine_function("refresh_anomalies")
    if refresh_function is not None:
        try:
            result = jsonable_encoder(refresh_function())
            return {
                "message": "Anomaly refresh completed by Member 1's engine.",
                "source": "ai_engine",
                "result": result,
            }
        except ValueError as error:
            raise HTTPException(status_code=400, detail=str(error)) from error
        except Exception as error:
            logger.exception("Member 1 anomaly refresh failed")
            raise HTTPException(
                status_code=500,
                detail="Anomaly detection failed.",
            ) from error

    result = detect_prediction_deviations(db, AnomalyDetectionRequest())
    return {
        "message": "Anomaly refresh completed using stored prediction comparisons.",
        "source": "backend_prediction_deviation_fallback",
        "result": result,
    }


@router.get("/anomalies")
def retrieve_anomalies(
    limit: int = Query(50, ge=1, le=500),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    get_function = ai_engine.engine_function("get_anomalies")
    if get_function is not None:
        try:
            result = jsonable_encoder(get_function(limit=limit))
            return {
                "message": "Anomalies retrieved successfully.",
                "source": "ai_engine",
                "anomalies": result,
            }
        except ValueError as error:
            raise HTTPException(status_code=400, detail=str(error)) from error
        except Exception as error:
            logger.exception("Member 1 anomaly retrieval failed limit=%s", limit)
            raise HTTPException(
                status_code=500,
                detail="Unable to retrieve anomalies.",
            ) from error

    result = list_anomalies(db, limit=limit)
    return {
        "message": "Anomalies retrieved from backend storage.",
        "source": "backend_database",
        **result,
    }


@router.get("/anomalies/investigate")
def investigate_saved_anomaly(
    timestamp: datetime,
    building_code: str | None = Query(default=None, min_length=1, max_length=30),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    timestamp_utc = require_aware_utc(timestamp, "timestamp")
    assert timestamp_utc is not None

    analyze_function = ai_engine.engine_function("analyze_anomaly")
    if analyze_function is not None:
        try:
            result = jsonable_encoder(analyze_function(timestamp_utc.isoformat()))
            return {
                "message": "Anomaly investigation completed by Member 1's engine.",
                "source": "ai_engine",
                "timestamp": timestamp_utc.isoformat(),
                "investigation": result,
            }
        except ValueError as error:
            raise HTTPException(status_code=400, detail=str(error)) from error
        except Exception as error:
            logger.exception("Member 1 anomaly investigation failed timestamp=%s", timestamp_utc)
            raise HTTPException(
                status_code=500,
                detail="Anomaly investigation failed.",
            ) from error

    query = db.query(Anomaly).filter(Anomaly.timestamp == timestamp_utc)
    if building_code:
        query = query.join(Building, Building.id == Anomaly.building_id).filter(
            Building.code == building_code.strip().upper()
        )
    anomaly = query.order_by(Anomaly.id.desc()).first()
    if anomaly is None:
        raise HTTPException(status_code=404, detail="No saved anomaly exists at that timestamp")
    return {
        "message": "Anomaly investigation completed using backend evidence.",
        "source": "backend_deterministic_investigation",
        "timestamp": timestamp_utc.isoformat(),
        "investigation": investigate_and_persist(db, anomaly),
    }

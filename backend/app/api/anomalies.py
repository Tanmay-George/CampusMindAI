from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import AnomalyDetectionRequest
from app.services.anomalies import detect_prediction_deviations, list_anomalies

router = APIRouter()


@router.post("/detect")
def detect_anomalies(
    request: AnomalyDetectionRequest,
    db: Session = Depends(get_db),
):
    return detect_prediction_deviations(db, request)


@router.get("")
def get_anomalies(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    building_code: str | None = Query(default=None, min_length=1, max_length=30),
    energy_type: str | None = None,
    severity: str | None = None,
    start: datetime | None = None,
    end: datetime | None = None,
    db: Session = Depends(get_db),
):
    return list_anomalies(
        db,
        limit=limit,
        offset=offset,
        building_code=building_code,
        energy_type=energy_type,
        severity=severity,
        start=start,
        end=end,
    )

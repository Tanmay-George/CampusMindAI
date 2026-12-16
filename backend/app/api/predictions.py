from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import PredictionRunRequest
from app.services.predictions import latest_prediction, run_prediction

router = APIRouter()


@router.post("/run")
def create_prediction(
    request: PredictionRunRequest,
    db: Session = Depends(get_db),
):
    return run_prediction(db, request.building_code, request.energy_type)


@router.get("/latest")
def get_latest_prediction(
    building_code: str = Query(..., min_length=1, max_length=30),
    energy_type: str = Query("electricity"),
    db: Session = Depends(get_db),
):
    return latest_prediction(db, building_code, energy_type)

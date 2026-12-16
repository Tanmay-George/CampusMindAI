from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Investigation
from app.schemas import InvestigationRequest
from app.services.anomalies import get_anomaly
from app.services.investigations import investigate_and_persist

router = APIRouter()


@router.post("/investigate")
def investigate_anomaly(
    request: InvestigationRequest,
    db: Session = Depends(get_db),
):
    anomaly = get_anomaly(db, request.anomaly_id)
    return investigate_and_persist(db, anomaly)


@router.get("/investigations/{investigation_id}")
def get_investigation(
    investigation_id: int,
    db: Session = Depends(get_db),
):
    investigation = db.query(Investigation).filter(Investigation.id == investigation_id).first()
    if investigation is None:
        raise HTTPException(status_code=404, detail="Investigation not found")
    return {
        "id": investigation.id,
        "anomaly_id": investigation.anomaly_id,
        "summary": investigation.summary,
        "evidence": investigation.evidence,
        "possible_causes": investigation.possible_causes,
        "priority": investigation.priority,
        "recommended_checks": investigation.recommended_checks,
        "confidence": investigation.confidence,
        "provider": investigation.provider,
        "created_at": investigation.created_at,
        "updated_at": investigation.updated_at,
    }

import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Building
from app.schemas import BuildingCreate, BuildingResponse

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/", response_model=list[BuildingResponse])
def get_buildings(db: Session = Depends(get_db)) -> list[Building]:
    return db.query(Building).order_by(Building.name.asc(), Building.id.asc()).all()


@router.get("/{building_id}", response_model=BuildingResponse)
def get_building(building_id: int, db: Session = Depends(get_db)) -> Building:
    building = db.query(Building).filter(Building.id == building_id).first()
    if building is None:
        raise HTTPException(status_code=404, detail="Building not found")
    return building


@router.post(
    "/",
    response_model=BuildingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_building(
    building_data: BuildingCreate,
    db: Session = Depends(get_db),
) -> Building:
    code = building_data.code.strip().upper()
    existing = db.query(Building).filter(func.upper(Building.code) == code).first()
    if existing:
        raise HTTPException(status_code=409, detail="Building code already exists")

    building = Building(
        code=code,
        name=building_data.name.strip(),
        building_type=building_data.building_type.strip(),
        location=building_data.location.strip() if building_data.location else None,
    )
    try:
        db.add(building)
        db.commit()
        db.refresh(building)
    except IntegrityError as error:
        db.rollback()
        logger.info("Building creation conflicted code=%s", code)
        raise HTTPException(status_code=409, detail="Building code already exists") from error
    except SQLAlchemyError as error:
        db.rollback()
        logger.exception("Building creation failed code=%s", code)
        raise HTTPException(status_code=503, detail="Unable to save building right now") from error
    return building

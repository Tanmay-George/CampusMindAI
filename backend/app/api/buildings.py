
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Building
from app.schemas import BuildingCreate, BuildingResponse


router = APIRouter()


@router.get("/", response_model=list[BuildingResponse])
def get_buildings(db: Session = Depends(get_db)):

    buildings = db.query(Building).order_by(
        Building.id
    ).all()

    return buildings


@router.get("/{building_id}", response_model=BuildingResponse)
def get_building(building_id: int, db: Session = Depends(get_db)):

    building = db.query(Building).filter(
        Building.id == building_id
    ).first()

    if building is None:
        raise HTTPException(
            status_code=404,
            detail="Building not found"
        )

    return building


@router.post("/", response_model=BuildingResponse, status_code=201)
def create_building(
    building_data: BuildingCreate,
    db: Session = Depends(get_db)
):

    existing = db.query(Building).filter(
        Building.code == building_data.code
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Building code already exists"
        )

    new_building = Building(
        code=building_data.code,
        name=building_data.name,
        building_type=building_data.building_type,
        location=building_data.location
    )

    db.add(new_building)
    db.commit()
    db.refresh(new_building)

    return new_building


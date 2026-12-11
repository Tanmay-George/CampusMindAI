
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey,
    UniqueConstraint
)
from sqlalchemy.orm import relationship

from app.database import Base


class Building(Base):
    __tablename__ = "buildings"

    id = Column(Integer, primary_key=True, index=True)

    code = Column(String(30), unique=True, nullable=False, index=True)

    name = Column(String(100), nullable=False)

    building_type = Column(String(50), nullable=False)

    location = Column(String(150), nullable=True)

    energy_readings = relationship(
        "EnergyReading",
        back_populates="building"
    )


class EnergyReading(Base):
    __tablename__ = "energy_readings"

    __table_args__ = (
        UniqueConstraint(
            "building_id",
            "timestamp",
            name="uq_building_timestamp"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    building_id = Column(
        Integer,
        ForeignKey("buildings.id"),
        nullable=False
    )

    timestamp = Column(DateTime(timezone=True), nullable=False)

    electricity_kw = Column(Float, nullable=False)

    cooling_kw = Column(Float, nullable=True, default=0)

    heating_kw = Column(Float, nullable=True, default=0)

    hot_water_kw = Column(Float, nullable=True, default=0)

    building = relationship(
        "Building",
        back_populates="energy_readings"
    )

from datetime import UTC, datetime

from sqlalchemy import (
    JSON,
    CheckConstraint,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


def utc_now() -> datetime:
    return datetime.now(UTC)


class Building(Base):
    __tablename__ = "buildings"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(30), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    building_type = Column(String(50), nullable=False)
    location = Column(String(150), nullable=True)

    energy_readings = relationship(
        "EnergyReading",
        back_populates="building",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    predictions = relationship(
        "Prediction",
        back_populates="building",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    anomalies = relationship(
        "Anomaly",
        back_populates="building",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    tickets = relationship(
        "MaintenanceTicket",
        back_populates="building",
    )


class EnergyReading(Base):
    __tablename__ = "energy_readings"
    __table_args__ = (
        UniqueConstraint("building_id", "timestamp", name="uq_building_timestamp"),
        Index("ix_energy_readings_building_timestamp", "building_id", "timestamp"),
    )

    id = Column(Integer, primary_key=True, index=True)
    building_id = Column(
        Integer,
        ForeignKey("buildings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    timestamp = Column(DateTime(timezone=True), nullable=False, index=True)
    electricity_kw = Column(Float, nullable=False)
    cooling_kw = Column(Float, nullable=False, default=0.0)
    heating_kw = Column(Float, nullable=False, default=0.0)
    hot_water_kw = Column(Float, nullable=False, default=0.0)

    building = relationship("Building", back_populates="energy_readings")


class Prediction(Base):
    __tablename__ = "predictions"
    __table_args__ = (
        UniqueConstraint(
            "building_id",
            "energy_type",
            "forecast_timestamp",
            name="uq_prediction_building_energy_time",
        ),
        CheckConstraint(
            "energy_type IN ('electricity', 'cooling', 'heating', 'hot_water')",
            name="ck_prediction_energy_type",
        ),
        Index("ix_predictions_building_forecast", "building_id", "forecast_timestamp"),
    )

    id = Column(Integer, primary_key=True, index=True)
    building_id = Column(
        Integer,
        ForeignKey("buildings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    energy_type = Column(String(20), nullable=False)
    forecast_timestamp = Column(DateTime(timezone=True), nullable=False)
    predicted_value_kw = Column(Float, nullable=False)
    actual_value_kw = Column(Float, nullable=True)
    target = Column(String(100), nullable=True)
    unit = Column(String(20), nullable=True)
    method = Column(String(120), nullable=True)
    forecast_horizon = Column(String(80), nullable=True)
    status = Column(String(30), nullable=False, default="success")
    result_json = Column(JSON, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)

    building = relationship("Building", back_populates="predictions")
    anomaly = relationship("Anomaly", back_populates="prediction", uselist=False)


class Anomaly(Base):
    __tablename__ = "anomalies"
    __table_args__ = (
        UniqueConstraint("prediction_id", name="uq_anomaly_prediction"),
        CheckConstraint(
            "severity IN ('low', 'medium', 'high', 'critical')",
            name="ck_anomaly_severity",
        ),
        Index("ix_anomalies_building_timestamp", "building_id", "timestamp"),
    )

    id = Column(Integer, primary_key=True, index=True)
    building_id = Column(
        Integer,
        ForeignKey("buildings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    prediction_id = Column(
        Integer,
        ForeignKey("predictions.id", ondelete="SET NULL"),
        nullable=True,
    )
    energy_type = Column(String(20), nullable=False)
    timestamp = Column(DateTime(timezone=True), nullable=False, index=True)
    observed_value_kw = Column(Float, nullable=False)
    expected_value_kw = Column(Float, nullable=False)
    deviation_kw = Column(Float, nullable=False)
    deviation_percent = Column(Float, nullable=True)
    direction = Column(String(12), nullable=False)
    severity = Column(String(12), nullable=False)
    detector = Column(String(80), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)

    building = relationship("Building", back_populates="anomalies")
    prediction = relationship("Prediction", back_populates="anomaly")
    investigation = relationship(
        "Investigation",
        back_populates="anomaly",
        uselist=False,
        cascade="all, delete-orphan",
    )
    ticket = relationship("MaintenanceTicket", back_populates="anomaly", uselist=False)


class Investigation(Base):
    __tablename__ = "investigations"
    __table_args__ = (UniqueConstraint("anomaly_id", name="uq_investigation_anomaly"),)

    id = Column(Integer, primary_key=True, index=True)
    anomaly_id = Column(
        Integer,
        ForeignKey("anomalies.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    summary = Column(Text, nullable=False)
    evidence = Column(JSON, nullable=False, default=list)
    possible_causes = Column(JSON, nullable=False, default=list)
    priority = Column(String(12), nullable=False)
    recommended_checks = Column(JSON, nullable=False, default=list)
    confidence = Column(Float, nullable=True)
    provider = Column(String(40), nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        onupdate=utc_now,
    )

    anomaly = relationship("Anomaly", back_populates="investigation")


class MaintenanceTicket(Base):
    __tablename__ = "maintenance_tickets"
    __table_args__ = (
        UniqueConstraint("anomaly_id", name="uq_ticket_anomaly"),
        CheckConstraint(
            "priority IN ('low', 'medium', 'high', 'critical')",
            name="ck_ticket_priority",
        ),
        CheckConstraint(
            "status IN ('open', 'in_progress', 'resolved', 'cancelled')",
            name="ck_ticket_status",
        ),
        Index("ix_tickets_building_status", "building_id", "status"),
    )

    id = Column(Integer, primary_key=True, index=True)
    anomaly_id = Column(
        Integer,
        ForeignKey("anomalies.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    building_id = Column(
        Integer,
        ForeignKey("buildings.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False, default="")
    priority = Column(String(12), nullable=False, default="medium")
    assigned_team = Column(String(100), nullable=True)
    status = Column(String(20), nullable=False, default="open")
    resolution_notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        onupdate=utc_now,
    )
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    building = relationship("Building", back_populates="tickets")
    anomaly = relationship("Anomaly", back_populates="ticket")

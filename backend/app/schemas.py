from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EnergyType = Literal["electricity", "cooling", "heating", "hot_water"]
TicketPriority = Literal["low", "medium", "high", "critical"]
TicketStatus = Literal["open", "in_progress", "resolved", "cancelled"]


class BuildingCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    code: str = Field(min_length=1, max_length=30)
    name: str = Field(min_length=1, max_length=100)
    building_type: str = Field(min_length=1, max_length=50)
    location: str | None = Field(default=None, max_length=150)

    @model_validator(mode="after")
    def normalize_code(self) -> "BuildingCreate":
        self.code = self.code.upper()
        return self


class BuildingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    building_type: str
    location: str | None = None


class PredictionRunRequest(BaseModel):
    building_code: str = Field(min_length=1, max_length=30)
    energy_type: str = "electricity"


class AnomalyDetectionRequest(BaseModel):
    building_code: str | None = Field(default=None, min_length=1, max_length=30)
    energy_type: str | None = None
    start: datetime | None = None
    end: datetime | None = None
    minimum_deviation_percent: float = Field(default=20.0, ge=0.0, le=1000.0)
    minimum_absolute_deviation_kw: float = Field(default=1.0, ge=0.0, le=1_000_000.0)

    @model_validator(mode="after")
    def validate_filters(self) -> "AnomalyDetectionRequest":
        if self.energy_type is not None and self.energy_type not in {
            "electricity",
            "cooling",
            "heating",
            "hot_water",
        }:
            raise ValueError("Unsupported energy type")
        for field_name, value in (("start", self.start), ("end", self.end)):
            if value is not None and (value.tzinfo is None or value.utcoffset() is None):
                raise ValueError(f"{field_name} must include a timezone")
        if self.start and self.end and self.start > self.end:
            raise ValueError("start must be earlier than or equal to end")
        return self


class InvestigationRequest(BaseModel):
    anomaly_id: int = Field(gt=0)


class TicketCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    anomaly_id: int | None = Field(default=None, gt=0)
    building_code: str | None = Field(default=None, min_length=1, max_length=30)
    title: str | None = Field(default=None, max_length=200)
    description: str = Field(default="", max_length=10_000)
    priority: TicketPriority | None = None
    assigned_team: str | None = Field(default=None, max_length=100)

    @model_validator(mode="after")
    def require_ticket_target(self) -> "TicketCreate":
        if self.anomaly_id is None and not self.building_code:
            raise ValueError("building_code is required when anomaly_id is not supplied")
        if self.anomaly_id is None and not self.title:
            raise ValueError("title is required for a ticket without an anomaly")
        return self


class TicketUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    status: TicketStatus | None = None
    priority: TicketPriority | None = None
    assigned_team: str | None = Field(default=None, max_length=100)
    resolution_notes: str | None = Field(default=None, max_length=10_000)


class InvestigationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    anomaly_id: int
    summary: str
    evidence: list[dict]
    possible_causes: list[str]
    priority: str
    recommended_checks: list[str]
    confidence: float | None = None
    provider: str
    created_at: datetime
    updated_at: datetime

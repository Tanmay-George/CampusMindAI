
from pydantic import BaseModel, ConfigDict


class BuildingCreate(BaseModel):
    code: str
    name: str
    building_type: str
    location: str | None = None


class BuildingResponse(BaseModel):
    id: int
    code: str
    name: str
    building_type: str
    location: str | None = None

    model_config = ConfigDict(from_attributes=True)


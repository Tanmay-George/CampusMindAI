import logging
from datetime import UTC, datetime
from io import BytesIO
from typing import Any

import numpy as np
import pandas as pd
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models import Building, EnergyReading
from app.services.csv_processor import NUMERIC_COLUMNS, standardize_columns
from app.services.predictions import sync_actual_values
from app.services.time_utils import database_datetime_to_utc, require_aware_utc

logger = logging.getLogger(__name__)
router = APIRouter()

ENERGY_FIELDS = {
    "electricity": "electricity_kw",
    "cooling": "cooling_kw",
    "heating": "heating_kw",
    "hot_water": "hot_water_kw",
}


def _find_building(db: Session, building_code: str) -> Building:
    building = db.query(Building).filter(Building.code == building_code.strip().upper()).first()
    if building is None:
        raise HTTPException(status_code=404, detail="Building not found")
    return building


def _validate_date_range(
    start: datetime | None,
    end: datetime | None,
) -> tuple[datetime | None, datetime | None]:
    start_utc = require_aware_utc(start, "start")
    end_utc = require_aware_utc(end, "end")
    if start_utc and end_utc and start_utc > end_utc:
        raise HTTPException(status_code=422, detail="start must not be later than end")
    return start_utc, end_utc


@router.post("/upload", status_code=201)
def upload_energy_csv(
    building_code: str = Form(..., min_length=1, max_length=30),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    filename = file.filename or ""
    if not filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a CSV file")

    building = _find_building(db, building_code)
    contents = file.file.read(settings.max_upload_bytes + 1)
    if len(contents) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"CSV file exceeds the {settings.max_upload_bytes}-byte upload limit.",
        )
    if not contents:
        raise HTTPException(status_code=400, detail="CSV file is empty")

    try:
        frame = pd.read_csv(BytesIO(contents), nrows=settings.max_csv_rows + 1)
    except Exception as error:
        logger.info("CSV parse rejected filename=%s error_type=%s", filename, type(error).__name__)
        raise HTTPException(status_code=400, detail="Unable to read the CSV file") from error

    try:
        frame = standardize_columns(frame)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    if len(frame) > settings.max_csv_rows:
        raise HTTPException(
            status_code=413,
            detail=f"CSV contains more than the {settings.max_csv_rows}-row limit.",
        )

    frame["Date"] = pd.to_datetime(frame["Date"], errors="coerce", utc=True)
    if frame["Date"].isna().any():
        raise HTTPException(status_code=400, detail="CSV contains invalid timestamps")

    for column in NUMERIC_COLUMNS:
        frame[column] = pd.to_numeric(frame[column], errors="coerce")
    numeric_values = frame[list(NUMERIC_COLUMNS)].to_numpy(dtype=float)
    if not np.isfinite(numeric_values).all():
        raise HTTPException(
            status_code=400,
            detail="CSV contains missing, non-numeric, or non-finite load values",
        )
    if (numeric_values < 0).any():
        raise HTTPException(status_code=400, detail="Energy load values cannot be negative")

    duplicate_groups = frame.groupby("Date", sort=False)[list(NUMERIC_COLUMNS)].nunique(
        dropna=False
    )
    conflicting_duplicates = duplicate_groups.gt(1).any(axis=1)
    if conflicting_duplicates.any():
        raise HTTPException(
            status_code=400,
            detail="CSV contains conflicting measurements for the same timestamp",
        )
    duplicate_rows_in_file = int(frame.duplicated(subset=["Date"]).sum())
    frame = frame.drop_duplicates(subset=["Date"], keep="last")

    timestamps = [timestamp.to_pydatetime().astimezone(UTC) for timestamp in frame["Date"]]
    existing_timestamps: set[datetime] = set()
    if timestamps:
        existing_rows = (
            db.query(EnergyReading.timestamp)
            .filter(
                EnergyReading.building_id == building.id,
                EnergyReading.timestamp >= min(timestamps),
                EnergyReading.timestamp <= max(timestamps),
            )
            .all()
        )
        existing_timestamps = {database_datetime_to_utc(row[0]) for row in existing_rows}

    new_readings: list[EnergyReading] = []
    numeric_rows = frame[list(NUMERIC_COLUMNS)].itertuples(index=False, name=None)
    for values, timestamp in zip(numeric_rows, timestamps, strict=True):
        if timestamp in existing_timestamps:
            continue
        new_readings.append(
            EnergyReading(
                building_id=building.id,
                timestamp=timestamp,
                electricity_kw=float(values[0]),
                cooling_kw=float(values[1]),
                heating_kw=float(values[2]),
                hot_water_kw=float(values[3]),
            )
        )
        existing_timestamps.add(timestamp)

    try:
        if new_readings:
            db.add_all(new_readings)
            db.flush()
            sync_actual_values(db, building.id, new_readings)
            db.commit()
        else:
            db.rollback()
    except IntegrityError as error:
        db.rollback()
        logger.exception("Energy CSV insert conflicted building_code=%s", building.code)
        raise HTTPException(
            status_code=409,
            detail="One or more readings already exist for this building and timestamp.",
        ) from error
    except SQLAlchemyError as error:
        db.rollback()
        logger.exception("Energy CSV persistence failed building_code=%s", building.code)
        raise HTTPException(
            status_code=503, detail="Unable to save energy readings right now"
        ) from error

    skipped = len(frame) - len(new_readings)
    logger.info(
        "energy CSV processed building_code=%s input_rows=%s inserted=%s skipped=%s",
        building.code,
        len(frame) + duplicate_rows_in_file,
        len(new_readings),
        skipped + duplicate_rows_in_file,
    )
    return {
        "message": "CSV processed successfully",
        "building_code": building.code,
        "building": building.name,
        "total_rows": len(frame) + duplicate_rows_in_file,
        "inserted_rows": len(new_readings),
        "skipped_existing_rows": skipped,
        "duplicate_rows_in_file": duplicate_rows_in_file,
        "skipped_duplicates": skipped + duplicate_rows_in_file,
        "unit": "kW",
    }


@router.get("/history")
def get_energy_history(
    building_code: str = Query(..., min_length=1, max_length=30),
    limit: int = Query(100, ge=1, le=5000),
    offset: int = Query(0, ge=0),
    start: datetime | None = None,
    end: datetime | None = None,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    building = _find_building(db, building_code)
    start_utc, end_utc = _validate_date_range(start, end)

    query = db.query(EnergyReading).filter(EnergyReading.building_id == building.id)
    if start_utc:
        query = query.filter(EnergyReading.timestamp >= start_utc)
    if end_utc:
        query = query.filter(EnergyReading.timestamp <= end_utc)

    total = query.count()
    readings = (
        query.order_by(EnergyReading.timestamp.asc(), EnergyReading.id.asc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return {
        "building_code": building.code,
        "building_name": building.name,
        "total_readings_returned": len(readings),
        "total_readings": total,
        "limit": limit,
        "offset": offset,
        "unit": "kW",
        "readings": [
            {
                "id": reading.id,
                "timestamp": database_datetime_to_utc(reading.timestamp).isoformat(),
                "electricity_kw": reading.electricity_kw,
                "cooling_kw": reading.cooling_kw,
                "heating_kw": reading.heating_kw,
                "hot_water_kw": reading.hot_water_kw,
            }
            for reading in readings
        ],
    }


@router.get("/summary")
def get_energy_summary(
    building_code: str | None = Query(default=None, min_length=1, max_length=30),
    start: datetime | None = None,
    end: datetime | None = None,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    start_utc, end_utc = _validate_date_range(start, end)
    selected_building: Building | None = None
    if building_code:
        selected_building = _find_building(db, building_code)

    def scoped_query():
        query = db.query(EnergyReading).join(Building, Building.id == EnergyReading.building_id)
        if selected_building:
            query = query.filter(EnergyReading.building_id == selected_building.id)
        if start_utc:
            query = query.filter(EnergyReading.timestamp >= start_utc)
        if end_utc:
            query = query.filter(EnergyReading.timestamp <= end_utc)
        return query

    total_readings = scoped_query().with_entities(func.count(EnergyReading.id)).scalar() or 0
    by_energy_type: dict[str, dict[str, int | float | None]] = {}
    by_building: dict[str, dict[str, Any]] = {}

    for energy_type, attribute in ENERGY_FIELDS.items():
        load_column = getattr(EnergyReading, attribute)
        grouped = (
            scoped_query()
            .with_entities(
                Building.code,
                Building.name,
                func.count(load_column),
                func.avg(load_column),
                func.max(load_column),
                func.min(load_column),
            )
            .group_by(Building.code, Building.name)
            .order_by(Building.code)
            .all()
        )
        total_count = sum(row[2] for row in grouped)
        weighted_sum = sum((row[3] or 0.0) * row[2] for row in grouped)
        by_energy_type[energy_type] = {
            "reading_count": total_count,
            "average_kw": weighted_sum / total_count if total_count else None,
            "peak_kw": max((row[4] for row in grouped if row[4] is not None), default=None),
            "minimum_kw": min((row[5] for row in grouped if row[5] is not None), default=None),
        }
        for code, name, count, average, peak, minimum in grouped:
            building_summary = by_building.setdefault(
                code,
                {"building_code": code, "building_name": name, "energy_types": {}},
            )
            building_summary["energy_types"][energy_type] = {
                "reading_count": count,
                "average_kw": float(average) if average is not None else None,
                "peak_kw": float(peak) if peak is not None else None,
                "minimum_kw": float(minimum) if minimum is not None else None,
            }

    return {
        "building_code": selected_building.code if selected_building else None,
        "start": start_utc.isoformat() if start_utc else None,
        "end": end_utc.isoformat() if end_utc else None,
        "total_readings": int(total_readings),
        "unit": "kW",
        "note": "These records are load measurements in kW; they are not energy totals in kWh.",
        "by_energy_type": by_energy_type,
        "by_building": list(by_building.values()),
    }

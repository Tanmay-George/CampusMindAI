
from io import BytesIO

import pandas as pd

from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Form,
    HTTPException,
    Query
)

from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Building, EnergyReading
from app.services.csv_processor import standardize_columns


router = APIRouter()


# ============================================================
# 1. UPLOAD ENERGY CSV
# ============================================================

@router.post("/upload")
async def upload_energy_csv(
    building_code: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    # Validate file extension
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file"
        )

    # Find the building
    building = db.query(Building).filter(
        Building.code == building_code
    ).first()

    if building is None:
        raise HTTPException(
            status_code=404,
            detail="Building not found"
        )

    # Read and process CSV
    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded CSV file is empty"
            )

        df = pd.read_csv(BytesIO(contents))

        if df.empty:
            raise HTTPException(
                status_code=400,
                detail="CSV file contains no data rows"
            )

        # Standardize different CSV column names
        df = standardize_columns(df)

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read or process CSV file"
        )

    # Required columns
    required_columns = [
        "Date",
        "Electricity_kW"
    ]

    for column in required_columns:
        if column not in df.columns:
            raise HTTPException(
                status_code=400,
                detail=f"Missing required column: {column}"
            )

    # Optional columns
    optional_columns = [
        "Cooling load (kW)",
        "Heating load (kW)",
        "Hot water load (kW)"
    ]

    for column in optional_columns:
        if column not in df.columns:
            df[column] = 0

    # Convert dates
    df["Date"] = pd.to_datetime(
        df["Date"],
        errors="coerce",
        utc=True
    )

    # Convert energy values to numeric
    numeric_columns = [
        "Electricity_kW",
        "Cooling load (kW)",
        "Heating load (kW)",
        "Hot water load (kW)"
    ]

    for column in numeric_columns:
        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

    # Validate dates
    if df["Date"].isna().any():
        raise HTTPException(
            status_code=400,
            detail="CSV contains invalid dates"
        )

    # Validate numeric values
    if df[numeric_columns].isna().any().any():
        raise HTTPException(
            status_code=400,
            detail="CSV contains missing or invalid load values"
        )

    # Reject negative values
    if (df[numeric_columns] < 0).any().any():
        raise HTTPException(
            status_code=400,
            detail="Energy load values cannot be negative"
        )

    # Check existing timestamps for this building
    existing_timestamps = {
        timestamp
        for (timestamp,) in db.query(
            EnergyReading.timestamp
        ).filter(
            EnergyReading.building_id == building.id
        ).all()
    }

    new_readings = []

    # Prepare database records
    for _, row in df.iterrows():

        timestamp = row["Date"].to_pydatetime()

        # Skip duplicate timestamps
        if timestamp in existing_timestamps:
            continue

        new_readings.append(
            EnergyReading(
                building_id=building.id,
                timestamp=timestamp,
                electricity_kw=float(
                    row["Electricity_kW"]
                ),
                cooling_kw=float(
                    row["Cooling load (kW)"]
                ),
                heating_kw=float(
                    row["Heating load (kW)"]
                ),
                hot_water_kw=float(
                    row["Hot water load (kW)"]
                )
            )
        )

        # Prevent duplicates within the same CSV
        existing_timestamps.add(timestamp)

    # Save records to PostgreSQL
    try:
        db.add_all(new_readings)
        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save energy readings"
        )

    return {
        "message": "CSV processed successfully",
        "building": building.name,
        "total_rows": len(df),
        "inserted_rows": len(new_readings),
        "skipped_duplicates": len(df) - len(new_readings)
    }


# ============================================================
# 2. GET ENERGY HISTORY
# ============================================================

@router.get("/history")
def get_energy_history(
    building_code: str = Query(...),
    limit: int = Query(100, ge=1, le=5000),
    db: Session = Depends(get_db)
):

    # Find building
    building = db.query(Building).filter(
        Building.code == building_code
    ).first()

    if building is None:
        raise HTTPException(
            status_code=404,
            detail="Building not found"
        )

    # Retrieve energy readings
    readings = db.query(EnergyReading).filter(
        EnergyReading.building_id == building.id
    ).order_by(
        EnergyReading.timestamp.desc()
    ).limit(limit).all()

    return {
        "building_code": building.code,
        "building_name": building.name,
        "total_readings_returned": len(readings),
        "readings": [
            {
                "id": reading.id,
                "timestamp": reading.timestamp.isoformat(),
                "electricity_kw": reading.electricity_kw,
                "cooling_kw": reading.cooling_kw,
                "heating_kw": reading.heating_kw,
                "hot_water_kw": reading.hot_water_kw
            }
            for reading in readings
        ]
    }


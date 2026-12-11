# CampusMind AI --- Day 2 Backend Progress

## Overview

**Day:** Day 2 --- PostgreSQL and FastAPI integration\
**Role:** Backend & AI Agent Engineer\
**Goal:** Connect FastAPI to PostgreSQL and create the first
database-backed building and energy APIs.

## Architecture

``` text
React frontend
      |
      v
FastAPI backend
      |
      | SQLAlchemy + Psycopg
      v
PostgreSQL database (campusmind)
```

## 1. Environment configuration

Install the dependencies inside the project's virtual environment:

``` powershell
pip install sqlalchemy "psycopg[binary]" pydantic-settings pandas python-multipart
```

Create `backend/.env`:

``` env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/campusmind
```

Replace `YOUR_PASSWORD` with the local PostgreSQL password. Never commit
`.env` or share real credentials.

Create `backend/app/config.py`:

``` python
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
```

## 2. Database connection

Create `backend/app/database.py`:

``` python
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

Test the connection from the `backend` directory:

``` python
from sqlalchemy import text
from app.database import engine

with engine.connect() as connection:
    print(connection.execute(text("SELECT 1")).scalar())
```

Expected result: `1`.

## 3. SQLAlchemy models

The initial models cover two tables.

### `buildings`

-   `id`: primary key
-   `code`: unique building identifier
-   `name`: building name
-   `building_type`: building category
-   `location`: optional campus location

### `energy_readings`

-   `id`: primary key
-   `building_id`: foreign key to `buildings.id`
-   `timestamp`: measurement timestamp
-   `electricity_kw`: electricity load in kW
-   `cooling_kw`: cooling load in kW
-   `heating_kw`: heating load in kW
-   `hot_water_kw`: hot-water load in kW

One building can have many readings. Preserve the source dataset's
units: kW must not be relabelled as kWh.

## 4. Create database tables

Import the models before calling `Base.metadata.create_all()`:

``` python
from app.database import Base, engine
from app import models

Base.metadata.create_all(bind=engine)
```

In pgAdmin, check `campusmind > Schemas > public > Tables` for
`buildings` and `energy_readings`.

`create_all()` is suitable for an initial prototype. Use Alembic
migrations as the schema evolves.

## 5. Insert five example buildings

The seed script can insert these example records:

  Code       Name                     Type
  ---------- ------------------------ ----------------
  CS001      Computer Science Block   Academic
  LIB001     Central Library          Library
  HOST001    Boys Hostel              Hostel
  LAB001     Research Laboratory      Laboratory
  ADMIN001   Administrative Block     Administrative

Check whether a building code already exists before inserting it, so
rerunning the seed script does not create duplicates.

Verify in pgAdmin:

``` sql
SELECT * FROM buildings ORDER BY id;
```

These are sample records. Replace them with actual campus building names
and codes where available.

## 6. Building API endpoints

  Method   Endpoint                         Purpose
  -------- -------------------------------- ------------------------
  GET      `/api/buildings/`                Retrieve all buildings
  GET      `/api/buildings/{building_id}`   Retrieve one building
  POST     `/api/buildings/`                Create a building

Use Pydantic request/response schemas. The POST endpoint should reject
duplicate building codes and return HTTP `201` on successful creation.

Test through Swagger UI at `http://127.0.0.1:8000/docs`.

## 7. Verify database persistence

1.  Create a building using the POST endpoint.
2.  Run `SELECT * FROM buildings;` in pgAdmin.
3.  Stop and restart FastAPI.
4.  Call `GET /api/buildings/` again.
5.  Confirm the building remains available.

This verifies that the record is stored in PostgreSQL rather than only
in application memory.

## 8. CSV energy upload

Endpoint: `POST /api/energy/upload`

The backend should:

1.  Check that the file is a CSV.
2.  Check that the supplied building code exists.
3.  Read the CSV.
4.  Standardise recognised column names.
5.  Validate required columns, timestamps and numeric values.
6.  Reject invalid or negative load values where appropriate.
7.  Avoid duplicate readings for the same building and timestamp.
8.  Save valid readings to PostgreSQL.
9.  Return a summary of total, inserted and skipped rows.

Example internal standardised columns:

``` text
Date
Electricity load (kW)
Cooling load (kW)
Heating load (kW)
Hot water load (kW)
```

Required fields and optional fields must match the team's actual dataset
and ML pipeline. Verify units and column meanings before mapping.

## 9. Energy history API

Endpoint: `GET /api/energy/history?building_code=CS001&limit=100`

The endpoint should find the building, return `404` if it does not
exist, retrieve its readings, order them by timestamp and return the
requested records.

This API supplies historical data for frontend charts and tables.

## 10. Frontend API handoff

  Method   Endpoint                         Purpose
  -------- -------------------------------- -------------------------
  GET      `/api/buildings/`                List buildings
  GET      `/api/buildings/{building_id}`   Building details
  POST     `/api/buildings/`                Add a building
  POST     `/api/energy/upload`             Upload energy CSV
  GET      `/api/energy/history`            Retrieve energy history

Share the API base URL, Swagger URL, building codes, CSV format and
units, example request/response JSON, query parameters and error
responses with the frontend developer.

## Day 2 verification checklist

-   [ ] PostgreSQL service is running.
-   [ ] `campusmind` database exists.
-   [ ] Backend reads its database URL from `.env`.
-   [ ] SQLAlchemy can execute `SELECT 1`.
-   [ ] `buildings` and `energy_readings` tables exist.
-   [ ] Sample buildings are present.
-   [ ] GET and POST building endpoints work.
-   [ ] A created building remains after restarting the backend.
-   [ ] CSV upload validates and stores readings.
-   [ ] Energy history endpoint returns stored readings.
-   [ ] Frontend teammate has the API contract.

## Security and implementation notes

-   Keep `.env`, API keys, passwords and virtual environments out of
    Git.
-   Do not expose PostgreSQL port `5432` to the public internet.
-   Use Alembic as the schema evolves.
-   Add upload-size limits and robust CSV validation before deployment.
-   Use timezone-aware timestamps consistently.
-   Confirm source units, sampling frequency and column meanings with
    the ML teammate.
-   Treat sample buildings and measurements as demo data unless
    verified.

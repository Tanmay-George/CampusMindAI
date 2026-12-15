

from fastapi import FastAPI

from app.database import engine, Base
from app import models

from app.api import buildings
from app.api import energy


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="CampusMind AI API",
    description="Campus Energy Intelligence Platform",
    version="1.0.0"
)


app.include_router(
    buildings.router,
    prefix="/api/buildings",
    tags=["Buildings"]
)

app.include_router(
    energy.router,
    prefix="/api/energy",
    tags=["Energy"]
)


@app.get("/")
def home():
    return {
        "message": "Welcome to CampusMind AI",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "application": "CampusMind AI"
    }
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"
    "http://10.59.35.96:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

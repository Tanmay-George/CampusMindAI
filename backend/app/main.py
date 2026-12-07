
from fastapi import FastAPI

app = FastAPI(
    title="CampusMind AI API",
    description="Campus Energy Intelligence Platform",
    version="1.0.0"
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

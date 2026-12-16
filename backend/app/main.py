import logging
import time
import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app import models  # noqa: F401 - register every ORM model before create_all.
from app.api import agents, ai, anomalies, buildings, energy, predictions, tickets
from app.config import settings
from app.database import Base, engine, get_db
from app.services.ai_engine import engine_status

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    # Prototype schema initialization. Use a migration workflow for future
    # changes to existing columns once the database schema is frozen.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="CampusMind AI API",
    description=(
        "Campus energy readings, predictions, anomaly investigation, and "
        "maintenance workflow APIs. Load values are stored in kW."
    ),
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
    expose_headers=["X-Request-ID"],
    max_age=600,
)


@app.middleware("http")
async def request_logging(request: Request, call_next):
    supplied_request_id = request.headers.get("X-Request-ID", "")
    request_id = (
        supplied_request_id
        if (
            supplied_request_id
            and len(supplied_request_id) <= 128
            and supplied_request_id.isascii()
            and all(character.isalnum() or character in "-_." for character in supplied_request_id)
        )
        else uuid.uuid4().hex
    )
    request.state.request_id = request_id
    start_time = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        elapsed_ms = (time.perf_counter() - start_time) * 1000
        logger.exception(
            "request failed request_id=%s method=%s path=%s elapsed_ms=%.1f",
            request_id,
            request.method,
            request.url.path,
            elapsed_ms,
        )
        raise

    elapsed_ms = (time.perf_counter() - start_time) * 1000
    response.headers["X-Request-ID"] = request_id
    logger.info(
        "request complete request_id=%s method=%s path=%s status=%s elapsed_ms=%.1f",
        request_id,
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response


@app.exception_handler(SQLAlchemyError)
async def database_error_handler(request: Request, error: SQLAlchemyError) -> JSONResponse:
    request_id = getattr(request.state, "request_id", None)
    logger.error(
        "database operation failed request_id=%s method=%s path=%s",
        request_id,
        request.method,
        request.url.path,
        exc_info=(type(error), error, error.__traceback__),
    )
    return JSONResponse(
        status_code=503,
        content={
            "detail": "Database operation failed; retry after verifying database availability.",
            "request_id": request_id,
        },
    )


app.include_router(buildings.router, prefix="/api/buildings", tags=["Buildings"])
app.include_router(energy.router, prefix="/api/energy", tags=["Energy"])
app.include_router(predictions.router, prefix="/api/predictions", tags=["Predictions"])
app.include_router(anomalies.router, prefix="/api/anomalies", tags=["Anomalies"])
app.include_router(ai.router, prefix="/api/ai", tags=["AI engine integration"])
app.include_router(agents.router, prefix="/api/agents", tags=["Investigation"])
app.include_router(tickets.router, prefix="/api/tickets", tags=["Maintenance tickets"])


@app.get("/", tags=["Status"])
def home() -> dict[str, str]:
    return {"message": "Welcome to CampusMind AI", "status": "running"}


@app.get("/api/health", tags=["Status"])
def health(db: Session = Depends(get_db)) -> dict[str, object]:
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError as error:
        logger.exception("Database health check failed")
        raise HTTPException(
            status_code=503,
            detail={"status": "unhealthy", "database": "unavailable"},
        ) from error

    ai_status = engine_status()
    return {
        "status": "healthy" if ai_status["status"] == "available" else "degraded",
        "application": "CampusMind AI",
        "components": {
            "database": "healthy",
            "ai_engine": ai_status,
            "investigation_llm": (
                "configured" if settings.has_google_api_key else "deterministic_fallback"
            ),
        },
    }

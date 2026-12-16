import json
import logging
from typing import Any

from fastapi import HTTPException
from fastapi.encoders import jsonable_encoder
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.config import settings
from app.models import Anomaly, Building, Investigation
from app.services.time_utils import database_datetime_to_utc

logger = logging.getLogger(__name__)


def _evidence(anomaly: Anomaly, building: Building) -> list[dict[str, Any]]:
    return [
        {"label": "Building", "value": building.name, "building_code": building.code},
        {"label": "Energy type", "value": anomaly.energy_type},
        {
            "label": "Observed load",
            "value": anomaly.observed_value_kw,
            "unit": "kW",
        },
        {
            "label": "Expected load",
            "value": anomaly.expected_value_kw,
            "unit": "kW",
        },
        {
            "label": "Deviation",
            "value": anomaly.deviation_kw,
            "unit": "kW",
            "direction": anomaly.direction,
        },
        {
            "label": "Deviation percentage",
            "value": anomaly.deviation_percent,
            "unit": "%",
        },
        {
            "label": "Observation time",
            "value": database_datetime_to_utc(anomaly.timestamp).isoformat(),
        },
        {"label": "Severity", "value": anomaly.severity},
        {"label": "Detection method", "value": anomaly.detector},
    ]


def _deterministic_result(anomaly: Anomaly, building: Building) -> dict[str, Any]:
    sign = "above" if anomaly.deviation_kw > 0 else "below"
    percent_text = (
        f" ({anomaly.deviation_percent:.1f}% {sign} expected)"
        if anomaly.deviation_percent is not None
        else ""
    )
    return {
        "summary": (
            f"{building.name} recorded {anomaly.observed_value_kw:.2f} kW of "
            f"{anomaly.energy_type.replace('_', ' ')} at "
            f"{database_datetime_to_utc(anomaly.timestamp).isoformat()}, compared "
            f"with an expected {anomaly.expected_value_kw:.2f} kW. The observed "
            f"load was {abs(anomaly.deviation_kw):.2f} kW {sign}{percent_text}."
        ),
        "possible_causes": [
            "A meter, timestamp, or data-ingestion mismatch may explain the difference.",
            "A change in occupancy, schedule, or equipment use may explain the difference.",
            "An equipment issue is possible but has not been verified.",
        ],
        "recommended_checks": [
            "Verify the source meter reading and timestamp.",
            "Check the building schedule and occupancy for the observation period.",
            "Inspect relevant equipment and record a maintenance ticket if a fault is confirmed.",
        ],
        "confidence": None,
        "priority": anomaly.severity,
        "provider": "deterministic_fallback",
    }


def _llm_result(
    anomaly: Anomaly,
    building: Building,
    evidence: list[dict[str, Any]],
) -> dict[str, Any] | None:
    if not settings.has_google_api_key:
        return None

    try:
        from google import genai

        client = genai.Client(api_key=settings.google_api_key.get_secret_value())
        prompt = (
            "You are an advisory campus energy investigator. Use only the "
            "provided evidence. Do not claim an equipment fault is confirmed. "
            "Return JSON with keys summary (string), possible_causes (array of "
            "strings), recommended_checks (array of strings), and confidence "
            "(number from 0 to 1 or null). Keep causes explicitly hypothetical. "
            "Do not add facts or alter the measurements.\n\n"
            + json.dumps(
                {
                    "building": building.name,
                    "anomaly_id": anomaly.id,
                    "severity": anomaly.severity,
                    "evidence": evidence,
                },
                ensure_ascii=False,
            )
        )
        response = client.models.generate_content(
            model=settings.llm_model,
            contents=prompt,
            config={"response_mime_type": "application/json"},
        )
        text = getattr(response, "text", None)
        if not text:
            return None
        data = json.loads(text)
        if not isinstance(data, dict):
            return None
        summary = data.get("summary")
        causes = data.get("possible_causes")
        checks = data.get("recommended_checks")
        if (
            not isinstance(summary, str)
            or not summary.strip()
            or not isinstance(causes, list)
            or not isinstance(checks, list)
        ):
            return None
        confidence = data.get("confidence")
        if (
            isinstance(confidence, bool)
            or not isinstance(confidence, (int, float))
            or not 0.0 <= float(confidence) <= 1.0
        ):
            confidence = None
        return {
            "summary": summary.strip()[:4000],
            "possible_causes": [
                str(item).strip()[:500] for item in causes[:10] if str(item).strip()
            ],
            "recommended_checks": [
                str(item).strip()[:500] for item in checks[:10] if str(item).strip()
            ],
            "confidence": float(confidence) if confidence is not None else None,
            "priority": anomaly.severity,
            "provider": "google_genai",
        }
    except Exception:
        logger.exception("LLM investigation failed; using deterministic fallback")
        return None


def investigate_and_persist(db: Session, anomaly: Anomaly) -> dict[str, Any]:
    building = db.query(Building).filter(Building.id == anomaly.building_id).first()
    if building is None:
        raise HTTPException(status_code=404, detail="Building not found for anomaly")

    evidence = _evidence(anomaly, building)
    result = _llm_result(anomaly, building, evidence)
    if result is None:
        result = _deterministic_result(anomaly, building)
    result["evidence"] = evidence

    investigation = db.query(Investigation).filter(Investigation.anomaly_id == anomaly.id).first()
    if investigation is None:
        investigation = Investigation(anomaly_id=anomaly.id, **result)
        db.add(investigation)
    else:
        for field, value in result.items():
            setattr(investigation, field, value)

    try:
        db.commit()
        db.refresh(investigation)
    except SQLAlchemyError as error:
        db.rollback()
        logger.exception("Investigation could not be persisted anomaly_id=%s", anomaly.id)
        raise HTTPException(
            status_code=503,
            detail="Investigation could not be saved right now.",
        ) from error

    return jsonable_encoder(
        {
            "id": investigation.id,
            "anomaly_id": anomaly.id,
            "building_code": building.code,
            "summary": investigation.summary,
            "evidence": investigation.evidence,
            "possible_causes": investigation.possible_causes,
            "priority": investigation.priority,
            "recommended_checks": investigation.recommended_checks,
            "confidence": investigation.confidence,
            "provider": investigation.provider,
            "created_at": investigation.created_at,
            "updated_at": investigation.updated_at,
        }
    )

import logging
from datetime import timedelta
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.encoders import jsonable_encoder
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Building, EnergyReading, MaintenanceTicket, Prediction, utc_now
from app.schemas import TicketCreate, TicketUpdate
from app.services.anomalies import get_anomaly
from app.services.predictions import ENERGY_COLUMNS
from app.services.time_utils import database_datetime_to_utc

logger = logging.getLogger(__name__)
router = APIRouter()


def _serialize_ticket(ticket: MaintenanceTicket) -> dict[str, Any]:
    return jsonable_encoder(
        {
            "id": ticket.id,
            "anomaly_id": ticket.anomaly_id,
            "building_code": ticket.building.code,
            "building_name": ticket.building.name,
            "title": ticket.title,
            "description": ticket.description,
            "priority": ticket.priority,
            "assigned_team": ticket.assigned_team,
            "status": ticket.status,
            "resolution_notes": ticket.resolution_notes,
            "created_at": ticket.created_at,
            "updated_at": ticket.updated_at,
            "resolved_at": ticket.resolved_at,
        }
    )


def _get_ticket(db: Session, ticket_id: int) -> MaintenanceTicket:
    ticket = db.query(MaintenanceTicket).filter(MaintenanceTicket.id == ticket_id).first()
    if ticket is None:
        raise HTTPException(status_code=404, detail="Maintenance ticket not found")
    return ticket


@router.post("", status_code=201)
def create_ticket(
    request: TicketCreate,
    db: Session = Depends(get_db),
):
    anomaly = get_anomaly(db, request.anomaly_id) if request.anomaly_id else None
    if anomaly is not None:
        building = anomaly.building
        if request.building_code and request.building_code.strip().upper() != building.code:
            raise HTTPException(
                status_code=422,
                detail="building_code does not match the selected anomaly",
            )
        existing = (
            db.query(MaintenanceTicket).filter(MaintenanceTicket.anomaly_id == anomaly.id).first()
        )
        if existing:
            raise HTTPException(
                status_code=409,
                detail="A maintenance ticket already exists for this anomaly",
            )
        default_title = (
            f"Investigate {anomaly.energy_type.replace('_', ' ')} deviation at {building.name}"
        )
        description = request.description or (
            f"Review {anomaly.observed_value_kw:.2f} kW observed against "
            f"{anomaly.expected_value_kw:.2f} kW expected at "
            f"{database_datetime_to_utc(anomaly.timestamp).isoformat()}. "
            "Verify the evidence before treating this as a confirmed fault."
        )
        priority = request.priority or anomaly.severity
    else:
        building = (
            db.query(Building)
            .filter(func.upper(Building.code) == request.building_code.strip().upper())
            .first()
        )
        if building is None:
            raise HTTPException(status_code=404, detail="Building not found")
        default_title = request.title or "Maintenance request"
        description = request.description
        priority = request.priority or "medium"

    ticket = MaintenanceTicket(
        anomaly_id=anomaly.id if anomaly else None,
        building_id=building.id,
        title=(request.title or default_title).strip(),
        description=description,
        priority=priority,
        assigned_team=request.assigned_team,
        status="open",
    )
    try:
        db.add(ticket)
        db.commit()
        db.refresh(ticket)
    except IntegrityError as error:
        db.rollback()
        logger.info("Duplicate maintenance ticket request anomaly_id=%s", request.anomaly_id)
        raise HTTPException(
            status_code=409,
            detail="A maintenance ticket already exists for this anomaly",
        ) from error
    except SQLAlchemyError as error:
        db.rollback()
        logger.exception("Maintenance ticket creation failed")
        raise HTTPException(
            status_code=503, detail="Unable to create maintenance ticket right now"
        ) from error
    return _serialize_ticket(ticket)


@router.get("")
def list_tickets(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    status: str | None = None,
    priority: str | None = None,
    building_code: str | None = Query(default=None, min_length=1, max_length=30),
    db: Session = Depends(get_db),
):
    if status is not None and status not in {"open", "in_progress", "resolved", "cancelled"}:
        raise HTTPException(status_code=400, detail="Unsupported ticket status")
    if priority is not None and priority not in {"low", "medium", "high", "critical"}:
        raise HTTPException(status_code=400, detail="Unsupported ticket priority")

    query = db.query(MaintenanceTicket).join(Building, Building.id == MaintenanceTicket.building_id)
    if status:
        query = query.filter(MaintenanceTicket.status == status)
    if priority:
        query = query.filter(MaintenanceTicket.priority == priority)
    if building_code:
        query = query.filter(Building.code == building_code.strip().upper())

    total = query.count()
    tickets = (
        query.order_by(MaintenanceTicket.created_at.desc(), MaintenanceTicket.id.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "tickets": [_serialize_ticket(ticket) for ticket in tickets],
    }


@router.get("/{ticket_id}")
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    return _serialize_ticket(_get_ticket(db, ticket_id))


@router.patch("/{ticket_id}")
def update_ticket(
    ticket_id: int,
    request: TicketUpdate,
    db: Session = Depends(get_db),
):
    ticket = _get_ticket(db, ticket_id)
    updates = request.model_dump(exclude_unset=True)
    updates = {key: value for key, value in updates.items() if value is not None}
    if not updates:
        raise HTTPException(status_code=422, detail="Provide at least one field to update")

    for field, value in updates.items():
        setattr(ticket, field, value)
    if updates.get("status") == "resolved":
        ticket.resolved_at = utc_now()
    elif updates.get("status") in {"open", "in_progress", "cancelled"}:
        ticket.resolved_at = None
    ticket.updated_at = utc_now()

    try:
        db.commit()
        db.refresh(ticket)
    except SQLAlchemyError as error:
        db.rollback()
        logger.exception("Maintenance ticket update failed ticket_id=%s", ticket_id)
        raise HTTPException(
            status_code=503, detail="Unable to update maintenance ticket right now"
        ) from error
    return _serialize_ticket(ticket)


@router.get("/{ticket_id}/verification")
def verify_resolution(
    ticket_id: int,
    hours: int = Query(24, ge=1, le=8760),
    db: Session = Depends(get_db),
):
    ticket = _get_ticket(db, ticket_id)
    if ticket.status != "resolved" or ticket.resolved_at is None:
        raise HTTPException(
            status_code=409,
            detail="Resolve the ticket before requesting follow-up verification",
        )
    if ticket.anomaly is None:
        raise HTTPException(
            status_code=422,
            detail="This ticket is not linked to an anomaly baseline",
        )

    anomaly = ticket.anomaly
    start = database_datetime_to_utc(ticket.resolved_at)
    end = start + timedelta(hours=hours)
    readings = (
        db.query(EnergyReading)
        .filter(
            EnergyReading.building_id == ticket.building_id,
            EnergyReading.timestamp > start,
            EnergyReading.timestamp <= end,
        )
        .order_by(EnergyReading.timestamp.asc())
        .limit(10_000)
        .all()
    )
    field_name = ENERGY_COLUMNS[anomaly.energy_type][0]
    predictions = (
        db.query(Prediction)
        .filter(
            Prediction.building_id == ticket.building_id,
            Prediction.energy_type == anomaly.energy_type,
            Prediction.forecast_timestamp > start,
            Prediction.forecast_timestamp <= end,
        )
        .all()
    )
    prediction_by_time = {
        database_datetime_to_utc(prediction.forecast_timestamp): prediction
        for prediction in predictions
    }

    comparisons = []
    for reading in readings:
        prediction = prediction_by_time.get(database_datetime_to_utc(reading.timestamp))
        actual = getattr(reading, field_name)
        if prediction is None or actual is None:
            continue
        comparisons.append(
            {
                "timestamp": database_datetime_to_utc(reading.timestamp),
                "actual_kw": float(actual),
                "expected_kw": float(prediction.predicted_value_kw),
            }
        )

    count = len(comparisons)
    average_actual = sum(item["actual_kw"] for item in comparisons) / count if count else None
    average_expected = sum(item["expected_kw"] for item in comparisons) / count if count else None
    difference = average_actual - average_expected if count else None
    result_status = (
        "comparison_available"
        if count
        else "no_post_resolution_comparisons"
        if readings
        else "awaiting_post_resolution_readings"
    )
    return jsonable_encoder(
        {
            "ticket_id": ticket.id,
            "status": result_status,
            "window_start": start,
            "window_end": end,
            "requested_window_hours": hours,
            "energy_type": anomaly.energy_type,
            "unit": "kW",
            "readings_after_resolution": len(readings),
            "matched_prediction_readings": count,
            "average_actual_kw": average_actual,
            "average_expected_kw": average_expected,
            "average_difference_kw": difference,
            "note": "This is a baseline comparison, not proof that the ticket caused a change.",
        }
    )

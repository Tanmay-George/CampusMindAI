from datetime import UTC, datetime

from fastapi import HTTPException


def require_aware_utc(value: datetime | None, field_name: str) -> datetime | None:
    if value is None:
        return None
    if value.tzinfo is None or value.utcoffset() is None:
        raise HTTPException(
            status_code=422,
            detail=f"{field_name} must include a timezone (for example, Z or +00:00)",
        )
    return value.astimezone(UTC)


def database_datetime_to_utc(value: datetime) -> datetime:
    """Normalize a stored timestamp; naive SQLite values are treated as UTC."""
    if value.tzinfo is None or value.utcoffset() is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)

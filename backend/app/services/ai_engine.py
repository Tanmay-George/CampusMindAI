import importlib
import logging
from collections.abc import Callable
from types import ModuleType
from typing import Any

logger = logging.getLogger(__name__)

_ENGINE: ModuleType | None = None
_ENGINE_IMPORT_ERROR: Exception | None = None

try:
    _ENGINE = importlib.import_module("ai_engine.engine")
except Exception as error:  # The model bundle is supplied separately by Member 1.
    _ENGINE_IMPORT_ERROR = error
    logger.warning(
        "Member 1 ai_engine is not available; model-backed endpoints will report unavailable."
    )


def engine_function(name: str) -> Callable[..., Any] | None:
    if _ENGINE is None:
        return None
    candidate = getattr(_ENGINE, name, None)
    return candidate if callable(candidate) else None


def engine_status() -> dict[str, str]:
    if _ENGINE is None:
        return {
            "status": "not_configured",
            "detail": "The ai_engine package is not installed in this checkout.",
        }
    return {"status": "available", "detail": "Member 1 ai_engine imported successfully."}

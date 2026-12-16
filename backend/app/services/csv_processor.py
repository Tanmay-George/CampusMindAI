import re
import unicodedata

import pandas as pd

CANONICAL_COLUMNS = {
    "Date": (
        "date",
        "timestamp",
        "datetime",
        "date_time",
        "time",
    ),
    "Electricity_kW": (
        "electricity_kw",
        "electricity",
        "electricity_load",
        "electricity_load_kw",
        "electricity_load_k_w",
    ),
    "Cooling load (kW)": (
        "cooling_kw",
        "cooling",
        "cooling_load",
        "cooling_load_kw",
        "cooling_load_k_w",
    ),
    "Heating load (kW)": (
        "heating_kw",
        "heating",
        "heating_load",
        "heating_load_kw",
        "heating_load_k_w",
    ),
    "Hot water load (kW)": (
        "hot_water_kw",
        "hotwater_kw",
        "hot_water",
        "hotwater",
        "hot_water_load",
        "hot_water_load_kw",
        "hotwater_load_kw",
    ),
}

OPTIONAL_COLUMNS = (
    "Cooling load (kW)",
    "Heating load (kW)",
    "Hot water load (kW)",
)
NUMERIC_COLUMNS = ("Electricity_kW", *OPTIONAL_COLUMNS)


def normalize_column_name(name: object) -> str:
    text = unicodedata.normalize("NFKC", str(name)).strip().lower()
    return re.sub(r"[^a-z0-9]+", "_", text).strip("_")


_ALIAS_LOOKUP = {
    normalize_column_name(alias): canonical
    for canonical, aliases in CANONICAL_COLUMNS.items()
    for alias in (canonical, *aliases)
}


def standardize_columns(frame: pd.DataFrame) -> pd.DataFrame:
    """Map known CSV header variants to the backend's stable load schema.

    Unknown columns are ignored. Two input columns that map to the same
    canonical field are rejected instead of silently overwriting data.
    """
    if frame.empty:
        raise ValueError("CSV contains no data rows")

    rename_mapping: dict[object, str] = {}
    seen_canonical: dict[str, object] = {}

    for source_name in frame.columns:
        canonical = _ALIAS_LOOKUP.get(normalize_column_name(source_name))
        if canonical is None:
            continue
        if canonical in seen_canonical:
            raise ValueError(
                f"CSV contains multiple columns for {canonical}: "
                f"{seen_canonical[canonical]!r} and {source_name!r}"
            )
        seen_canonical[canonical] = source_name
        rename_mapping[source_name] = canonical

    standardized = frame.rename(columns=rename_mapping).copy()
    required = ("Date", "Electricity_kW")
    missing = [column for column in required if column not in standardized.columns]
    if missing:
        raise ValueError(
            f"Missing required columns: {', '.join(missing)}. "
            f"Recognized headers: {', '.join(required)}"
        )

    for column in OPTIONAL_COLUMNS:
        if column not in standardized.columns:
            standardized[column] = 0.0

    return standardized[["Date", *NUMERIC_COLUMNS]]


import pandas as pd
import re


COLUMN_ALIASES = {
    "Date": [
        "date",
        "timestamp",
        "datetime",
        "date_time",
        "time"
    ],

    "Electricity load (kW)": [
        "electricity load (kw)",
        "electricity_kw",
        "electricity",
        "electricity_load",
        "electricity load"
    ],

    "Cooling load (kW)": [
        "cooling load (kw)",
        "cooling_kw",
        "cooling",
        "cooling_load"
    ],

    "Heating load (kW)": [
        "heating load (kw)",
        "heating_kw",
        "heating",
        "heating_load"
    ],

    "Hot water load (kW)": [
        "hot water load (kw)",
        "hot_water_kw",
        "hotwater_kw",
        "hot_water",
        "hotwater_load"
    ]
}


def normalize_column(name):
    name = str(name).strip().lower()
    name = re.sub(r"[\s\-]+", "_", name)
    name = re.sub(r"[()]", "", name)
    return name


def standardize_columns(df):

    normalized_aliases = {}

    for standard_name, aliases in COLUMN_ALIASES.items():

        for alias in [standard_name] + aliases:
            normalized_aliases[
                normalize_column(alias)
            ] = standard_name

    rename_mapping = {}

    for column in df.columns:

        normalized = normalize_column(column)

        if normalized in normalized_aliases:
            rename_mapping[column] = normalized_aliases[normalized]

    df = df.rename(columns=rename_mapping)

    required_columns = [
        "Date",
        "Electricity load (kW)"
    ]

    missing = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing:
        raise ValueError(
            f"Missing required columns: {missing}. "
            f"Received columns: {list(df.columns)}"
        )

    optional_columns = [
        "Cooling load (kW)",
        "Heating load (kW)",
        "Hot water load (kW)"
    ]

    for column in optional_columns:
        if column not in df.columns:
            df[column] = 0

    return df

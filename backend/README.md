# CampusMind AI backend

FastAPI backend for campus building records, hourly load ingestion, prediction storage, anomaly triage, evidence-based investigation, and maintenance tickets. PostgreSQL is the production database. Meter values are retained as **kW load**, not relabelled as kWh energy totals.

## Architecture

```text
React/Vite browser
       │ JSON / multipart HTTP
       ▼
FastAPI ────── optional Member 1 ai_engine (forecast + historical anomaly functions)
  │  │  └──── optional Google GenAI investigation (evidence-grounded, with fallback)
  │  └─────── validation, request logs, health, workflow orchestration
  ▼
PostgreSQL
 buildings · energy_readings · predictions · anomalies · investigations · maintenance_tickets
```

The browser never imports Python models or connects directly to PostgreSQL. In the absence of the optional investigation key, investigation uses a deterministic rule-based response that labels causes as hypotheses. The backend can compare a persisted next-hour prediction with a matching actual reading; that transparent comparison is a development fallback, not a replacement for Member 1's contextual anomaly engine.

## Local setup

Use the project-noted Python 3.12 runtime (the automated suite in this sandbox was also checked on Python 3.11). From the repository root:

```bash
cd backend
python -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
cp .env.example .env
```

Set a valid local PostgreSQL URL in `backend/.env`:

```env
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/campusmind
```

Create the `campusmind` database before starting the API. Do not commit `.env` or put credentials in `DATABASE_URL` examples. `CORS_ORIGINS` is a comma-separated list of exact browser origins, for example `http://localhost:5173,http://127.0.0.1:5173`.

Start the API from `backend/`:

```bash
PYTHONPATH=.. uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

On Windows PowerShell, set `$env:PYTHONPATH = ".."` before running Uvicorn. This exposes a sibling `ai_engine/` package to the backend; it can be omitted if the optional engine is not installed.

Swagger: `http://127.0.0.1:8000/docs`

Health: `http://127.0.0.1:8000/api/health`

Swagger UI is served at `/docs`; the live OpenAPI JSON is at `/openapi.json`. A checked-in schema snapshot is available as [`openapi.json`](openapi.json). From `backend/`, regenerate it with `python export_openapi.py`; the exporter defaults to in-memory SQLite for schema generation and does not connect to PostgreSQL.

The startup lifespan creates missing tables for this prototype. Use Alembic migrations before changing an already deployed schema. `backend/seed_buildings.py` can add the five sample building records; they are examples, not real campus inventory.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | SQLAlchemy URL; PostgreSQL/psycopg is the intended runtime. |
| `CORS_ORIGINS` | No | Comma-separated exact frontend origins. |
| `MAX_UPLOAD_BYTES` | No | CSV upload cap (default 10 MiB). |
| `MAX_CSV_ROWS` | No | CSV row cap (default 100,000). |
| `GOOGLE_API_KEY` | No | Enables optional LLM investigation; without it the deterministic fallback is used. |
| `LLM_MODEL` | No | Google GenAI model identifier; verify the selected model is enabled for the configured key. |

## API routes

### Buildings and readings

- `GET /api/buildings/` and `GET /api/buildings/{building_id}`
- `POST /api/buildings/`
- `POST /api/energy/upload` — multipart form with `building_code` and `.csv` file
- `GET /api/energy/history?building_code=CS001&limit=100&offset=0`
- `GET /api/energy/summary?building_code=CS001&start=...&end=...`

CSV aliases such as `timestamp`, `electricity_kw`, and `cooling_kw` are normalized to the backend schema. Electricity is required; omitted cooling/heating/hot-water load columns are stored as zero, as in the current upload contract. Conflicting duplicate timestamps, invalid dates, non-finite values, negative loads, oversized files, and unknown buildings are rejected. Identical duplicates within a file and readings already stored for that building are skipped. Summary values are averages/minimums/peaks in kW; the API does not sum power samples and label the result kWh.

### Predictions

- `POST /api/predictions/run` with `{"building_code":"CS001","energy_type":"electricity"}`
- `GET /api/predictions/latest?building_code=CS001&energy_type=electricity`
- Compatibility endpoint: `GET /api/ai/forecast?building_code=CS001&energy_type=electricity`

Supported types: `electricity`, `cooling`, `heating`, `hot_water`. The request uses the latest 168 observations and rejects insufficient or non-consecutive hourly history with HTTP 422. Forecast output is validated and stored; model output fields are preserved in the response. A model result is not fabricated if the engine is missing or returns an invalid contract.

### Anomalies, investigations, and tickets

- `POST /api/anomalies/detect` — compares stored forecasts with readings at the forecast timestamp; request filters can include building/type/date range and explicit thresholds.
- `GET /api/anomalies?limit=50&offset=0&building_code=CS001`
- `POST /api/ai/anomalies/refresh` and `GET /api/ai/anomalies?limit=50` — call Member 1's corresponding functions when present; otherwise use/read the backend's persisted prediction comparison records.
- `POST /api/agents/investigate` with `{"anomaly_id":1}` — persists evidence, hypotheses, priority and checks. `GET /api/ai/anomalies/investigate?timestamp=...` is kept for the documented Member 1 integration contract.
- `POST /api/tickets`, `GET /api/tickets`, `GET /api/tickets/{id}`, `PATCH /api/tickets/{id}`
- `GET /api/tickets/{id}/verification?hours=24` — compares matching post-resolution readings to stored forecasts when both are available. It does not claim the ticket caused an observed change.

Ticket states: `open`, `in_progress`, `resolved`, `cancelled`. A linked anomaly has at most one ticket; update the existing ticket instead of creating a duplicate. AI causes are advisory hypotheses, not confirmed faults or automated equipment actions.

## Member 1 AI engine integration

The attached integration roadmap documents `ai_engine.engine.forecast`, `refresh_anomalies`, `get_anomalies`, and `analyze_anomaly`. This repository snapshot did **not** contain the `ai_engine/` source tree, `INTEGRATION_GUIDE.md`, trained artifacts, or its tests. The adapter imports that package optionally so the backend can start and report `ai_engine: not_configured`; forecast requests return a controlled 503 until it is installed. The configured import must be `ai_engine.engine`, and the project root must be on `PYTHONPATH` when the package is a sibling of `backend`.

Before production integration, confirm with Member 1 the exact four DataFrame target columns, timezone expectations, forecast return structure, model/artifact dependencies, and anomaly storage workflow. `requirements.txt` includes common model libraries but must be reconciled with the exact training/runtime lock file; do not change model serialization dependencies blindly.

## Tests

```bash
python -m pytest -q
```

Tests use an in-memory SQLite database and a fake forecast callable. They verify backend behavior and do not demonstrate actual trained-model performance. See [`INTEGRATION_TESTING.md`](INTEGRATION_TESTING.md) for scope and limitations.

## Deployment notes and current limitations

- Configure PostgreSQL, `CORS_ORIGINS`, and secrets in the hosting environment. Do not use wildcard CORS with credentials or expose PostgreSQL to the public internet.
- Production start command, from the backend working directory: `PYTHONPATH=.. uvicorn app.main:app --host 0.0.0.0 --port $PORT`. This allows the optional sibling `ai_engine/` package to import.
- The intended Infriqa workflow must be confirmed in its current workspace; no deployment URL is claimed here.
- This prototype has no authentication/authorization. Do not expose ticket creation, uploads, or database-backed routes to an untrusted public network until access control and rate/abuse protections are added.
- Model endpoints, trained artifacts, LLM credentials, live sensors, and deployment have not been verified in this checkout.

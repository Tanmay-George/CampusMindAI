# CampusMind AI

CampusMind AI is a prototype campus energy anomaly investigation and maintenance platform. It connects a React/Vite interface to a FastAPI backend and PostgreSQL so operators can review building load data, compare persisted predictions with actual readings, investigate unusual usage, and manage maintenance tickets.

## Operational loop

```text
Uploaded CSV readings → FastAPI validation → PostgreSQL readings
     → prediction / anomaly evidence → investigation → human-reviewed ticket
     → compare later readings with the stored expected baseline
```

The product is designed to distinguish measured evidence from possible causes. Synthetic/example records must be labelled as such; no live sensor connection, confirmed equipment fault, energy savings, or deployment is claimed by this repository.

## Repository layout

- `backend/` — FastAPI, SQLAlchemy models, CSV ingestion, prediction/anomaly adapters, investigations, tickets, and backend tests.
- `frontend/` — React + TypeScript + Vite application.

## Local development

See [`backend/README.md`](backend/README.md) for PostgreSQL setup, environment variables, API routes, backend tests, AI-engine integration, and deployment notes. For the frontend, copy `frontend/.env.example` to `frontend/.env.local`, install dependencies in `frontend/`, and run `npm run dev`.

## Architecture

React/Vite calls FastAPI over HTTP. FastAPI validates requests, reads/writes PostgreSQL, and optionally calls Member 1's `ai_engine` and a configured LLM provider. The backend returns JSON; the browser never accesses PostgreSQL or loads a Python model.

## Known limitations

The current repository snapshot does not include Member 1's `ai_engine/` package or trained model files. The forecasting adapter therefore responds with a controlled 503 until those artifacts and their authoritative integration guide are supplied. Local backend tests use an in-memory database and a forecast test double; they are not model-performance or cloud-deployment evidence. The prototype also does not yet implement authentication/authorization.

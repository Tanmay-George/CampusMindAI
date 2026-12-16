# Backend integration testing

Run the backend test suite from the `backend/` directory after installing `requirements-dev.txt`:

```bash
python -m pytest -q
```

The API tests use an isolated in-memory SQLite database. The application itself remains configured for PostgreSQL; the tests do not require a running PostgreSQL server or write to a developer database.

## Coverage

- PostgreSQL-compatible model metadata and health endpoint
- Building create/list/detail and duplicate-code handling
- CSV header aliases, unit-preserving ingestion, duplicate handling, validation, byte/row limits, history and summary queries
- Timezone and date-range validation
- Forecast history length and hourly continuity; all four target-column mappings, building isolation, non-negative result validation, controlled missing-engine/result-contract errors, persistence/latest retrieval, and actual-reading backfill using a test double
- Stored prediction-versus-reading anomaly detection, retrieval and refresh fallback
- Deterministic investigation persistence
- Ticket creation, duplicate prevention, status changes and post-resolution comparisons

## Integration limitation

The repository snapshot used to implement this backend did not include Member 1's `ai_engine/` package, its `INTEGRATION_GUIDE.md`, trained model files, or engine tests. Forecasting therefore returns HTTP 503 until that package is installed and importable as `ai_engine.engine`. The forecast API adapter and its tests use the documented function name and response fields from the Member 2 roadmap; verify the DataFrame target names and response contract against the actual Member 1 guide before enabling the model in production. The optional engine anomaly functions are likewise used only when that package is present.

No cloud deployment, live meter connection, or performance claim is implied by these local tests.

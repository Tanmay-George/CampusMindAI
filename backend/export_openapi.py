"""Regenerate the static OpenAPI schema without requiring PostgreSQL."""

import json
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


def main() -> None:
    os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
    from app.main import app

    output_path = BASE_DIR / "openapi.json"
    output_path.write_text(
        json.dumps(app.openapi(), indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"Exported {output_path.name} ({len(app.openapi()['paths'])} paths).")


if __name__ == "__main__":
    main()

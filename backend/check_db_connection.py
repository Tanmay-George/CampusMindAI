"""Manual PostgreSQL connectivity check: python check_db_connection.py."""


def main() -> None:
    try:
        from sqlalchemy import text

        from app.database import engine

        with engine.connect() as connection:
            result = connection.execute(text("SELECT 1")).scalar_one()
        print(f"Database connection successful (SELECT 1 -> {result}).")
    except Exception as error:
        print("Database connection failed. Check backend/.env and PostgreSQL availability.")
        raise SystemExit(1) from error


if __name__ == "__main__":
    main()

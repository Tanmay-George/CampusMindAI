from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    database_url: str = Field(min_length=1)
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    google_api_key: SecretStr | None = None
    llm_model: str = "gemini-2.5-flash"
    max_upload_bytes: int = Field(default=10 * 1024 * 1024, gt=0)
    max_csv_rows: int = Field(default=100_000, gt=0)

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def has_google_api_key(self) -> bool:
        return bool(self.google_api_key and self.google_api_key.get_secret_value().strip())


settings = Settings()

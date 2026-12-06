import os
from pathlib import Path
from typing import List

from dotenv import load_dotenv


# Load local secrets from the repository root or backend folder. Values already
# supplied by the deployment platform take precedence over files on disk.
BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_DIR = BACKEND_DIR.parent
load_dotenv(PROJECT_DIR / ".env", override=False)
load_dotenv(BACKEND_DIR / ".env", override=False)


def _normalize_db_url(raw_url: str) -> str:
    """Ensure Render postgres:// URLs work with SQLAlchemy 2.x."""
    if raw_url.startswith("postgres://"):
        return raw_url.replace("postgres://", "postgresql://", 1)
    return raw_url


def _build_cors_origins() -> List[str]:
    is_production = os.getenv("APP_ENV", "development").strip().lower() == "production"
    origins = [] if is_production else [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ]
    extra = os.getenv("CORS_ORIGINS", "")
    if extra:
        for item in extra.split(","):
            cleaned = item.strip().rstrip("/")
            if cleaned and cleaned not in origins:
                origins.append(cleaned)
    frontend_url = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
    if frontend_url and frontend_url not in origins:
        origins.append(frontend_url)
    extension_id = os.getenv("CHROME_EXTENSION_ID", "").strip()
    if extension_id:
        origins.append(f"chrome-extension://{extension_id}")
    return origins


class Settings:
    PROJECT_NAME: str = "StartupPilot AI Backend"
    VERSION: str = "2.0.0"
    API_V1_PREFIX: str = "/api/v1"
    _production = os.getenv("APP_ENV", "development").strip().lower() == "production"
    BACKEND_URL: str = os.getenv("BACKEND_URL", "" if _production else "http://127.0.0.1:8000").strip().rstrip("/")

    # Database
    DATABASE_URL: str = _normalize_db_url(
        os.getenv("DATABASE_URL", "sqlite:///./venturepilot.db")
    )

    # Security
    APP_ENV: str = os.getenv("APP_ENV", "development").strip().lower()
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "" if _production else "http://localhost:3000").strip().rstrip("/")
    JWT_SECRET: str = os.getenv(
        "JWT_SECRET", os.getenv("SECRET_KEY", "venturepilot_super_secret_jwt_key_hackathon_2026")
    )
    SECRET_KEY: str = JWT_SECRET

    # CORS
    CORS_ORIGINS: List[str] = _build_cors_origins()

    # Demo User Mode for Hackathon Prototype
    DEFAULT_USER_ID: str = "00000000-0000-0000-0000-000000000001"
    DEFAULT_USER_NAME: str = "Ayush Verma"
    DEFAULT_USER_EMAIL: str = "founder@venturepilot.ai"

    # AI Configuration (Phase 2)
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
    ALLOWED_GEMINI_MODELS: tuple[str, ...] = (
        "gemini-3.8-flash",
        "gemini-3.5-flash",
        "gemini-3.5-flash-lite",
    )
    SEARCH_API_KEY: str = os.getenv("SEARCH_API_KEY", "")
    SEARCH_PROVIDER: str = os.getenv("SEARCH_PROVIDER", "mock")  # "tavily", "serper", or "mock"
    AI_TIMEOUT_SECONDS: int = int(os.getenv("AI_TIMEOUT_SECONDS", "25"))
    MAX_RETRIES: int = int(os.getenv("MAX_RETRIES", "0"))

    # Local assistant provider. The Chrome extension sends the selected page
    # context to this backend; Ollama handles the answer without Gemini.
    ASSISTANT_PROVIDER: str = os.getenv("ASSISTANT_PROVIDER", "ollama").strip().lower()
    OLLAMA_BASE_URL: str = os.getenv(
        "OLLAMA_BASE_URL", "" if _production else "http://127.0.0.1:11434"
    ).strip().rstrip("/")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "qwen2.5:3b")
    OLLAMA_TIMEOUT_SECONDS: int = int(os.getenv("OLLAMA_TIMEOUT_SECONDS", "180"))
    OLLAMA_TEMPERATURE: float = float(os.getenv("OLLAMA_TEMPERATURE", "0.15"))
    OLLAMA_NUM_CTX: int = int(os.getenv("OLLAMA_NUM_CTX", "8192"))

    @staticmethod
    def validate_startup() -> None:
        if settings.APP_ENV == "production":
            if len(settings.JWT_SECRET) < 32 or settings.JWT_SECRET == "venturepilot_super_secret_jwt_key_hackathon_2026" or settings.JWT_SECRET.lower().startswith(("replace_", "your_")):
                raise RuntimeError("Set a random JWT_SECRET (or SECRET_KEY) of at least 32 characters before starting in production.")
            if settings.DATABASE_URL.startswith("sqlite:"):
                raise RuntimeError("Production requires a persistent database; configure DATABASE_URL.")
            if settings.ASSISTANT_PROVIDER != "ollama" and (not settings.GEMINI_API_KEY.strip() or settings.GEMINI_API_KEY.lower().startswith(("replace_", "your_"))):
                raise RuntimeError("Set GEMINI_API_KEY before starting in production.")
            if settings.ASSISTANT_PROVIDER != "ollama" and settings.GEMINI_MODEL not in settings.ALLOWED_GEMINI_MODELS:
                raise RuntimeError("GEMINI_MODEL must be one of the supported models configured by this application.")
            if any(url and not url.startswith("https://") for url in (settings.FRONTEND_URL, settings.BACKEND_URL)):
                raise RuntimeError("Production FRONTEND_URL and BACKEND_URL must use HTTPS origins when configured.")


settings = Settings()

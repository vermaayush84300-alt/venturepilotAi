import os
from typing import List

class Settings:
    PROJECT_NAME: str = "VenturePilot AI Backend"
    VERSION: str = "2.0.0"
    API_V1_PREFIX: str = "/api/v1"
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./venturepilot.db")
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ]
    
    # Demo User Mode for Hackathon Prototype
    DEFAULT_USER_ID: str = "00000000-0000-0000-0000-000000000001"
    DEFAULT_USER_NAME: str = "Alex Mercer"
    DEFAULT_USER_EMAIL: str = "founder@venturepilot.ai"

    # AI Configuration (Phase 2)
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
    SEARCH_API_KEY: str = os.getenv("SEARCH_API_KEY", "")
    SEARCH_PROVIDER: str = os.getenv("SEARCH_PROVIDER", "mock")  # "tavily", "serper", or "mock"
    AI_TIMEOUT_SECONDS: int = int(os.getenv("AI_TIMEOUT_SECONDS", "60"))
    MAX_RETRIES: int = int(os.getenv("MAX_RETRIES", "2"))

settings = Settings()

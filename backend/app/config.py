"""
Application configuration and security settings.
Reads environment variables with sensible defaults for local development.
"""

import os
from typing import List, Optional
from pathlib import Path


class Settings:
    PROJECT_NAME: str = "AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans"
    VERSION: str = "7.0.0"

    # Host & Port configuration
    HOST: str = os.getenv("HOST", "127.0.0.1")
    PORT: int = int(os.getenv("PORT", "8000"))

    # Database URL
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    DEFAULT_DB_FILE: Path = BASE_DIR / "artisan_market.db"
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_DB_FILE.as_posix()}")

    # AI Provider configuration
    GEMINI_API_KEY: Optional[str] = os.getenv("GEMINI_API_KEY")
    AI_MODEL_NAME: str = os.getenv("AI_MODEL_NAME", "gemini-1.5-flash")

    # CORS Configuration
    # Standard development origins for Metro/Expo Web (8081..8085), Classic Expo, Vite, Android emulator, and local services
    DEFAULT_CORS_ORIGINS: List[str] = [
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://localhost:8081",
        "http://127.0.0.1:8081",
        "http://localhost:8082",
        "http://127.0.0.1:8082",
        "http://localhost:8083",
        "http://127.0.0.1:8083",
        "http://localhost:8084",
        "http://127.0.0.1:8084",
        "http://localhost:8085",
        "http://127.0.0.1:8085",
        "http://localhost:19000",
        "http://127.0.0.1:19000",
        "http://localhost:19006",
        "http://127.0.0.1:19006",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://10.0.2.2:8000",
        "http://10.0.2.2:8081",
        "exp://localhost:8081",
        "exp://127.0.0.1:8081",
    ]

    # Allow any local loopback port during development while still rejecting arbitrary external domains
    DEFAULT_CORS_ORIGIN_REGEX: str = r"^https?://(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?$"

    @property
    def cors_origins(self) -> List[str]:
        raw_origins = os.getenv("ALLOWED_ORIGINS")
        if raw_origins:
            origins = [o.strip() for o in raw_origins.split(",") if o.strip()]
            return origins
        return self.DEFAULT_CORS_ORIGINS

    @property
    def cors_allow_credentials(self) -> bool:
        # According to CORS spec, wildcard '*' cannot be used with allow_credentials=True
        if "*" in self.cors_origins:
            return False
        return True

    @property
    def cors_origin_regex(self) -> Optional[str]:
        return os.getenv("ALLOWED_ORIGIN_REGEX", self.DEFAULT_CORS_ORIGIN_REGEX)


settings = Settings()

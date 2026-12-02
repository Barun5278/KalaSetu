"""
Database configuration and session management for the Artisan Market application.
Configured for SQLite with thread-safety for FastAPI and SQLAlchemy 2.0 compatibility.
"""

from pathlib import Path
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session

# Dynamically resolve path to backend/artisan_market.db
# This ensures that whether commands run from project root or inside backend,
# the exact same persistent database file is accessed.
BASE_DIR = Path(__file__).resolve().parent.parent
DB_FILE = BASE_DIR / "artisan_market.db"
SQLALCHEMY_DATABASE_URL = f"sqlite:///{DB_FILE.as_posix()}"

# SQLite requires check_same_thread=False when used across multiple threads in FastAPI
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False,
)

# Session factory
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

# Declarative Base for all database models
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency that yields an independent database session per request
    and safely closes it when the request is complete.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

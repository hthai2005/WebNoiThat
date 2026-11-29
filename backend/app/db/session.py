"""
SQLAlchemy engine and session factory.
Configured for MySQL via XAMPP with pool_pre_ping and utf8mb4.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,          # Detect stale connections (important for XAMPP)
    pool_recycle=1800,           # Recycle connections every 30 minutes
    pool_size=5,
    max_overflow=10,
    echo=False,                  # Set True for SQL debug logging
    connect_args={
        "charset": "utf8mb4",    # Full Unicode + emoji + Vietnamese
    },
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """FastAPI dependency: yields a DB session and closes it after request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


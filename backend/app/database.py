from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings
import os

Base = declarative_base()

# Check if we're in development mode and PostgreSQL is not available
def get_database_url():
    if os.getenv("SKIP_DATABASE", "false").lower() == "true":
        # Use SQLite for development when PostgreSQL is not available
        return "sqlite:///./dev.db"
    return settings.DATABASE_URL

try:
    engine = create_engine(get_database_url())
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
except Exception as e:
    print(f"Warning: Could not create database engine: {e}")
    print("Using in-memory SQLite for development")
    engine = create_engine("sqlite:///./dev.db")
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    """Initialize database tables"""
    try:
        # Import models to ensure they're registered
        from . import models
        # Create all tables
        Base.metadata.create_all(bind=engine)
        print("Database tables created successfully")
    except Exception as e:
        print(f"Error creating database tables: {e}")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

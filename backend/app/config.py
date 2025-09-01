from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql://user:password@localhost/lavalytics"
    
    # API Keys (optional for development)
    OPENAI_API_KEY: Optional[str] = None
    GOOGLE_PLACES_API_KEY: Optional[str] = None
    YELP_API_KEY: Optional[str] = None
    
    # JWT
    SECRET_KEY: str = "lavalytics-secret-key-2024-development"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # App Settings
    APP_NAME: str = "LavaLytics"
    DEBUG: bool = True
    
    class Config:
        env_file = ".env"
        extra = "ignore"  # Ignore extra fields

settings = Settings()

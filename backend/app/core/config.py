import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./vistarai.db"
    REDIS_URL: str = "redis://localhost:6379"
    OPENAI_API_KEY: str = ""
    GOOGLE_API_KEY: str = ""
    SECRET_KEY: str = "vistarai-secret-key-change-in-prod"
    DEBUG: bool = True
    CORS_ORIGINS: list = ["http://localhost:5173", "http://localhost:3000", "https://vistarai.vercel.app"]

    class Config:
        env_file = ".env"

settings = Settings()

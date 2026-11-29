"""
Application configuration using pydantic-settings.
Reads from .env file automatically.
"""
import json
from typing import List, Union

from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )

    # Project
    PROJECT_NAME: str = "HTTT05 Furniture Store API"
    API_V1_STR: str = "/api/v1"

    # Database
    DATABASE_URL: str = "mysql+pymysql://root:@localhost:3306/httt05_furniture?charset=utf8mb4"

    # JWT
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # CORS - accepts JSON string array or list
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            # Try JSON first, fallback to comma split
            try:
                return json.loads(v)
            except json.JSONDecodeError:
                return [i.strip() for i in v.split(",")]
        return v

    # Upload
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE_MB: int = 10
    IMAGE_WEBP_QUALITY: int = 85
    IMAGE_MAX_WIDTH: int = 1600
    IMAGE_THUMBNAIL_WIDTH: int = 500

    # Seed Admin
    ADMIN_EMAIL: str = "admin@fermliving.vn"
    ADMIN_PASSWORD: str = "Admin@12345"
    ADMIN_FULLNAME: str = "Admin Hệ Thống"


settings = Settings()


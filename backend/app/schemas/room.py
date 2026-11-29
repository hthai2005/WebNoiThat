"""
Pydantic schemas for Room.
"""
from typing import Optional
from pydantic import BaseModel, Field


class RoomBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    banner_image: Optional[str] = None
    sort_order: int = 0
    is_active: bool = True


class RoomCreate(RoomBase):
    pass


class RoomUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    banner_image: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None


class RoomRead(RoomBase):
    id: int

    model_config = {"from_attributes": True}


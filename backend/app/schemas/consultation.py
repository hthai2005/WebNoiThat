"""
Pydantic schemas for Consultation.
"""
from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, EmailStr, Field
from app.models.consultation import ConsultationStatus


class ConsultationCreate(BaseModel):
    # For authenticated users, user_id comes from token
    # For guests:
    guest_name: Optional[str] = Field(None, min_length=2, max_length=255)
    guest_email: Optional[EmailStr] = None
    guest_phone: Optional[str] = Field(None, max_length=20)

    room_type: str = Field(..., min_length=1, max_length=100)
    budget_range: Optional[str] = Field(None, max_length=100)
    note: Optional[str] = None
    preferred_date: Optional[date] = None


class ConsultationAdminReply(BaseModel):
    admin_reply: str = Field(..., min_length=1)
    status: ConsultationStatus = ConsultationStatus.contacted


class ConsultationRead(BaseModel):
    id: int
    user_id: Optional[int] = None
    guest_name: Optional[str] = None
    guest_email: Optional[str] = None
    guest_phone: Optional[str] = None
    room_type: str
    budget_range: Optional[str] = None
    note: Optional[str] = None
    preferred_date: Optional[date] = None
    status: ConsultationStatus
    admin_reply: Optional[str] = None
    replied_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class PaginatedConsultations(BaseModel):
    total: int
    page: int
    page_size: int
    items: list[ConsultationRead]


"""
Consultation model - Yêu cầu tư vấn thiết kế nội thất.
"""
import enum
from datetime import datetime, date
from typing import Optional

from sqlalchemy import String, Text, Integer, ForeignKey, DateTime, Date, func, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class ConsultationStatus(str, enum.Enum):
    pending = "pending"
    contacted = "contacted"
    in_progress = "in_progress"
    completed = "completed"
    cancelled = "cancelled"


class Consultation(Base):
    __tablename__ = "consultations"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    # User (optional - may be a guest)
    user_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)

    # Guest info (used if user_id is null)
    guest_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    guest_email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    guest_phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)

    # Consultation details
    room_type: Mapped[str] = mapped_column(String(100), nullable=False)   # e.g. "living_room", "bedroom"
    budget_range: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)  # e.g. "10M-20M VND"
    note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    preferred_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)

    # Status & admin reply
    status: Mapped[ConsultationStatus] = mapped_column(
        SAEnum(ConsultationStatus, values_callable=lambda x: [e.value for e in x]),
        default=ConsultationStatus.pending,
    )
    admin_reply: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    replied_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # Relationships
    user: Mapped[Optional["User"]] = relationship("User", back_populates="consultations")


"""
Consultations endpoints.
"""
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_current_staff_or_admin, get_current_user_optional
from app.db.session import get_db
from app.models.consultation import Consultation, ConsultationStatus
from app.models.user import User
from app.schemas.consultation import (
    ConsultationCreate, ConsultationAdminReply, ConsultationRead, PaginatedConsultations,
)

router = APIRouter(prefix="/consultations", tags=["Consultations"])


@router.post("/", response_model=ConsultationRead, status_code=201)
def create_consultation(
    payload: ConsultationCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    # Validate: either logged in OR guest info provided
    if not current_user:
        if not payload.guest_name or not payload.guest_phone:
            raise HTTPException(
                status_code=400,
                detail="Guest name and phone are required for non-authenticated users",
            )

    consultation = Consultation(
        user_id=current_user.id if current_user else None,
        guest_name=payload.guest_name,
        guest_email=payload.guest_email,
        guest_phone=payload.guest_phone,
        room_type=payload.room_type,
        budget_range=payload.budget_range,
        note=payload.note,
        preferred_date=payload.preferred_date,
    )
    db.add(consultation)
    db.commit()
    db.refresh(consultation)
    return consultation


@router.get("/my", response_model=PaginatedConsultations)
def my_consultations(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = (
        db.query(Consultation)
        .filter(Consultation.user_id == current_user.id)
        .order_by(Consultation.created_at.desc())
    )
    total = q.count()
    items = q.offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedConsultations(total=total, page=page, page_size=page_size, items=items)


@router.get("/", response_model=PaginatedConsultations, dependencies=[Depends(get_current_staff_or_admin)])
def list_consultations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[ConsultationStatus] = None,
    db: Session = Depends(get_db),
):
    q = db.query(Consultation).order_by(Consultation.created_at.desc())
    if status:
        q = q.filter(Consultation.status == status)
    total = q.count()
    items = q.offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedConsultations(total=total, page=page, page_size=page_size, items=items)


@router.get("/{consultation_id}", response_model=ConsultationRead)
def get_consultation(
    consultation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    c = db.get(Consultation, consultation_id)
    if not c:
        raise HTTPException(status_code=404, detail="Consultation not found")
    if current_user.role.value not in ("admin", "staff") and c.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return c


@router.patch("/{consultation_id}/reply", response_model=ConsultationRead, dependencies=[Depends(get_current_staff_or_admin)])
def reply_consultation(
    consultation_id: int,
    payload: ConsultationAdminReply,
    db: Session = Depends(get_db),
):
    c = db.get(Consultation, consultation_id)
    if not c:
        raise HTTPException(status_code=404, detail="Consultation not found")
    c.admin_reply = payload.admin_reply
    c.status = payload.status
    c.replied_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(c)
    return c


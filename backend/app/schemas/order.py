"""
Pydantic schemas for Order and OrderItem.
"""
from decimal import Decimal
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field
from app.models.order import OrderStatus, PaymentMethod, PaymentStatus


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(..., ge=1)


class OrderItemRead(BaseModel):
    id: int
    product_id: int
    product_name: str
    product_sku: Optional[str] = None
    unit_price: Decimal
    quantity: int
    subtotal: Decimal

    model_config = {"from_attributes": True}


class OrderCreate(BaseModel):
    shipping_name: str = Field(..., min_length=2, max_length=255)
    shipping_phone: str = Field(..., min_length=9, max_length=20)
    shipping_email: Optional[EmailStr] = None
    shipping_address: str = Field(..., min_length=5, max_length=500)
    note: Optional[str] = None
    payment_method: PaymentMethod = PaymentMethod.cod
    payment_status: PaymentStatus = PaymentStatus.unpaid
    items: List[OrderItemCreate] = Field(..., min_length=1)


class OrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderPaymentUpdate(BaseModel):
    payment_status: PaymentStatus


class OrderRead(BaseModel):
    id: int
    user_id: Optional[int] = None
    shipping_name: str
    shipping_phone: str
    shipping_email: Optional[str] = None
    shipping_address: str
    note: Optional[str] = None
    subtotal: Decimal
    shipping_fee: Decimal
    total_amount: Decimal
    status: OrderStatus
    payment_method: PaymentMethod
    payment_status: PaymentStatus
    created_at: datetime
    items: List[OrderItemRead] = []

    model_config = {"from_attributes": True}


class PaginatedOrders(BaseModel):
    total: int
    page: int
    page_size: int
    items: List[OrderRead]


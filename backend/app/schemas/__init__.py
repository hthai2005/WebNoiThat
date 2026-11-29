# app/schemas/__init__.py
from app.schemas.user import UserBase, UserCreate, UserUpdate, UserAdminUpdate, UserRead, UserPublic
from app.schemas.auth import Token, TokenPayload, LoginRequest
from app.schemas.room import RoomBase, RoomCreate, RoomUpdate, RoomRead
from app.schemas.category import CategoryBase, CategoryCreate, CategoryUpdate, CategoryRead
from app.schemas.product import (
    ProductImageRead, ProductBase, ProductCreate, ProductUpdate,
    ProductRead, ProductListRead, PaginatedProducts,
)
from app.schemas.order import (
    OrderItemCreate, OrderItemRead, OrderCreate,
    OrderStatusUpdate, OrderPaymentUpdate, OrderRead, PaginatedOrders,
)
from app.schemas.consultation import (
    ConsultationCreate, ConsultationAdminReply, ConsultationRead, PaginatedConsultations,
)

__all__ = [
    "UserBase", "UserCreate", "UserUpdate", "UserAdminUpdate", "UserRead", "UserPublic",
    "Token", "TokenPayload", "LoginRequest",
    "RoomBase", "RoomCreate", "RoomUpdate", "RoomRead",
    "CategoryBase", "CategoryCreate", "CategoryUpdate", "CategoryRead",
    "ProductImageRead", "ProductBase", "ProductCreate", "ProductUpdate",
    "ProductRead", "ProductListRead", "PaginatedProducts",
    "OrderItemCreate", "OrderItemRead", "OrderCreate",
    "OrderStatusUpdate", "OrderPaymentUpdate", "OrderRead", "PaginatedOrders",
    "ConsultationCreate", "ConsultationAdminReply", "ConsultationRead", "PaginatedConsultations",
]


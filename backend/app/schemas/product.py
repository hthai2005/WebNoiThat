"""
Pydantic schemas for Product and ProductImage.
"""
from decimal import Decimal
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class ProductImageRead(BaseModel):
    id: int
    original_url: str
    webp_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    alt_text: Optional[str] = None
    is_primary: bool
    sort_order: int

    model_config = {"from_attributes": True}


class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=255)
    sku: Optional[str] = None
    description: Optional[str] = None
    material: Optional[str] = None
    dimensions: Optional[str] = None
    price: Decimal = Field(..., ge=0)
    stock_quantity: int = Field(default=0, ge=0)
    is_featured: bool = False
    is_active: bool = True
    room_id: Optional[int] = None
    category_id: Optional[int] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    sku: Optional[str] = None
    description: Optional[str] = None
    material: Optional[str] = None
    dimensions: Optional[str] = None
    price: Optional[Decimal] = Field(None, ge=0)
    stock_quantity: Optional[int] = Field(None, ge=0)
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None
    room_id: Optional[int] = None
    category_id: Optional[int] = None


class ProductRead(ProductBase):
    id: int
    created_at: datetime
    images: List[ProductImageRead] = []

    model_config = {"from_attributes": True}


class ProductListRead(BaseModel):
    id: int
    name: str
    slug: str
    sku: Optional[str] = None
    material: Optional[str] = None
    price: Decimal
    stock_quantity: int
    is_featured: bool
    is_active: bool
    room_id: Optional[int] = None
    category_id: Optional[int] = None
    primary_image: Optional[ProductImageRead] = None
    secondary_image: Optional[ProductImageRead] = None

    model_config = {"from_attributes": True}


class PaginatedProducts(BaseModel):
    total: int
    page: int
    page_size: int
    items: List[ProductListRead]


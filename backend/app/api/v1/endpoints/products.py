"""
Products endpoints with filtering, pagination, and image upload.
"""
from decimal import Decimal
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import or_

from app.api.deps import get_current_admin
from app.db.session import get_db
from app.models.product import Product
from app.models.product_image import ProductImage
from app.schemas.product import (
    ProductCreate, ProductUpdate, ProductRead, ProductListRead, PaginatedProducts
)
from app.services.image_service import process_and_save_image

router = APIRouter(prefix="/products", tags=["Products"])


def _to_list_item(product: Product) -> ProductListRead:
    """List card payload: primary shot plus a second angle when one exists."""
    images = list(product.images or [])
    primary = next((img for img in images if img.is_primary), None)
    if primary is None and images:
        primary = images[0]
    others = [img for img in images if primary is None or img.id != primary.id]
    others.sort(key=lambda img: img.sort_order)
    secondary = others[0] if others else None
    return ProductListRead(
        id=product.id,
        name=product.name,
        slug=product.slug,
        sku=product.sku,
        material=product.material,
        price=product.price,
        stock_quantity=product.stock_quantity,
        is_featured=product.is_featured,
        is_active=product.is_active,
        room_id=product.room_id,
        category_id=product.category_id,
        primary_image=primary,
        secondary_image=secondary,
    )


def _load_product(db: Session, product_id: int) -> Product:
    product = (
        db.query(Product)
        .options(selectinload(Product.images))
        .filter(Product.id == product_id)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.get("/", response_model=PaginatedProducts)
def list_products(
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
    room_id: Optional[int] = None,
    category_id: Optional[int] = None,
    is_featured: Optional[bool] = None,
    include_inactive: bool = False,
    search: Optional[str] = None,
    min_price: Optional[Decimal] = None,
    max_price: Optional[Decimal] = None,
    sort_by: Optional[str] = Query(None, pattern="^(featured|newest|price_asc|price_desc)$"),
    db: Session = Depends(get_db),
):
    q = db.query(Product).options(selectinload(Product.images))
    if not include_inactive:
        q = q.filter(Product.is_active == True)
    if room_id:
        q = q.filter(Product.room_id == room_id)
    if category_id:
        q = q.filter(Product.category_id == category_id)
    if is_featured is not None:
        q = q.filter(Product.is_featured == is_featured)
    if search:
        q = q.filter(or_(Product.name.ilike(f"%{search}%"), Product.sku.ilike(f"%{search}%")))
    if min_price is not None:
        q = q.filter(Product.price >= min_price)
    if max_price is not None:
        q = q.filter(Product.price <= max_price)

    order_clause = (Product.id.desc(),)
    if sort_by == "featured":
        order_clause = (Product.is_featured.desc(), Product.id.desc())
    elif sort_by == "price_asc":
        order_clause = (Product.price.asc(),)
    elif sort_by == "price_desc":
        order_clause = (Product.price.desc(),)

    total = q.count()
    products = q.order_by(*order_clause).offset((page - 1) * page_size).limit(page_size).all()
    items = [_to_list_item(p) for p in products]
    return PaginatedProducts(total=total, page=page, page_size=page_size, items=items)


@router.get("/featured", response_model=List[ProductListRead])
def get_featured_products(limit: int = Query(8, ge=1, le=20), db: Session = Depends(get_db)):
    products = (
        db.query(Product)
        .options(selectinload(Product.images))
        .filter(Product.is_active == True, Product.is_featured == True)
        .limit(limit)
        .all()
    )
    return [_to_list_item(p) for p in products]


@router.get("/{product_id}", response_model=ProductRead)
def get_product(product_id: int, db: Session = Depends(get_db)):
    return _load_product(db, product_id)


@router.get("/by-slug/{slug}", response_model=ProductRead)
def get_product_by_slug(slug: str, db: Session = Depends(get_db)):
    product = (
        db.query(Product)
        .options(selectinload(Product.images))
        .filter(Product.slug == slug, Product.is_active == True)
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("/", response_model=ProductRead, status_code=201, dependencies=[Depends(get_current_admin)])
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    if db.query(Product).filter(Product.slug == payload.slug).first():
        raise HTTPException(status_code=400, detail="Slug already exists")
    product = Product(**payload.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return _load_product(db, product.id)


@router.patch("/{product_id}", response_model=ProductRead, dependencies=[Depends(get_current_admin)])
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)):
    product = _load_product(db, product_id)
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(product, k, v)
    db.commit()
    db.refresh(product)
    return _load_product(db, product_id)


@router.delete("/{product_id}", status_code=204, dependencies=[Depends(get_current_admin)])
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()


# ---- Image management ----

@router.post("/{product_id}/images", response_model=ProductRead, dependencies=[Depends(get_current_admin)])
async def upload_product_image(
    product_id: int,
    file: UploadFile = File(...),
    alt_text: Optional[str] = None,
    is_primary: bool = False,
    db: Session = Depends(get_db),
):
    product = _load_product(db, product_id)
    image_data = await process_and_save_image(file, subfolder="products", alt_text=alt_text or product.name)

    # If setting primary, unset others
    if is_primary:
        for img in product.images:
            img.is_primary = False

    sort_order = len(product.images)
    img = ProductImage(
        product_id=product_id,
        original_url=image_data["original_url"],
        webp_url=image_data["webp_url"],
        thumbnail_url=image_data["thumbnail_url"],
        alt_text=image_data["alt_text"],
        is_primary=is_primary or sort_order == 0,  # First image is auto-primary
        sort_order=sort_order,
    )
    db.add(img)
    db.commit()
    return _load_product(db, product_id)


@router.post("/{product_id}/images/batch", response_model=ProductRead, dependencies=[Depends(get_current_admin)])
async def upload_product_images_batch(
    product_id: int,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
):
    product = _load_product(db, product_id)
    has_primary = any(img.is_primary for img in product.images)
    base_order = len(product.images)

    for idx, file in enumerate(files):
        image_data = await process_and_save_image(file, subfolder="products", alt_text=product.name)
        is_first_primary = not has_primary and idx == 0
        img = ProductImage(
            product_id=product_id,
            original_url=image_data["original_url"],
            webp_url=image_data["webp_url"],
            thumbnail_url=image_data["thumbnail_url"],
            alt_text=image_data["alt_text"],
            is_primary=is_first_primary,
            sort_order=base_order + idx,
        )
        if is_first_primary:
            has_primary = True
        db.add(img)

    db.commit()
    return _load_product(db, product_id)


@router.patch("/{product_id}/images/{image_id}/primary", response_model=ProductRead, dependencies=[Depends(get_current_admin)])
def set_primary_product_image(product_id: int, image_id: int, db: Session = Depends(get_db)):
    product = _load_product(db, product_id)
    target = next((img for img in product.images if img.id == image_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Image not found")
    for img in product.images:
        img.is_primary = img.id == image_id
    db.commit()
    return _load_product(db, product_id)


@router.delete("/{product_id}/images/{image_id}", status_code=204, dependencies=[Depends(get_current_admin)])
def delete_product_image(product_id: int, image_id: int, db: Session = Depends(get_db)):
    img = db.get(ProductImage, image_id)
    if not img or img.product_id != product_id:
        raise HTTPException(status_code=404, detail="Image not found")
    was_primary = img.is_primary
    db.delete(img)
    db.commit()
    if was_primary:
        remaining = db.query(ProductImage).filter(ProductImage.product_id == product_id).order_by(ProductImage.sort_order).first()
        if remaining:
            remaining.is_primary = True
            db.commit()


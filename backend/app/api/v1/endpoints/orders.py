"""
Orders endpoints.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_user, get_current_staff_or_admin, get_current_user_optional
from app.db.session import get_db
from app.models.order import Order, OrderItem, OrderStatus, PaymentMethod, PaymentStatus
from app.models.product import Product
from app.models.user import User
from app.schemas.order import (
    OrderCreate, OrderRead, OrderStatusUpdate, OrderPaymentUpdate, PaginatedOrders
)

router = APIRouter(prefix="/orders", tags=["Orders"])

SHIPPING_FEE = 50000  # 50,000 VND flat


def _load_order(db: Session, order_id: int) -> Order:
    order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.post("/", response_model=OrderRead, status_code=201)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    items_data = []
    subtotal = 0

    for item_in in payload.items:
        product = db.get(Product, item_in.product_id)
        if not product or not product.is_active:
            raise HTTPException(status_code=404, detail=f"Product {item_in.product_id} not found")
        if product.stock_quantity < item_in.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for '{product.name}' (available: {product.stock_quantity})",
            )
        line_total = float(product.price) * item_in.quantity
        subtotal += line_total
        items_data.append({
            "product": product,
            "quantity": item_in.quantity,
            "unit_price": product.price,
            "subtotal": line_total,
        })

    total_amount = subtotal + SHIPPING_FEE
    initial_payment_status = (
        payload.payment_status
        if payload.payment_method != PaymentMethod.cod
        else PaymentStatus.unpaid
    )

    order = Order(
        user_id=current_user.id if current_user else None,
        shipping_name=payload.shipping_name,
        shipping_phone=payload.shipping_phone,
        shipping_email=payload.shipping_email,
        shipping_address=payload.shipping_address,
        note=payload.note,
        payment_method=payload.payment_method,
        payment_status=initial_payment_status,
        subtotal=subtotal,
        shipping_fee=SHIPPING_FEE,
        total_amount=total_amount,
    )
    db.add(order)
    db.flush()  # get order.id

    for item_d in items_data:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item_d["product"].id,
            product_name=item_d["product"].name,
            product_sku=item_d["product"].sku,
            unit_price=item_d["unit_price"],
            quantity=item_d["quantity"],
            subtotal=item_d["subtotal"],
        )
        db.add(order_item)
        # Deduct stock
        item_d["product"].stock_quantity -= item_d["quantity"]

    db.commit()
    return _load_order(db, order.id)


@router.get("/my", response_model=PaginatedOrders)
def my_orders(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
    )
    total = q.count()
    orders = q.offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedOrders(total=total, page=page, page_size=page_size, items=orders)


@router.get("/", response_model=PaginatedOrders, dependencies=[Depends(get_current_staff_or_admin)])
def list_all_orders(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[OrderStatus] = None,
    payment_status: Optional[PaymentStatus] = None,
    db: Session = Depends(get_db),
):
    q = db.query(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc())
    if status:
        q = q.filter(Order.status == status)
    if payment_status:
        q = q.filter(Order.payment_status == payment_status)
    total = q.count()
    orders = q.offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedOrders(total=total, page=page, page_size=page_size, items=orders)


@router.get("/{order_id}", response_model=OrderRead)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = _load_order(db, order_id)
    if current_user.role.value not in ("admin", "staff") and order.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return order


@router.patch("/{order_id}/status", response_model=OrderRead, dependencies=[Depends(get_current_staff_or_admin)])
def update_order_status(order_id: int, payload: OrderStatusUpdate, db: Session = Depends(get_db)):
    order = _load_order(db, order_id)
    prev_status = order.status
    next_status = payload.status

    # Restore stock when cancelling an active order
    if prev_status != OrderStatus.cancelled and next_status == OrderStatus.cancelled:
        for item in order.items:
            product = db.get(Product, item.product_id)
            if product:
                product.stock_quantity += item.quantity
    # Re-deduct stock if un-cancelling an order
    elif prev_status == OrderStatus.cancelled and next_status != OrderStatus.cancelled:
        for item in order.items:
            product = db.get(Product, item.product_id)
            if product:
                if product.stock_quantity < item.quantity:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Insufficient stock to reactivate order for '{product.name}'",
                    )
                product.stock_quantity -= item.quantity

    order.status = next_status
    db.commit()
    return _load_order(db, order_id)


@router.patch("/{order_id}/payment", response_model=OrderRead, dependencies=[Depends(get_current_staff_or_admin)])
def update_order_payment(order_id: int, payload: OrderPaymentUpdate, db: Session = Depends(get_db)):
    order = _load_order(db, order_id)
    order.payment_status = payload.payment_status
    db.commit()
    return _load_order(db, order_id)


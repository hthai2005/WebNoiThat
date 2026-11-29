"""
Admin analytics and inventory reports endpoints.
"""
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, selectinload

from app.api.deps import get_current_admin
from app.db.session import get_db
from app.models.category import Category
from app.models.consultation import Consultation, ConsultationStatus
from app.models.order import Order, OrderItem, OrderStatus, PaymentStatus
from app.models.product import Product
from app.models.room import Room
from app.models.user import User, UserRole

router = APIRouter(prefix="/reports", tags=["Reports"], dependencies=[Depends(get_current_admin)])


@router.get("/dashboard")
def get_dashboard_report(
    days: int = Query(14, ge=7, le=90),
    db: Session = Depends(get_db),
):
    # Valid revenue orders: not cancelled AND (paid OR completed)
    valid_orders_q = db.query(Order).filter(
        Order.status != OrderStatus.cancelled,
        or_(Order.payment_status == PaymentStatus.paid, Order.status == OrderStatus.completed),
    )

    total_revenue = float(
        valid_orders_q.with_entities(func.coalesce(func.sum(Order.total_amount), 0)).scalar() or 0
    )
    total_orders = db.query(Order).count()
    pending_orders = db.query(Order).filter(Order.status == OrderStatus.pending).count()
    total_customers = db.query(User).filter(User.role == UserRole.customer).count()
    total_products = db.query(Product).filter(Product.is_active == True).count()
    pending_consultations = (
        db.query(Consultation).filter(Consultation.status == ConsultationStatus.pending).count()
    )

    # Inventory metrics
    active_products = (
        db.query(Product)
        .options(selectinload(Product.room), selectinload(Product.category))
        .filter(Product.is_active == True)
        .all()
    )
    total_inventory_value = sum(float(p.price) * p.stock_quantity for p in active_products)
    low_stock_items = [p for p in active_products if p.stock_quantity <= 5]
    low_stock_items.sort(key=lambda p: p.stock_quantity)
    out_of_stock_count = sum(1 for p in active_products if p.stock_quantity == 0)

    # Revenue by day (last `days` days)
    now = datetime.now(timezone.utc)
    start_date = (now - timedelta(days=days - 1)).date()
    day_map = {
        (start_date + timedelta(days=i)).isoformat(): {"date": (start_date + timedelta(days=i)).strftime("%d/%m"), "revenue": 0.0, "orders": 0}
        for i in range(days)
    }

    recent_orders = (
        valid_orders_q.filter(Order.created_at >= datetime.combine(start_date, datetime.min.time(), tzinfo=timezone.utc))
        .all()
    )
    for o in recent_orders:
        if o.created_at:
            key = o.created_at.date().isoformat()
            if key in day_map:
                day_map[key]["revenue"] += float(o.total_amount)
                day_map[key]["orders"] += 1

    # Revenue by Category & Room
    cat_rows = (
        db.query(
            Category.name,
            func.coalesce(func.sum(OrderItem.subtotal), 0).label("revenue"),
            func.coalesce(func.sum(OrderItem.quantity), 0).label("units"),
        )
        .join(Product, Product.category_id == Category.id)
        .join(OrderItem, OrderItem.product_id == Product.id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(
            Order.status != OrderStatus.cancelled,
            or_(Order.payment_status == PaymentStatus.paid, Order.status == OrderStatus.completed),
        )
        .group_by(Category.id, Category.name)
        .all()
    )

    room_rows = (
        db.query(
            Room.name,
            func.coalesce(func.sum(OrderItem.subtotal), 0).label("revenue"),
            func.coalesce(func.sum(OrderItem.quantity), 0).label("units"),
        )
        .join(Product, Product.room_id == Room.id)
        .join(OrderItem, OrderItem.product_id == Product.id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(
            Order.status != OrderStatus.cancelled,
            or_(Order.payment_status == PaymentStatus.paid, Order.status == OrderStatus.completed),
        )
        .group_by(Room.id, Room.name)
        .all()
    )

    return {
        "kpis": {
            "total_revenue": total_revenue,
            "total_orders": total_orders,
            "pending_orders": pending_orders,
            "total_customers": total_customers,
            "total_products": total_products,
            "pending_consultations": pending_consultations,
            "low_stock_count": len(low_stock_items),
            "out_of_stock_count": out_of_stock_count,
            "total_inventory_value": total_inventory_value,
        },
        "revenue_by_day": list(day_map.values()),
        "revenue_by_category": [
            {"name": r.name, "revenue": float(r.revenue), "units": int(r.units)} for r in cat_rows
        ],
        "revenue_by_room": [
            {"name": r.name, "revenue": float(r.revenue), "units": int(r.units)} for r in room_rows
        ],
        "low_stock_products": [
            {
                "id": p.id,
                "name": p.name,
                "sku": p.sku,
                "price": float(p.price),
                "stock_quantity": p.stock_quantity,
                "room_name": p.room.name if p.room else None,
                "category_name": p.category.name if p.category else None,
            }
            for p in low_stock_items
        ],
    }


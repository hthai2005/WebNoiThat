"""
Base class for all SQLAlchemy models.
Import all models here so Alembic autogenerate can detect them.
"""
from app.db.base_class import Base  # noqa: F401

# Import all models for Alembic detection
from app.models.user import User  # noqa: F401
from app.models.room import Room  # noqa: F401
from app.models.category import Category  # noqa: F401
from app.models.product import Product  # noqa: F401
from app.models.product_image import ProductImage  # noqa: F401
from app.models.order import Order, OrderItem  # noqa: F401
from app.models.consultation import Consultation  # noqa: F401


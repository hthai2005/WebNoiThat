"""
Central API v1 router.
"""
from fastapi import APIRouter

from app.api.v1.endpoints import auth, users, rooms, categories, products, orders, consultations, reports

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(rooms.router)
api_router.include_router(categories.router)
api_router.include_router(products.router)
api_router.include_router(orders.router)
api_router.include_router(consultations.router)
api_router.include_router(reports.router)


# HTTT05 - Hệ Thống Quản Lý Cửa Hàng Nội Thất

> Phong cách thiết kế tối giản Bắc Âu lấy cảm hứng từ **ferm LIVING**

## Stack

| Layer | Technology |
|-------|-----------|
| Backend API | Python 3.14 + FastAPI 0.115 |
| Database | MySQL 8 (via XAMPP) |
| ORM | SQLAlchemy 2.0 + Alembic |
| Auth | JWT (python-jose) + bcrypt (passlib) |
| Images | Pillow 12 (WebP pipeline) |
| Frontend | ReactJS + TailwindCSS (Phase 2) |

## Quick Start

### 1. Cài đặt MySQL database

Khởi động XAMPP, mở phpMyAdmin và tạo database:
```sql
CREATE DATABASE httt05_furniture CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Cài đặt Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
```

### 3. Cấu hình môi trường

```bash
copy .env.example .env
# Chỉnh sửa .env nếu cần (mặc định đã phù hợp với XAMPP)
```

### 4. Chạy Alembic Migration

```bash
cd backend
alembic upgrade head
```

### 5. Seed dữ liệu mẫu

```bash
cd backend
python seed.py
```

### 6. Khởi động Server

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**API Docs:** http://localhost:8000/docs  
**ReDoc:** http://localhost:8000/redoc

## API Endpoints

| Method | Endpoint | Mô tả | Auth |
|--------|----------|-------|------|
| POST | `/api/v1/auth/register` | Đăng ký | Public |
| POST | `/api/v1/auth/login` | Đăng nhập → JWT | Public |
| GET | `/api/v1/auth/me` | Thông tin user hiện tại | User |
| GET | `/api/v1/rooms/` | Danh sách phòng | Public |
| GET | `/api/v1/categories/` | Danh sách danh mục | Public |
| GET | `/api/v1/products/` | Danh sách sản phẩm (filter + phân trang) | Public |
| GET | `/api/v1/products/featured` | Sản phẩm nổi bật | Public |
| GET | `/api/v1/products/{id}` | Chi tiết sản phẩm | Public |
| POST | `/api/v1/products/{id}/images` | Upload ảnh sản phẩm | Admin |
| POST | `/api/v1/orders/` | Tạo đơn hàng | Public/User |
| GET | `/api/v1/orders/my` | Đơn hàng của tôi | User |
| POST | `/api/v1/consultations/` | Yêu cầu tư vấn | Public/User |
| PATCH | `/api/v1/consultations/{id}/reply` | Admin phản hồi tư vấn | Admin |

## Tài khoản Admin mặc định

- **Email:** `admin@fermliving.vn`
- **Password:** `Admin@12345`

## Cấu trúc thư mục Backend

```
backend/
├── main.py               # FastAPI app entry point
├── seed.py               # Seed dữ liệu mẫu
├── requirements.txt
├── .env                  # Biến môi trường (không commit)
├── .env.example          # Template env
├── alembic.ini
├── alembic/
│   ├── env.py
│   └── versions/
├── uploads/              # Ảnh upload (auto-created)
│   ├── products/
│   └── rooms/
├── seed_images/          # Đặt ảnh mẫu vào đây để seed
└── app/
    ├── api/
    │   ├── deps.py       # Auth dependencies
    │   └── v1/
    │       ├── router.py
    │       └── endpoints/
    │           ├── auth.py
    │           ├── users.py
    │           ├── rooms.py
    │           ├── categories.py
    │           ├── products.py
    │           ├── orders.py
    │           └── consultations.py
    ├── core/
    │   ├── config.py     # Pydantic Settings
    │   └── security.py   # JWT + bcrypt
    ├── db/
    │   ├── base.py       # Import all models
    │   ├── base_class.py # DeclarativeBase
    │   └── session.py    # Engine + SessionLocal
    ├── models/           # SQLAlchemy ORM models
    ├── schemas/          # Pydantic request/response schemas
    └── services/
        └── image_service.py  # Pillow WebP pipeline
```


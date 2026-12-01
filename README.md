# HTTT05 — Hệ Thống Quản Lý Cửa Hàng Nội Thất

> Kiến trúc tách biệt **Backend (Python FastAPI + SQLAlchemy 2.0 + MySQL XAMPP)** và **Frontend (ReactJS + Vite + TailwindCSS)** theo phong cách thiết kế tối giản Bắc Âu lấy cảm hứng từ **ferm LIVING**.

---

## 1. Kiến trúc & Công nghệ

| Tầng | Công nghệ |
|---|---|
| **Backend API** | Python 3.14, FastAPI, Uvicorn, Pydantic v2 |
| **Database & ORM** | MySQL (XAMPP), SQLAlchemy 2.0 (`pool_pre_ping=True`, `utf8mb4`), Alembic |
| **Xác thực & Phân quyền** | JWT (`python-jose`) + `passlib[bcrypt]`, phân quyền `admin` / `customer` |
| **Media Pipeline** | Pillow (kiểm tra định dạng & dung lượng, chuẩn hóa EXIF, xuất WebP 1600px + thumbnail 500px, phục vụ qua `/uploads`) |
| **Frontend** | React 19, Vite 6, TailwindCSS v4, React Router v7, Axios, Lucide React |

---

## 2. Tính năng đã hoàn thiện

### Khách hàng (Storefront)
- **Trang chủ Lookbook (`/`)**: Hero Banner, Shop by Room, Featured Pieces (hover đổi ảnh góc thứ 2), Interior Consultation.
- **Cửa hàng & Bộ sưu tập theo Phòng (`/shop`, `/rooms/:slug`)**: Lọc kết hợp theo Phòng, Danh mục, Khoảng giá, Từ khóa, Sắp xếp (Mới nhất / Giá tăng / Giá giảm), hiển thị badge **Hết hàng** khi `stock_quantity == 0`.
- **Chi tiết Sản phẩm (`/products/:slug`)**: Gallery ảnh độ phân giải cao, Lightbox phóng to xem chi tiết, thông số SKU/Chất liệu/Kích thước, chọn số lượng theo tồn kho, gợi ý sản phẩm cùng không gian.
- **Giỏ hàng & Thanh toán giả lập (`/cart`, `/checkout`)**: Lưu bền vững `localStorage`, badge số lượng thời gian thực, tự động trừ tồn kho khi đặt hàng, hỗ trợ **Mock Card**, **Mock Banking (QR)** (có mô phỏng thành công / thất bại) và **COD**.
- **Tư vấn Thiết kế Trực tuyến (`/consultation`)**: Gửi yêu cầu tư vấn (hỗ trợ cả khách vãng lai lẫn đã đăng nhập) và xem lịch sử + phản hồi từ Admin.
- **Tài khoản Khách hàng (`/profile`, `/account`)**: Theo dõi đơn hàng đã đặt (trạng thái xử lý, trạng thái thanh toán) và lịch sử tư vấn.

### Quản trị viên (`/admin/*` — yêu cầu `role === 'admin'`)
- **Tổng quan & Báo cáo (`/admin`)**: Thẻ KPI (Tổng doanh thu hợp lệ, Đơn chờ xử lý, Tư vấn chờ phản hồi, Cảnh báo tồn kho), biểu đồ doanh thu theo ngày (7/14/30 ngày), doanh thu theo Danh mục & Phòng, bảng cảnh báo sản phẩm sắp hết (`<= 5`) kèm nút nhập kho nhanh.
- **Sản phẩm & Hình ảnh (`/admin/products`)**: Tìm kiếm, lọc, Thêm/Sửa/Xóa sản phẩm, kéo-thả upload nhiều ảnh cùng lúc qua Pillow WebP pipeline, đặt ảnh đại diện chính (`is_primary`) và xóa ảnh.
- **Bộ sưu tập Phòng (`/admin/rooms`)**: Thêm/Sửa/Xóa phòng và upload ảnh banner lookbook cho từng phòng.
- **Đơn hàng (`/admin/orders`)**: Lọc theo trạng thái đơn & thanh toán, cập nhật trạng thái đơn (`pending -> confirmed -> shipping -> completed / cancelled`, tự động hoàn lại tồn kho nếu hủy đơn) và trạng thái thanh toán.
- **Tư vấn Trực tuyến (`/admin/consultations`)**: Xem chi tiết yêu cầu của khách, đổi trạng thái và gửi phản hồi trực tiếp cho khách hàng.

---

## 3. Hướng dẫn Cài đặt & Khởi chạy

### Bước 1: Tạo Database MySQL trên XAMPP
1. Khởi động **Apache** và **MySQL** trong XAMPP Control Panel.
2. Mở [http://localhost/phpmyadmin](http://localhost/phpmyadmin), tạo database tên `httt05_furniture` với collation `utf8mb4_unicode_ci`:
   ```sql
   CREATE DATABASE httt05_furniture CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

### Bước 2: Khởi chạy Backend (Terminal 1)
```powershell
cd d:\WebNoiThat\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1 ( source .venv/Scripts/activate)
pip install -r requirements.txt

# Tạo bảng và seed dữ liệu mẫu
alembic revision --autogenerate -m "init"
alembic upgrade head
python seed.py

# Chạy FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000 
```
- Swagger API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Bước 3: Khởi chạy Frontend (Terminal 2)
```powershell
cd d:\WebNoiThat\frontend
npm install
npm run dev
```
- Giao diện Web: [http://localhost:5173](http://localhost:5173)

---

## 4. Tài khoản mẫu (sau khi chạy `seed.py`)

| Vai trò | Email | Mật khẩu | Quyền hạn |
|---|---|---|---|
| **Admin** | `admin@fermliving.vn` | `Admin@12345` | Toàn quyền (Báo cáo, Sản phẩm, Phòng, Đơn hàng, Tư vấn, Users) |
| **Staff** | `staff@mocan.vn` | `Staff@12345` | Xử lý Đơn hàng & Phản hồi Tư vấn khách hàng |

> Bạn có thể đăng nhập tại `/login` để truy cập `/admin` (Admin) hoặc `/admin/orders` (Staff).

"""
Seed script for HTTT05 Furniture Store.
Creates admin user, rooms, categories, and 10 sample products.

Usage (from backend/ directory):
    python seed.py

If seed_images/ folder has images, they are auto-processed and attached.
"""
import os
import sys

# --- Add backend to path ---
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Load .env
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from app.core.config import settings
from app.core.security import get_password_hash
from app.db.session import SessionLocal
from app.db.base import Base
from app.db.session import engine
from app.models.user import User, UserRole
from app.models.room import Room
from app.models.category import Category
from app.models.product import Product
from app.models.product_image import ProductImage

# Import image processing for local files
try:
    from app.services.image_service import process_local_image
    HAS_IMAGE_SERVICE = True
except Exception:
    HAS_IMAGE_SERVICE = False


def get_seed_image_by_slug(seed_dir: str, subdir: str, slug: str):
    """Look for <slug>.(jpg|jpeg|png|webp) inside seed_images/<subdir>/."""
    folder = os.path.join(seed_dir, subdir)
    if not os.path.exists(folder):
        return None
    for ext in (".jpg", ".jpeg", ".png", ".webp"):
        candidate = os.path.join(folder, f"{slug}{ext}")
        if os.path.exists(candidate):
            return candidate
    return None


def get_seed_images_for_product(seed_dir: str, product_index: int, slug: str = ""):
    """
    Looks for images in seed_images/products/<slug>.* first,
    then falls back to round-robin in seed_images/.
    Returns list of image paths.
    """
    if slug:
        matched = get_seed_image_by_slug(seed_dir, "products", slug)
        if matched:
            return [matched]

    if not os.path.exists(seed_dir):
        return []
    
    all_images = sorted([
        f for f in os.listdir(seed_dir)
        if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))
    ])
    
    if not all_images:
        return []
    
    # Round-robin: assign images by index
    idx = product_index % len(all_images)
    return [os.path.join(seed_dir, all_images[idx])]


def seed():
    db = SessionLocal()
    seed_images_dir = os.path.join(os.path.dirname(__file__), "seed_images")
    
    print("=" * 60)
    print("  HTTT05 Furniture Store - Database Seeding")
    print("=" * 60)

    # ---- Admin User ----
    admin = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
    if not admin:
        admin = User(
            full_name=settings.ADMIN_FULLNAME,
            email=settings.ADMIN_EMAIL,
            hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
            role=UserRole.admin,
            phone="0901234567",
            address="123 Nguyễn Huệ, Q.1, TP.HCM",
            is_active=True,
        )
        db.add(admin)
        db.commit()
        print(f"✅ Admin created: {settings.ADMIN_EMAIL} / {settings.ADMIN_PASSWORD}")
    else:
        print(f"⏭  Admin already exists: {settings.ADMIN_EMAIL}")

    # ---- Staff User ----
    staff_email = "staff@mocan.vn"
    staff = db.query(User).filter(User.email == staff_email).first()
    if not staff:
        staff = User(
            full_name="Nhân viên Mộc An",
            email=staff_email,
            hashed_password=get_password_hash("Staff@12345"),
            role=UserRole.staff,
            phone="0909876543",
            address="123 Nguyễn Huệ, Q.1, TP.HCM",
            is_active=True,
        )
        db.add(staff)
        db.commit()
        print(f"✅ Staff created: {staff_email} / Staff@12345")
    else:
        print(f"⏭  Staff already exists: {staff_email}")

    # ---- Rooms ----
    rooms_data = [
        {"name": "Phòng Khách", "slug": "phong-khach", "description": "Không gian tiếp khách và nghỉ ngơi, nơi cả gia đình quây quần", "sort_order": 1},
        {"name": "Phòng Ngủ", "slug": "phong-ngu", "description": "Không gian nghỉ ngơi, thư giãn sau một ngày dài", "sort_order": 2},
        {"name": "Phòng Bếp & Ăn", "slug": "phong-bep", "description": "Không gian nấu nướng và thưởng thức bữa ăn gia đình", "sort_order": 3},
        {"name": "Phòng Làm Việc", "slug": "phong-lam-viec", "description": "Không gian làm việc tại nhà, tập trung và hiệu quả", "sort_order": 4},
        {"name": "Phòng Tắm", "slug": "phong-tam", "description": "Không gian thư giãn và chăm sóc bản thân", "sort_order": 5},
    ]
    
    rooms = {}
    for r_data in rooms_data:
        r = db.query(Room).filter(Room.slug == r_data["slug"]).first()
        if not r:
            r = Room(**r_data)
            db.add(r)
            db.commit()
            db.refresh(r)
            print(f"✅ Room: {r.name}")
        else:
            print(f"⏭  Room exists: {r.name}")

        if HAS_IMAGE_SERVICE and not r.banner_image:
            banner_path = get_seed_image_by_slug(seed_images_dir, "rooms", r.slug)
            if banner_path:
                try:
                    img_data = process_local_image(
                        banner_path,
                        subfolder="rooms",
                        alt_text=r.name,
                    )
                    r.banner_image = img_data["webp_url"]
                    db.commit()
                    db.refresh(r)
                    print(f"   📷 Room banner attached: {os.path.basename(banner_path)}")
                except Exception as e:
                    print(f"   ⚠️  Could not process room banner {banner_path}: {e}")

        rooms[r_data["slug"]] = r

    # ---- Categories ----
    categories_data = [
        {"name": "Ghế & Sofa", "slug": "ghe-sofa", "description": "Ghế ngồi, sofa đơn, sofa đôi phong cách Bắc Âu", "sort_order": 1},
        {"name": "Bàn", "slug": "ban", "description": "Bàn ăn, bàn làm việc, bàn cà phê tối giản", "sort_order": 2},
        {"name": "Tủ & Kệ", "slug": "tu-ke", "description": "Tủ quần áo, kệ sách, tủ trang trí đa năng", "sort_order": 3},
        {"name": "Giường & Nệm", "slug": "giuong-nem", "description": "Khung giường gỗ tự nhiên, nệm cao cấp", "sort_order": 4},
        {"name": "Đèn & Ánh Sáng", "slug": "den-anh-sang", "description": "Đèn sàn, đèn bàn, đèn treo Scandinavian", "sort_order": 5},
        {"name": "Trang Trí & Phụ Kiện", "slug": "trang-tri", "description": "Gối trang trí, thảm, tranh và vật trang trí nội thất", "sort_order": 6},
    ]
    
    cats = {}
    for c_data in categories_data:
        c = db.query(Category).filter(Category.slug == c_data["slug"]).first()
        if not c:
            c = Category(**c_data)
            db.add(c)
            db.commit()
            db.refresh(c)
            print(f"✅ Category: {c.name}")
        else:
            print(f"⏭  Category exists: {c.name}")
        cats[c_data["slug"]] = c

    # ---- Products (10 ferm LIVING-inspired products) ----
    products_data = [
        {
            "name": "Sofa Linen 3 Chỗ Bắc Âu",
            "slug": "sofa-linen-3-cho-bac-au",
            "sku": "FL-SF-001",
            "description": "Sofa 3 chỗ bọc vải linen tự nhiên, chân gỗ sồi (oak) nguyên khối. Đệm mút cao cấp D40, êm ái và bền bỉ. Phong cách tối giản Bắc Âu, phù hợp không gian phòng khách hiện đại.",
            "material": "Khung gỗ sồi, bọc linen 100%, đệm mút D40",
            "dimensions": "W220 x D85 x H75 cm",
            "price": 18500000,
            "stock_quantity": 8,
            "is_featured": True,
            "room_slug": "phong-khach",
            "category_slug": "ghe-sofa",
        },
        {
            "name": "Ghế Đọc Sách Bắp Cải",
            "slug": "ghe-doc-sach-bap-cai",
            "sku": "FL-GH-002",
            "description": "Ghế bành đọc sách thiết kế hữu cơ, bọc da lộn tông nâu đất. Chân kim loại mạ đen. Góc ngồi thoải mái 110°, lưng cao đỡ cột sống.",
            "material": "Da lộn (suede), khung thép mạ đen, đệm mút D35",
            "dimensions": "W75 x D80 x H85 cm",
            "price": 7200000,
            "stock_quantity": 15,
            "is_featured": True,
            "room_slug": "phong-khach",
            "category_slug": "ghe-sofa",
        },
        {
            "name": "Bàn Cà Phê Walnut Oval",
            "slug": "ban-ca-phe-walnut-oval",
            "sku": "FL-BN-003",
            "description": "Bàn cà phê mặt gỗ walnut nguyên tấm, hình oval bo tròn. Chân gỗ sồi hình chữ X. Lớp phủ dầu tự nhiên bảo vệ vân gỗ.",
            "material": "Mặt bàn walnut nguyên tấm, chân gỗ sồi (oak)",
            "dimensions": "W120 x D65 x H42 cm",
            "price": 9800000,
            "stock_quantity": 6,
            "is_featured": True,
            "room_slug": "phong-khach",
            "category_slug": "ban",
        },
        {
            "name": "Giường Platform Gỗ Sồi Thấp",
            "slug": "giuong-platform-go-soi-thap",
            "sku": "FL-GB-004",
            "description": "Giường platform thấp sàn theo phong cách Nhật-Bắc Âu kết hợp. Khung gỗ sồi (oak) chắc chắn, bo cạnh tỉ mỉ. Đầu giường bọc linen màu oatmeal.",
            "material": "Khung gỗ sồi nguyên khối, đầu giường bọc linen",
            "dimensions": "W160 x D205 x H35 cm (Queen size)",
            "price": 14200000,
            "stock_quantity": 5,
            "is_featured": True,
            "room_slug": "phong-ngu",
            "category_slug": "giuong-nem",
        },
        {
            "name": "Tủ Quần Áo 3 Cánh Ash",
            "slug": "tu-quan-ao-3-canh-ash",
            "sku": "FL-TU-005",
            "description": "Tủ quần áo 3 cánh gỗ ash (tần bì) màu tự nhiên nhạt. Nội thất bên trong: 2 ngăn treo, 4 ngăn kéo, giá giày. Tay nắm đồng mờ.",
            "material": "Gỗ ash (tần bì) veneer, tay nắm đồng mờ",
            "dimensions": "W180 x D60 x H210 cm",
            "price": 22000000,
            "stock_quantity": 4,
            "is_featured": False,
            "room_slug": "phong-ngu",
            "category_slug": "tu-ke",
        },
        {
            "name": "Bàn Làm Việc Gỗ Thông",
            "slug": "ban-lam-viec-go-thong",
            "sku": "FL-BN-006",
            "description": "Bàn làm việc tối giản gỗ thông (pine) quét màu trắng sữa. Mặt bàn rộng 120cm, có ngăn kéo nhỏ bên phải. Chân gỗ hình côn đặc trưng Scandinavian.",
            "material": "Gỗ thông (pine) quét màu trắng sữa, chân gỗ sồi",
            "dimensions": "W120 x D60 x H75 cm",
            "price": 5600000,
            "stock_quantity": 12,
            "is_featured": True,
            "room_slug": "phong-lam-viec",
            "category_slug": "ban",
        },
        {
            "name": "Ghế Văn Phòng Lưới Ergonomic",
            "slug": "ghe-van-phong-luoi-ergonomic",
            "sku": "FL-GH-007",
            "description": "Ghế văn phòng lưới thoáng khí, thiết kế ergonomic hỗ trợ cột sống thắt lưng. Tựa đầu có thể điều chỉnh, tay ghế 4D, nâng hạ khí nén.",
            "material": "Lưới mesh, khung nhôm, đệm foam memory",
            "dimensions": "W65 x D65 x H105-115 cm",
            "price": 4800000,
            "stock_quantity": 20,
            "is_featured": False,
            "room_slug": "phong-lam-viec",
            "category_slug": "ghe-sofa",
        },
        {
            "name": "Kệ Sách Modular Gỗ Thép",
            "slug": "ke-sach-modular-go-thep",
            "sku": "FL-KE-008",
            "description": "Kệ sách modular (5 tầng) kết hợp gỗ ván MDF phủ veneer walnut và khung thép đen. Có thể tháo lắp, mở rộng thêm module. Phù hợp phòng làm việc hoặc phòng khách.",
            "material": "MDF veneer walnut, khung thép sơn tĩnh điện đen",
            "dimensions": "W90 x D30 x H180 cm (5 tầng)",
            "price": 6300000,
            "stock_quantity": 10,
            "is_featured": False,
            "room_slug": "phong-lam-viec",
            "category_slug": "tu-ke",
        },
        {
            "name": "Đèn Sàn Arc Marble",
            "slug": "den-san-arc-marble",
            "sku": "FL-DL-009",
            "description": "Đèn sàn arc (cong) phong cách Mid-century Modern. Chân đế đá marble trắng Carrara nặng, cần đèn thép mạ vàng mờ, chụp đèn vải linen trắng ngà.",
            "material": "Chân đế marble, cần đèn thép mạ vàng mờ, chụp linen",
            "dimensions": "H170 cm, bán kính arc 80 cm",
            "price": 3200000,
            "stock_quantity": 18,
            "is_featured": True,
            "room_slug": "phong-khach",
            "category_slug": "den-anh-sang",
        },
        {
            "name": "Bàn Ăn Tròn Gỗ Sồi 4-6 Chỗ",
            "slug": "ban-an-tron-go-soi-4-6-cho",
            "sku": "FL-BN-010",
            "description": "Bàn ăn hình tròn đường kính 120cm, mặt bàn gỗ sồi (oak) ghép thanh, chân gỗ sồi 4 chân hình côn. Phủ dầu gốc nước không mùi, an toàn cho gia đình. Phù hợp 4-6 người.",
            "material": "Mặt bàn gỗ sồi ghép thanh, chân gỗ sồi nguyên khối",
            "dimensions": "Ø120 x H74 cm",
            "price": 11500000,
            "stock_quantity": 7,
            "is_featured": True,
            "room_slug": "phong-bep",
            "category_slug": "ban",
        },
    ]

    for idx, p_data in enumerate(products_data):
        existing = db.query(Product).filter(Product.slug == p_data["slug"]).first()
        if existing:
            product = existing
            print(f"⏭  Product exists: {p_data['name']}")
        else:
            room = rooms.get(p_data.pop("room_slug"))
            cat = cats.get(p_data.pop("category_slug"))

            product = Product(
                **p_data,
                room_id=room.id if room else None,
                category_id=cat.id if cat else None,
            )
            db.add(product)
            db.commit()
            db.refresh(product)
            print(f"✅ Product: {product.name} (SKU: {product.sku})")

        # --- Process seed images if available and product has no images yet ---
        has_images = db.query(ProductImage).filter(ProductImage.product_id == product.id).first() is not None
        if HAS_IMAGE_SERVICE and not has_images:
            image_paths = get_seed_images_for_product(seed_images_dir, idx, product.slug)
            for img_idx, img_path in enumerate(image_paths):
                try:
                    img_data = process_local_image(
                        img_path,
                        subfolder="products",
                        alt_text=product.name,
                    )
                    pimg = ProductImage(
                        product_id=product.id,
                        original_url=img_data["original_url"],
                        webp_url=img_data["webp_url"],
                        thumbnail_url=img_data["thumbnail_url"],
                        alt_text=img_data["alt_text"],
                        is_primary=(img_idx == 0),
                        sort_order=img_idx,
                    )
                    db.add(pimg)
                    db.commit()
                    print(f"   📷 Image attached: {os.path.basename(img_path)}")
                except Exception as e:
                    print(f"   ⚠️  Could not process image {img_path}: {e}")

    print("\n" + "=" * 60)
    print("✅ Seed hoàn tất!")
    print(f"   Admin: {settings.ADMIN_EMAIL} / {settings.ADMIN_PASSWORD}")
    print("   Rooms:    5 phòng")
    print("   Categories: 6 danh mục")
    print("   Products:  10 sản phẩm mẫu")
    print("=" * 60)
    db.close()


if __name__ == "__main__":
    seed()


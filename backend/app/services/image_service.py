"""
Image processing service using Pillow.

Features:
- Validates format (JPG, PNG, WebP) and file size
- Auto-corrects EXIF orientation
- Outputs high-quality WebP (max 1600px wide)
- Outputs thumbnail WebP (max 500px wide)
- Saves to uploads/{subfolder}/ directory
- Returns URL paths for database storage
"""
import os
import uuid
import io
from typing import Optional

from fastapi import UploadFile, HTTPException
from PIL import Image, ExifTags

from app.core.config import settings

ALLOWED_CONTENT_TYPES = {
    "image/jpeg", "image/jpg", "image/png", "image/webp"
}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def _fix_exif_orientation(image: Image.Image) -> Image.Image:
    """Auto-rotate image based on EXIF orientation tag."""
    try:
        exif_data = image._getexif()
        if exif_data is None:
            return image
        orientation_key = next(
            (k for k, v in ExifTags.TAGS.items() if v == "Orientation"), None
        )
        if orientation_key is None or orientation_key not in exif_data:
            return image
        orientation = exif_data[orientation_key]
        rotations = {
            3: 180,
            6: 270,
            8: 90,
        }
        flips = {
            2: Image.Transpose.FLIP_LEFT_RIGHT,
            4: Image.Transpose.FLIP_TOP_BOTTOM,
            5: Image.Transpose.TRANSPOSE,
            7: Image.Transpose.TRANSVERSE,
        }
        if orientation in rotations:
            image = image.rotate(rotations[orientation], expand=True)
        elif orientation in flips:
            image = image.transpose(flips[orientation])
    except (AttributeError, Exception):
        pass  # Non-JPEG or missing EXIF - skip silently
    return image


def _resize_maintain_ratio(image: Image.Image, max_width: int) -> Image.Image:
    """Resize image to max_width, maintaining aspect ratio."""
    if image.width <= max_width:
        return image
    ratio = max_width / image.width
    new_height = int(image.height * ratio)
    return image.resize((max_width, new_height), Image.LANCZOS)


def _save_as_webp(image: Image.Image, path: str, quality: int) -> None:
    """Convert to RGB (remove alpha if any) and save as WebP."""
    if image.mode in ("RGBA", "LA", "P"):
        # Create white background for transparency
        background = Image.new("RGB", image.size, (255, 255, 255))
        if image.mode == "P":
            image = image.convert("RGBA")
        background.paste(image, mask=image.split()[-1] if "A" in image.mode else None)
        image = background
    elif image.mode != "RGB":
        image = image.convert("RGB")
    image.save(path, "WEBP", quality=quality, method=6)


async def process_and_save_image(
    file: UploadFile,
    subfolder: str = "products",
    alt_text: Optional[str] = None,
) -> dict:
    """
    Process uploaded image file, save to disk, return URL dict.

    Returns:
        {
            "original_url": "/uploads/products/xxx_original.webp",
            "webp_url": "/uploads/products/xxx.webp",
            "thumbnail_url": "/uploads/products/xxx_thumb.webp",
            "alt_text": "...",
        }
    """
    # --- Validate content type ---
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=422,
            detail=f"Unsupported image type: {file.content_type}. Allowed: JPG, PNG, WebP",
        )

    # --- Read and validate file size ---
    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum size: {settings.MAX_UPLOAD_SIZE_MB}MB",
        )

    # --- Open image with Pillow ---
    try:
        image = Image.open(io.BytesIO(content))
        image.load()  # Force load to catch corrupt files
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Invalid or corrupt image file: {exc}")

    # --- Fix EXIF orientation ---
    image = _fix_exif_orientation(image)

    # --- Prepare output directory ---
    upload_subfolder = os.path.join(settings.UPLOAD_DIR, subfolder)
    os.makedirs(upload_subfolder, exist_ok=True)

    unique_id = uuid.uuid4().hex

    # Filenames
    webp_filename = f"{unique_id}.webp"
    thumb_filename = f"{unique_id}_thumb.webp"
    original_filename = f"{unique_id}_original.webp"

    webp_path = os.path.join(upload_subfolder, webp_filename)
    thumb_path = os.path.join(upload_subfolder, thumb_filename)
    original_path = os.path.join(upload_subfolder, original_filename)

    # --- Save original (as WebP for consistency) ---
    _save_as_webp(image, original_path, quality=settings.IMAGE_WEBP_QUALITY)

    # --- Save full-size WebP (max 1600px wide) ---
    full_image = _resize_maintain_ratio(image.copy(), settings.IMAGE_MAX_WIDTH)
    _save_as_webp(full_image, webp_path, quality=settings.IMAGE_WEBP_QUALITY)

    # --- Save thumbnail WebP (max 500px wide) ---
    thumb_image = _resize_maintain_ratio(image.copy(), settings.IMAGE_THUMBNAIL_WIDTH)
    _save_as_webp(thumb_image, thumb_path, quality=settings.IMAGE_WEBP_QUALITY)

    # --- Build URL paths (served by StaticFiles at /uploads) ---
    base_url = f"/uploads/{subfolder}"
    return {
        "original_url": f"{base_url}/{original_filename}",
        "webp_url": f"{base_url}/{webp_filename}",
        "thumbnail_url": f"{base_url}/{thumb_filename}",
        "alt_text": alt_text or "",
    }


def process_local_image(
    local_path: str,
    subfolder: str = "products",
    alt_text: Optional[str] = None,
) -> dict:
    """
    Synchronous version for use in seed scripts.
    Processes a local file path and saves processed images.
    """
    if not os.path.exists(local_path):
        raise FileNotFoundError(f"Image not found: {local_path}")

    ext = os.path.splitext(local_path)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Unsupported extension: {ext}")

    # Check size
    file_size = os.path.getsize(local_path)
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if file_size > max_bytes:
        raise ValueError(f"File too large: {local_path}")

    with Image.open(local_path) as image:
        image.load()
        image = _fix_exif_orientation(image)

        upload_subfolder = os.path.join(settings.UPLOAD_DIR, subfolder)
        os.makedirs(upload_subfolder, exist_ok=True)

        unique_id = uuid.uuid4().hex
        webp_filename = f"{unique_id}.webp"
        thumb_filename = f"{unique_id}_thumb.webp"
        original_filename = f"{unique_id}_original.webp"

        webp_path = os.path.join(upload_subfolder, webp_filename)
        thumb_path = os.path.join(upload_subfolder, thumb_filename)
        original_path = os.path.join(upload_subfolder, original_filename)

        _save_as_webp(image, original_path, quality=settings.IMAGE_WEBP_QUALITY)
        _save_as_webp(_resize_maintain_ratio(image.copy(), settings.IMAGE_MAX_WIDTH), webp_path, quality=settings.IMAGE_WEBP_QUALITY)
        _save_as_webp(_resize_maintain_ratio(image.copy(), settings.IMAGE_THUMBNAIL_WIDTH), thumb_path, quality=settings.IMAGE_WEBP_QUALITY)

    base_url = f"/uploads/{subfolder}"
    return {
        "original_url": f"{base_url}/{original_filename}",
        "webp_url": f"{base_url}/{webp_filename}",
        "thumbnail_url": f"{base_url}/{thumb_filename}",
        "alt_text": alt_text or "",
    }


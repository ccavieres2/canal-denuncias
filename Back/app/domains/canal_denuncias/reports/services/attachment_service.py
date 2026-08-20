import io
import os
import uuid

from PIL import Image

from app.config import settings

ALLOWED_EXTENSIONS = {
    ".pdf", ".doc", ".docx", ".xls", ".xlsx",
    ".png", ".jpg", ".jpeg", ".webp",
    ".mp3", ".wav", ".m4a",
    ".mp4", ".mov", ".avi",
}

ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "image/png", "image/jpeg", "image/webp",
    "audio/mpeg", "audio/wav", "audio/mp4",
    "video/mp4", "video/quicktime", "video/x-msvideo",
}

IMAGE_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}


def is_allowed_file(filename: str, content_type: str) -> bool:
    ext = os.path.splitext(filename)[1].lower()
    return ext in ALLOWED_EXTENSIONS and content_type in ALLOWED_CONTENT_TYPES


def max_upload_size_bytes() -> int:
    return settings.max_upload_size_mb * 1024 * 1024


def strip_exif_if_image(content: bytes, content_type: str) -> bytes:
    """Removes EXIF metadata (geolocation, camera model, etc.) from images to protect anonymity."""
    if content_type not in IMAGE_CONTENT_TYPES:
        return content

    try:
        image = Image.open(io.BytesIO(content))
        data = list(image.getdata())
        clean_image = Image.new(image.mode, image.size)
        clean_image.putdata(data)

        buffer = io.BytesIO()
        clean_image.save(buffer, format=image.format)
        return buffer.getvalue()
    except Exception:
        return content


def save_file(content: bytes, original_filename: str) -> tuple[str, str]:
    """Stores a file under a random name in the protected storage dir (not web-served directly).

    Returns (stored_filename, storage_path).
    """
    os.makedirs(settings.storage_dir, exist_ok=True)
    ext = os.path.splitext(original_filename)[1].lower()
    stored_filename = f"{uuid.uuid4().hex}{ext}"
    storage_path = os.path.join(settings.storage_dir, stored_filename)

    with open(storage_path, "wb") as f:
        f.write(content)

    return stored_filename, storage_path


def read_file(stored_filename: str) -> bytes:
    path = os.path.join(settings.storage_dir, stored_filename)
    with open(path, "rb") as f:
        return f.read()

"""
Image processing service for artisan product cataloging.
Provides secure image upload validation, path traversal prevention,
and classical, conservative image enhancement using Pillow.

NOTE: This is classical image processing (orientation correction, proportional
rescaling, conservative contrast/sharpness adjustment) — NOT generative AI.
"""

import os
import uuid
from pathlib import Path
from typing import Dict, Any, List, Tuple, Optional
from fastapi import UploadFile, HTTPException, status
from PIL import Image, ImageOps, ImageEnhance, UnidentifiedImageError

# Configure dedicated uploads root
BASE_DIR = Path(__file__).resolve().parent.parent.parent
UPLOADS_DIR = BASE_DIR / "uploads" / "products"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_DIMENSION_PX = 4096
CATALOG_MAX_EDGE_PX = 1600


class ImageProcessingService:
    def __init__(self, upload_dir: Path = UPLOADS_DIR):
        self.upload_dir = upload_dir
        self.upload_dir.mkdir(parents=True, exist_ok=True)

    def _sanitize_extension(self, original_filename: str) -> str:
        ext = os.path.splitext(original_filename or "")[1].lower()
        if ext == ".jpeg":
            ext = ".jpg"
        if ext not in ALLOWED_EXTENSIONS:
            ext = ".jpg"
        return ext

    def _resolve_safe_path(self, relative_or_filename: str) -> Path:
        """
        Safely resolve a target file path and verify it stays strictly inside the upload directory
        to prevent directory traversal attacks (e.g. ../../etc/passwd).
        """
        raw = relative_or_filename.strip()

        # Strict check for directory traversal sequence
        if ".." in raw or "/../" in raw or "\\..\\" in raw:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security validation error: Path traversal sequence ('..') is strictly forbidden."
            )

        cleaned = raw.replace("\\", "/")
        target_name = os.path.basename(cleaned)

        # Enforce allowed extensions on the target file
        ext = os.path.splitext(target_name)[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Security validation error: Invalid file type '{ext}'. Allowed extensions are: {', '.join(sorted(ALLOWED_EXTENSIONS))}."
            )

        candidate = (self.upload_dir / target_name).resolve()
        upload_root = self.upload_dir.resolve()

        if not str(candidate).startswith(str(upload_root)):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security validation error: Target path escapes upload root."
            )
        return candidate

    async def save_and_validate_upload(self, file: UploadFile) -> Dict[str, Any]:
        """
        Reads, validates, and stores an uploaded product image.
        Checks file size, MIME type, PIL integrity, and dimensions.
        """
        # 1. Content-Type Header check
        content_type = file.content_type or ""
        if content_type.lower() not in ALLOWED_MIME_TYPES:
            raise HTTPException(
                status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                detail=(
                    f"Unsupported media type '{content_type}'. "
                    f"Supported image formats are: JPEG, PNG, and WebP."
                ),
            )

        # 2. Read bytes into memory with size bounding
        contents = await file.read()
        file_size = len(contents)

        if file_size == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is empty (0 bytes).",
            )
        if file_size > MAX_FILE_SIZE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_CONTENT_TOO_LARGE,
                detail=f"Image size exceeds the 5 MB limit (received {file_size / (1024 * 1024):.2f} MB).",
            )

        # 3. Generate secure random filename
        ext = self._sanitize_extension(file.filename or "")
        safe_filename = f"{uuid.uuid4().hex}{ext}"
        destination = self.upload_dir / safe_filename

        # Write to disk temporarily for Pillow verification
        try:
            with open(destination, "wb") as f:
                f.write(contents)

            # 4. Deep image format & integrity validation via Pillow
            with Image.open(destination) as img:
                # verify() checks stream integrity and catches corrupted files
                img.verify()

            # Re-open after verify() to inspect properties and dimensions
            with Image.open(destination) as img:
                format_name = (img.format or "").upper()
                if format_name not in {"JPEG", "PNG", "WEBP"}:
                    raise HTTPException(
                        status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
                        detail=f"Disguised file content. Expected JPEG/PNG/WebP, detected '{format_name}'.",
                    )
                width, height = img.size
                if width > MAX_DIMENSION_PX or height > MAX_DIMENSION_PX:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=(
                            f"Image dimensions ({width}x{height}) exceed maximum allowed "
                            f"{MAX_DIMENSION_PX}x{MAX_DIMENSION_PX} pixels."
                        ),
                    )

        except (UnidentifiedImageError, OSError, SyntaxError) as err:
            # Clean up invalid file
            if destination.exists():
                try:
                    destination.unlink()
                except Exception:
                    pass
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid or corrupted image file: {str(err)}",
            )
        except HTTPException:
            if destination.exists():
                try:
                    destination.unlink()
                except Exception:
                    pass
            raise
        except Exception as ex:
            if destination.exists():
                try:
                    destination.unlink()
                except Exception:
                    pass
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to process and store image: {str(ex)}",
            )

        relative_path = f"uploads/products/{safe_filename}"
        return {
            "filename": safe_filename,
            "relative_path": relative_path,
            "url": f"/uploads/products/{safe_filename}",
            "content_type": content_type,
            "file_size_bytes": file_size,
            "width": width,
            "height": height,
        }

    def enhance_image(self, image_path: str) -> Dict[str, Any]:
        """
        Applies conservative classical image enhancements:
        - Corrects orientation from EXIF metadata.
        - Proportionally downsamples if image edge exceeds 1600px.
        - Conservative sharpness (+20%), contrast (+8%), brightness (+4%).
        - Saves enhanced version as a separate file without modifying the original.
        """
        source_file = self._resolve_safe_path(image_path)
        if not source_file.exists() or not source_file.is_file():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Referenced image file '{source_file.name}' does not exist on server.",
            )

        operations_performed: List[str] = []

        enhanced_destination: Optional[Path] = None
        try:
            with Image.open(source_file) as original_img:
                orig_width, orig_height = original_img.size
                # Work on a copy
                img = original_img.copy()

            # 1. Orientation normalization from EXIF metadata
            transposed = ImageOps.exif_transpose(img)
            if transposed is not None:
                img = transposed
                operations_performed.append("exif_orientation_correction")

            # Convert RGBA/P to RGB if saving to JPEG
            if img.mode in ("RGBA", "LA", "P"):
                # Create white background for transparent crafts
                background = Image.new("RGB", img.size, (255, 255, 255))
                if img.mode == "P":
                    img = img.convert("RGBA")
                background.paste(img, mask=img.split()[-1] if "A" in img.mode else None)
                img = background
                operations_performed.append("alpha_composite_to_rgb")
            elif img.mode != "RGB":
                img = img.convert("RGB")
                operations_performed.append("color_mode_normalized_to_rgb")

            # 2. Proportional downsampling if large
            current_w, current_h = img.size
            if max(current_w, current_h) > CATALOG_MAX_EDGE_PX:
                if current_w >= current_h:
                    new_w = CATALOG_MAX_EDGE_PX
                    new_h = int(current_h * (CATALOG_MAX_EDGE_PX / current_w))
                else:
                    new_h = CATALOG_MAX_EDGE_PX
                    new_w = int(current_w * (CATALOG_MAX_EDGE_PX / current_h))
                img = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
                operations_performed.append(f"proportional_resize_to_{new_w}x{new_h}")

            # 3. Conservative, non-destructive enhancements
            # Sharpness
            enhancer = ImageEnhance.Sharpness(img)
            img = enhancer.enhance(1.20)
            operations_performed.append("subtle_sharpness_boost_1.20x")

            # Contrast
            enhancer = ImageEnhance.Contrast(img)
            img = enhancer.enhance(1.08)
            operations_performed.append("conservative_contrast_boost_1.08x")

            # Brightness
            enhancer = ImageEnhance.Brightness(img)
            img = enhancer.enhance(1.04)
            operations_performed.append("conservative_brightness_boost_1.04x")

            # 4. Save enhanced version as a separate file
            stem = source_file.stem
            # Strip existing _enhanced suffix if re-enhancing
            if stem.endswith("_enhanced"):
                stem = stem[:-9]
            enhanced_filename = f"{stem}_enhanced.jpg"
            enhanced_destination = self.upload_dir / enhanced_filename

            img.save(enhanced_destination, format="JPEG", quality=88, optimize=True)

            enhanced_width, enhanced_height = img.size

        except (UnidentifiedImageError, OSError, SyntaxError) as img_err:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid or corrupted image file: {str(img_err)}",
            )
        except HTTPException:
            if enhanced_destination and enhanced_destination.exists():
                try:
                    enhanced_destination.unlink()
                except Exception:
                    pass
            raise
        except Exception as ex:
            if enhanced_destination and enhanced_destination.exists():
                try:
                    enhanced_destination.unlink()
                except Exception:
                    pass
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Image enhancement failed: {str(ex)}",
            )

        return {
            "original_path": f"uploads/products/{source_file.name}",
            "enhanced_path": f"uploads/products/{enhanced_filename}",
            "original_url": f"/uploads/products/{source_file.name}",
            "enhanced_url": f"/uploads/products/{enhanced_filename}",
            "operations_performed": operations_performed,
            "original_dimensions": {"width": orig_width, "height": orig_height},
            "enhanced_dimensions": {"width": enhanced_width, "height": enhanced_height},
            "message": "Image processed using Pillow enhancement pipeline. Classical image processing (not generative AI).",
        }


image_processing_service = ImageProcessingService()

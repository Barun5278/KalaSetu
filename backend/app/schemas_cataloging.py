"""
Pydantic v2 schemas for Phase 6 Smart Cataloging APIs:
- Product image upload and Pillow image enhancement
- Smart catalog draft generation (title, description, tags)
- Multilingual translation assistance
- Transparent cost-plus price suggestions
"""

from decimal import Decimal
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict


# ============================================================================
# Image Upload & Processing Schemas
# ============================================================================

class ImageUploadResponse(BaseModel):
    filename: str = Field(..., description="Sanitized unique file identifier")
    relative_path: str = Field(..., description="Relative filesystem path from backend root")
    url: str = Field(..., description="Publicly accessible HTTP URL for the uploaded media")
    content_type: str = Field(..., description="Validated MIME type e.g. image/jpeg")
    file_size_bytes: int = Field(..., description="Actual size in bytes on disk")
    width: int = Field(..., description="Image width in pixels")
    height: int = Field(..., description="Image height in pixels")


class ImageEnhanceRequest(BaseModel):
    image_path: str = Field(..., min_length=3, description="Relative path or filename of an existing valid upload")


class ImageEnhanceResponse(BaseModel):
    original_path: str
    enhanced_path: str
    original_url: str
    enhanced_url: str
    operations_performed: List[str]
    original_dimensions: Dict[str, int]
    enhanced_dimensions: Dict[str, int]
    message: str = "Image processed using Pillow enhancement pipeline. Classical image processing (not generative AI)."


# ============================================================================
# Smart Catalog Text Generation Schemas
# ============================================================================

class DescriptionGenerateRequest(BaseModel):
    name: Optional[str] = Field(None, max_length=200, description="Draft or working title")
    category: Optional[str] = Field(None, max_length=100, description="Craft category if known")
    material: Optional[str] = Field(None, max_length=150, description="Primary raw materials provided by artisan")
    dimensions: Optional[str] = Field(None, max_length=100, description="Size or physical dimensions")
    location: Optional[str] = Field(None, max_length=150, description="Geographic origin / artisan cluster")
    artisan_notes: Optional[str] = Field(None, max_length=1000, description="Raw spoken or typed artisan notes")
    language: str = Field("English", min_length=2, max_length=50, description="Requested output language")
    image_path: Optional[str] = Field(None, max_length=255, description="Associated uploaded image reference")


class DescriptionGenerateResponse(BaseModel):
    suggested_title: str
    suggested_description: str
    suggested_tags: List[str]
    suggested_category: Optional[str] = None
    language: str
    is_ai_generated: bool
    provider_status: str = Field(..., description="'configured' if external LLM generated, or 'deterministic_fallback'")
    model_used: str
    disclaimer: str = (
        "Draft suggestions based strictly on artisan-entered inputs. "
        "Review and edit before publishing to official catalog."
    )


# ============================================================================
# Multilingual Translation Schemas (Offline NMT — Zero API Key)
# ============================================================================

class TranslationRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=4000, description="Text to translate")
    source_language: str = Field("auto", min_length=2, max_length=30, description="Source language code or 'auto' for automatic detection")
    target_language: str = Field(..., min_length=2, max_length=30, description="Target language code (e.g. 'hi', 'bn', 'ta', 'te', 'gu', 'or', 'as', 'kn', 'ur', 'en')")
    preserve_terms: Optional[List[str]] = Field(None, description="Optional product names or terminology to keep untranslated")


class TranslationResponse(BaseModel):
    original_text: Optional[str] = None
    translated_text: Optional[str] = None
    source_language: str
    detected_source_language: Optional[str] = None
    target_language: str
    provider_status: str = Field(..., description="'offline_nmt_ready', 'configured', 'unsupported_language', or 'model_unavailable'")
    engine: Optional[str] = None
    cached: bool = False
    latency_ms: Optional[float] = None
    message: str


class BatchTranslationItem(BaseModel):
    key: str = Field(..., min_length=1, max_length=120)
    text: str = Field(..., min_length=1, max_length=2000)


class BatchTranslationRequest(BaseModel):
    items: List[BatchTranslationItem] = Field(..., min_length=1, max_length=60)
    source_language: str = Field("auto", min_length=2, max_length=30)
    target_language: str = Field(..., min_length=2, max_length=30)


class BatchTranslationResponse(BaseModel):
    target_language: str
    translations: Dict[str, str]
    provider_status: str
    cached_hits: int
    message: str


# ============================================================================
# Transparent Price Suggestion Schemas
# ============================================================================

class PriceSuggestionRequest(BaseModel):
    material_cost: Decimal = Field(..., ge=0, description="Direct raw material cost in INR")
    labour_cost: Decimal = Field(..., ge=0, description="Artisan craft labour cost in INR")
    packaging_cost: Decimal = Field(Decimal("0.0"), ge=0, description="Packaging and transit preparation cost in INR")
    margin_percentage: Decimal = Field(Decimal("35.0"), ge=0, le=500, description="Fair return artisan surplus percentage")


class PriceSuggestionResponse(BaseModel):
    material_cost: float
    labour_cost: float
    packaging_cost: float
    base_cost: float
    margin_percentage: float
    margin_amount: float
    suggested_price: float
    calculation_explanation: str
    disclaimer: str = (
        "Transparent cost-based suggested price computed from artisan-provided inputs. "
        "This is an economic cost-plus reference, not a machine-learned market clearing price."
    )

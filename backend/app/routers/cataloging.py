"""
FastAPI router for Phase 6 Smart Cataloging endpoints:
- Product image upload and Pillow image enhancement
- Smart catalog draft generation (title, description, tags)
- Multilingual translation assistance
- Transparent cost-plus price suggestions
"""

from fastapi import APIRouter, File, UploadFile, HTTPException, status
from backend.app.schemas_cataloging import (
    ImageUploadResponse,
    ImageEnhanceRequest,
    ImageEnhanceResponse,
    DescriptionGenerateRequest,
    DescriptionGenerateResponse,
    TranslationRequest,
    TranslationResponse,
    PriceSuggestionRequest,
    PriceSuggestionResponse,
)
from backend.app.services.image_processor import image_processing_service
from backend.app.services.pricing_service import pricing_service
from backend.app.services.ai_provider import (
    ai_provider_service,
    SUPPORTED_LANGUAGES,
)

router = APIRouter(
    prefix="/api/cataloging",
    tags=["Smart Cataloging"],
)


@router.post(
    "/upload-image",
    response_model=ImageUploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a product craft photo",
    description=(
        "Securely upload a product photograph. Validates MIME type, file size (max 5 MB), "
        "and Pillow integrity before storing with a safe UUID-generated filename."
    ),
)
async def upload_image(file: UploadFile = File(...)):
    result = await image_processing_service.save_and_validate_upload(file)
    return ImageUploadResponse(**result)


@router.post(
    "/enhance-image",
    response_model=ImageEnhanceResponse,
    summary="Enhance an uploaded product photograph",
    description=(
        "Applies conservative classical image processing using Pillow: EXIF orientation correction, "
        "proportional aspect-preserving downscaling (max 1600px), and conservative sharpness/contrast boosts. "
        "Preserves the original image unmodified and produces a separate enhanced file."
    ),
)
def enhance_image(payload: ImageEnhanceRequest):
    result = image_processing_service.enhance_image(payload.image_path)
    return ImageEnhanceResponse(**result)


@router.post(
    "/generate-description",
    response_model=DescriptionGenerateResponse,
    summary="Generate structured catalog draft (title, description, tags)",
    description=(
        "Assists artisans by proposing a structured catalog draft based strictly on entered product facts. "
        "Uses an external LLM if configured; otherwise seamlessly falls back to a deterministic rules engine. "
        "Never invents materials or provenance not supplied."
    ),
)
async def generate_description(payload: DescriptionGenerateRequest):
    result = await ai_provider_service.generate_catalog_draft(
        name=payload.name,
        category=payload.category,
        material=payload.material,
        dimensions=payload.dimensions,
        location=payload.location,
        artisan_notes=payload.artisan_notes,
        language=payload.language,
    )
    return DescriptionGenerateResponse(**result)


@router.post(
    "/translate",
    response_model=TranslationResponse,
    summary="Translate catalog content to regional languages",
    description=(
        "Translates craft descriptions between supported regional Indian languages and English. "
        "Returns provider_status='provider_unavailable' with honest notice when no external translation key is configured."
    ),
)
async def translate_text(payload: TranslationRequest):
    src = payload.source_language.strip().lower()
    tgt = payload.target_language.strip().lower()

    if src not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported source language '{src}'. Supported codes: {list(SUPPORTED_LANGUAGES.keys())}",
        )
    if tgt not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported target language '{tgt}'. Supported codes: {list(SUPPORTED_LANGUAGES.keys())}",
        )

    result = await ai_provider_service.translate_text(
        text=payload.text,
        source_language=src,
        target_language=tgt,
    )
    return TranslationResponse(**result)


@router.post(
    "/suggest-price",
    response_model=PriceSuggestionResponse,
    summary="Compute transparent cost-plus fair price suggestion",
    description=(
        "Calculates an artisan's suggested selling price using the transparent formula: "
        "(Material + Labour + Packaging) * (1 + margin / 100). "
        "Documented as a fair economic baseline, NOT an ML market clearing price."
    ),
)
def suggest_price(payload: PriceSuggestionRequest):
    try:
        result = pricing_service.calculate_suggested_price(
            material_cost=payload.material_cost,
            labour_cost=payload.labour_cost,
            packaging_cost=payload.packaging_cost,
            margin_percentage=payload.margin_percentage,
        )
        return PriceSuggestionResponse(**result)
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(val_err),
        )

"""
Main entry point for the FastAPI backend application.
Project: AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans
Phase 3: Unsupervised Machine Learning Engine (K-Means, TF-IDF Cosine Similarity, Evaluation)
"""

from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.app.config import settings
from backend.app.database import engine, Base, SessionLocal
# Import models to ensure they are registered with Base metadata before table creation
import backend.app.models
from backend.app.routers import artisans, products, ml, cataloging, profiles
from backend.app.routers.profiles import ensure_seeded_profiles


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager.
    Automatically creates missing database tables on startup without dropping existing data.
    """
    # Create missing tables in SQLite database (idempotent, safe for existing tables)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        ensure_seeded_profiles(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Artisan Market Linkage & Smart Cataloging API",
    description=(
        "Backend REST API for cataloging artisan handicrafts, market linkage, "
        "unsupervised machine learning, and AI-assisted smart cataloging. "
        "NOTE: Configured for local academic research and development prototyping."
    ),
    version="7.0.0",
    lifespan=lifespan,
)

# CORS middleware with configurable allowlist for React Native / Expo development
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=settings.cors_origin_regex,
    allow_credentials=settings.cors_allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static file uploads directory for product media
uploads_dir = Path(__file__).resolve().parent.parent / "uploads"
uploads_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")

# Register API routers
app.include_router(artisans.router)
app.include_router(products.router)
app.include_router(ml.router)
app.include_router(cataloging.router)
app.include_router(profiles.router)


@app.get("/", tags=["General"])
def read_root():
    """
    Root endpoint displaying project details and interactive documentation URLs.
    """
    return {
        "project": settings.PROJECT_NAME,
        "phase": "Phase 3 (ML Engine), Phase 6 (Smart Cataloging) & Phase 7 (QA, Security & Readiness)",
        "version": settings.VERSION,
        "status": "online",
        "documentation": {
            "swagger_ui": "/docs",
            "redoc": "/redoc"
        },
        "endpoints": {
            "health": "/api/health",
            "artisans": "/api/artisans",
            "products": "/api/products",
            "ml_status": "/api/ml/status",
            "ml_train": "/api/ml/train",
            "ml_clusters": "/api/ml/clusters",
            "ml_evaluation": "/api/ml/evaluation",
            "ml_similar": "/api/ml/similar/{product_id}",
            "cataloging_upload_image": "/api/cataloging/upload-image",
            "cataloging_enhance_image": "/api/cataloging/enhance-image",
            "cataloging_generate_description": "/api/cataloging/generate-description",
            "cataloging_translate": "/api/cataloging/translate",
            "cataloging_suggest_price": "/api/cataloging/suggest-price"
        }
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    """
    Health check endpoint to verify backend service operational status.
    """
    return {
        "status": "healthy",
        "message": "Artisan Market Linkage Backend is running successfully.",
        "phase": "Phase 3 - Active"
    }

"""
Pydantic schemas for request validation and response serialization.
Compatible with Pydantic v2 and enforces strict validations on strings and monetary values.
"""

from datetime import datetime
from decimal import Decimal
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


# ============================================================================
# Artisan Schemas
# ============================================================================

class ArtisanBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=150, description="Name of the artisan")
    location: str = Field(..., min_length=2, max_length=150, description="City, district, or cluster")
    preferred_language: str = Field("Hindi", min_length=2, max_length=50, description="Primary communication language")
    craft_specialty: str = Field(..., min_length=2, max_length=100, description="Primary craft tradition")
    contact_info: Optional[str] = Field(None, max_length=150, description="Phone, email, or community contact")


class ArtisanCreate(ArtisanBase):
    is_synthetic: bool = Field(False, description="Whether this record was artificially generated")


class ProductSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    category: str
    material: str
    suggested_price: Decimal
    quantity: int


class ArtisanResponse(ArtisanBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    is_synthetic: bool
    created_at: datetime
    products_count: int = 0


class ArtisanDetailResponse(ArtisanResponse):
    products: List[ProductSummary] = []


# ============================================================================
# Product Schemas
# ============================================================================

class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=200, description="Product title")
    description: str = Field(..., min_length=5, description="Detailed product description")
    category: str = Field(..., min_length=2, max_length=100, description="Handicraft category")
    material: str = Field(..., min_length=2, max_length=100, description="Primary material used")
    dimensions: str = Field(..., min_length=1, max_length=100, description="Physical dimensions e.g. 15x10 cm")
    material_cost: Decimal = Field(..., ge=0, description="Cost of raw materials in INR")
    labour_cost: Decimal = Field(..., ge=0, description="Artisan labour cost in INR")
    packaging_cost: Decimal = Field(..., ge=0, description="Packaging cost in INR")
    suggested_price: Decimal = Field(..., ge=0, description="Recommended selling price in INR")
    quantity: int = Field(1, ge=0, description="Available stock quantity")
    location: str = Field(..., min_length=2, max_length=150, description="Origin cluster/region")
    language: str = Field("English", min_length=2, max_length=50, description="Catalog description language")
    tags: List[str] = Field(default_factory=list, description="Categorization and search tags")
    image_path: Optional[str] = Field(None, max_length=500, description="Local or relative image path or authorized URL")
    source_name: Optional[str] = Field(None, max_length=160, description="Authoritative data source name")
    source_url: Optional[str] = Field(None, max_length=500, description="Canonical source URL for verification")
    source_type: Optional[str] = Field(None, max_length=60, description="Source classification (emporium, cooperative, gi_registry, seed)")
    verification_status: Optional[str] = Field("VERIFIED", max_length=32, description="VERIFIED or PARTIALLY_VERIFIED")
    gi_status: Optional[str] = Field("NOT_APPLICABLE", max_length=40, description="VERIFIED_GI, POTENTIAL_GI, or NOT_APPLICABLE")
    gi_registration_reference: Optional[str] = Field(None, max_length=160, description="Official IP India GI application/registration reference")
    image_source_url: Optional[str] = Field(None, max_length=500, description="Original image URL for attribution")
    image_license: Optional[str] = Field(None, max_length=180, description="Licensing/copyright notice for the image")
    last_verified_at: Optional[datetime] = Field(None, description="Timestamp of last automated/manual verification")


class ProductCreate(ProductBase):
    artisan_id: int = Field(..., description="Foreign key ID of the creator artisan")
    is_synthetic: bool = Field(False, description="Whether this record is synthetic")


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=200)
    description: Optional[str] = Field(None, min_length=5)
    category: Optional[str] = Field(None, min_length=2, max_length=100)
    material: Optional[str] = Field(None, min_length=2, max_length=100)
    dimensions: Optional[str] = Field(None, min_length=1, max_length=100)
    material_cost: Optional[Decimal] = Field(None, ge=0)
    labour_cost: Optional[Decimal] = Field(None, ge=0)
    packaging_cost: Optional[Decimal] = Field(None, ge=0)
    suggested_price: Optional[Decimal] = Field(None, ge=0)
    quantity: Optional[int] = Field(None, ge=0)
    location: Optional[str] = Field(None, min_length=2, max_length=150)
    language: Optional[str] = Field(None, min_length=2, max_length=50)
    tags: Optional[List[str]] = None
    image_path: Optional[str] = Field(None, max_length=255)


class ProductResponse(ProductBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    artisan_id: int
    is_synthetic: bool
    created_at: datetime
    updated_at: datetime


class PaginatedProductResponse(BaseModel):
    items: List[ProductResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


# ============================================================================
# Phase 3: Machine Learning Schemas
# ============================================================================

class MLStatusResponse(BaseModel):
    status: str
    artifacts_available: bool
    trained_at: Optional[str] = None
    sample_count: Optional[int] = None
    selected_k: Optional[int] = None
    cluster_count: Optional[int] = None
    disclaimer: str


class CategoryCount(BaseModel):
    category: str
    count: int


class MaterialCount(BaseModel):
    material: str
    count: int


class LocationCount(BaseModel):
    location: str
    count: int


class PriceStats(BaseModel):
    average: float
    min: float
    max: float


class ClusterProductSample(BaseModel):
    id: Optional[int]
    name: str
    category: str
    suggested_price: float


class ClusterSummaryResponse(BaseModel):
    cluster_id: int
    product_count: int
    top_categories: List[CategoryCount]
    top_materials: List[MaterialCount]
    top_locations: List[LocationCount]
    top_terms: List[str]
    price_statistics: PriceStats
    representative_samples: List[ClusterProductSample]


class ClusterListResponse(BaseModel):
    total_clusters: int
    selected_k: int
    clusters: List[ClusterSummaryResponse]


class ClusterDetailResponse(BaseModel):
    cluster_id: int
    summary: ClusterSummaryResponse
    products: List[ProductResponse]


class CandidateEvaluationItem(BaseModel):
    k: int
    silhouette_score: float
    davies_bouldin_index: float
    inertia: float


class EvaluationResponse(BaseModel):
    sample_count: int
    selected_k: int
    inertia: Optional[float] = None
    silhouette_score: Optional[float] = None
    davies_bouldin_index: Optional[float] = None
    cluster_sizes: Dict[str, int]
    candidate_evaluations: List[CandidateEvaluationItem]
    notes: List[str]
    limitations: str


class SimilarProductItem(BaseModel):
    id: int
    name: str
    category: str
    material: str
    suggested_price: float
    location: str
    similarity_score: float
    image_path: Optional[str] = None


class SimilarProductsResponse(BaseModel):
    source_product_id: int
    source_product_name: str
    recommendations_count: int
    recommendations: List[SimilarProductItem]


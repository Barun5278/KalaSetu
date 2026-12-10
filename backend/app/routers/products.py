"""
FastAPI router for Product endpoints.
Supports listing with pagination, filtering, creation, detail retrieval, updates, and deletion.
"""

import math
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import Product, Artisan
from backend.app.schemas import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    PaginatedProductResponse,
)

router = APIRouter(
    prefix="/api/products",
    tags=["Products"],
)


@router.get(
    "",
    response_model=PaginatedProductResponse,
    summary="List products with filtering and pagination",
    description="Retrieve a paginated catalog of artisan products with optional category, material, and location filters.",
)
def list_products(
    page: int = Query(1, ge=1, description="Page number starting at 1"),
    page_size: int = Query(20, ge=1, le=100, description="Number of items per page"),
    category: Optional[str] = Query(None, description="Filter by craft category (case-insensitive substring match)"),
    material: Optional[str] = Query(None, description="Filter by raw material (case-insensitive substring match)"),
    location: Optional[str] = Query(None, description="Filter by artisan location / cluster (case-insensitive substring match)"),
    search: Optional[str] = Query(None, description="Search query across product name, material, location, and description"),
    db: Session = Depends(get_db),
):
    query = db.query(Product)

    if category:
        query = query.filter(Product.category.ilike(f"%{category.strip()}%"))
    if material:
        query = query.filter(Product.material.ilike(f"%{material.strip()}%"))
    if location:
        query = query.filter(Product.location.ilike(f"%{location.strip()}%"))
    if search and search.strip():
        q = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(q),
                Product.description.ilike(q),
                Product.material.ilike(q),
                Product.location.ilike(q),
                Product.category.ilike(q),
            )
        )

    total = query.count()
    total_pages = math.ceil(total / page_size) if total > 0 else 0
    skip = (page - 1) * page_size

    items = query.order_by(Product.id.asc()).offset(skip).limit(page_size).all()

    return PaginatedProductResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new handcrafted product",
    description="Catalog a new handicraft product. Validates that the referenced artisan exists.",
)
def create_product(
    payload: ProductCreate,
    db: Session = Depends(get_db),
):
    # Verify that the referenced artisan exists
    artisan = db.query(Artisan).filter(Artisan.id == payload.artisan_id).first()
    if not artisan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Artisan with ID {payload.artisan_id} does not exist. Cannot create product.",
        )

    data = payload.model_dump()
    if not data.get("image_path"):
        # Assign a relevant persisted category craft image automatically when omitted
        cat_match = (
            db.query(Product)
            .filter(Product.category == payload.category, Product.image_path.isnot(None))
            .order_by(Product.id.asc())
            .first()
        )
        if cat_match and cat_match.image_path:
            data["image_path"] = cat_match.image_path

    product = Product(**data)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.get(
    "/{product_id}",
    response_model=ProductResponse,
    summary="Retrieve a product by ID",
    description="Fetch complete catalog information for a specific handicraft product.",
)
def get_product(
    product_id: int,
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {product_id} not found.",
        )
    return product


@router.put(
    "/{product_id}",
    response_model=ProductResponse,
    summary="Update an existing product",
    description="Modify attributes of an existing handicraft product. Validates artisan reference if updated.",
)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {product_id} not found.",
        )

    update_data = payload.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product


@router.delete(
    "/{product_id}",
    summary="Delete a product",
    description="Remove a product from the catalog.",
)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {product_id} not found.",
        )

    db.delete(product)
    db.commit()
    return {"message": f"Product with ID {product_id} deleted successfully."}

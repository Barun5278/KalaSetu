"""
FastAPI router for Artisan endpoints.
Provides academic/local development REST APIs to list, create, and retrieve artisans.
"""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import Artisan
from backend.app.schemas import ArtisanCreate, ArtisanResponse, ArtisanDetailResponse

router = APIRouter(
    prefix="/api/artisans",
    tags=["Artisans"],
)


@router.get(
    "",
    response_model=List[ArtisanResponse],
    summary="List all artisans",
    description="Retrieve a paginated list of registered artisans. (Local academic demo)",
)
def list_artisans(
    skip: int = Query(0, ge=0, description="Records to skip"),
    limit: int = Query(50, ge=1, le=200, description="Max records to return"),
    db: Session = Depends(get_db),
):
    artisans = db.query(Artisan).offset(skip).limit(limit).all()
    return artisans


@router.post(
    "",
    response_model=ArtisanResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new artisan",
    description="Register an artisan with profile and craft specialty details.",
)
def create_artisan(
    payload: ArtisanCreate,
    db: Session = Depends(get_db),
):
    artisan = Artisan(**payload.model_dump())
    db.add(artisan)
    db.commit()
    db.refresh(artisan)
    return artisan


@router.get(
    "/{artisan_id}",
    response_model=ArtisanDetailResponse,
    summary="Retrieve an artisan by ID",
    description="Retrieve comprehensive artisan profile including cataloged handicraft products.",
)
def get_artisan(
    artisan_id: int,
    db: Session = Depends(get_db),
):
    artisan = db.query(Artisan).filter(Artisan.id == artisan_id).first()
    if not artisan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Artisan with ID {artisan_id} not found."
        )
    return artisan

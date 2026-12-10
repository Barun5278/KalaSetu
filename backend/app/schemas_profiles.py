"""
Pydantic v2 schemas for persistent multi-profile authentication,
session management, and isolated per-profile workspace state.
"""

from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class PublicProfileCard(BaseModel):
    """Non-sensitive directory card; never exposes private email, orders, or cart."""
    id: int
    name: str
    role: str
    city: str
    preferred_language: str
    artisan_guild_id: Optional[int] = None
    is_seeded: bool = False


class PrivateProfileData(BaseModel):
    """Returned ONLY to the authenticated owner holding a valid session token."""
    id: int
    name: str
    email: str
    role: str
    city: str
    preferred_language: str
    artisan_guild_id: Optional[int] = None
    wishlist_ids: List[int] = Field(default_factory=list)
    cart_items: List[Dict[str, Any]] = Field(default_factory=list)
    orders: List[Dict[str, Any]] = Field(default_factory=list)
    is_seeded: bool = False
    created_at: Optional[datetime] = None


class AuthSessionResponse(BaseModel):
    token: str
    expires_at: datetime
    profile: PrivateProfileData


class ProfileRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    email: str = Field(..., min_length=4, max_length=150)
    password: str = Field(..., min_length=4, max_length=128)
    role: str = Field("buyer", pattern="^(buyer|artisan|archivist)$")
    city: str = Field("New Delhi, India", min_length=2, max_length=150)
    preferred_language: str = Field("en", min_length=2, max_length=16)
    artisan_guild_id: Optional[int] = None


class ProfileLoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=150)
    password: str = Field(..., min_length=1, max_length=128)


class ProfileStateUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=150)
    city: Optional[str] = Field(None, min_length=2, max_length=150)
    preferred_language: Optional[str] = Field(None, min_length=2, max_length=16)
    wishlist_ids: Optional[List[int]] = None
    cart_items: Optional[List[Dict[str, Any]]] = None
    orders: Optional[List[Dict[str, Any]]] = None

"""
FastAPI router for multi-profile authentication, session tokens,
strict per-user state isolation, and profile lifecycle management.
"""

import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import UserProfile, UserSession
from backend.app.schemas_profiles import (
    AuthSessionResponse,
    PrivateProfileData,
    ProfileLoginRequest,
    ProfileRegisterRequest,
    ProfileStateUpdateRequest,
    PublicProfileCard,
)

router = APIRouter(
    prefix="/api/profiles",
    tags=["Profiles & Auth"],
)

SESSION_TTL_DAYS = 14


def _hash_password(password: str, salt: Optional[str] = None) -> str:
    salt_hex = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        bytes.fromhex(salt_hex),
        120_000,
    )
    return f"{salt_hex}${dk.hex()}"


def _verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt_hex, hash_hex = stored_hash.split("$", 1)
        candidate = _hash_password(password, salt=salt_hex).split("$", 1)[1]
        return hmac.compare_digest(candidate, hash_hex)
    except Exception:
        return False


def _issue_session(db: Session, user: UserProfile) -> UserSession:
    token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc) + timedelta(days=SESSION_TTL_DAYS)
    sess = UserSession(token=token, user_id=user.id, expires_at=expires_at)
    db.add(sess)
    db.commit()
    db.refresh(sess)
    return sess


def _to_private(user: UserProfile) -> PrivateProfileData:
    return PrivateProfileData(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        city=user.city,
        preferred_language=user.preferred_language,
        artisan_guild_id=user.artisan_guild_id,
        wishlist_ids=list(user.wishlist_ids or []),
        cart_items=list(user.cart_items or []),
        orders=list(user.orders or []),
        is_seeded=bool(user.is_seeded),
        created_at=user.created_at,
    )


def ensure_seeded_profiles(db: Session) -> None:
    """
    Idempotently seeds 3 distinct role personas if `user_profiles` is empty.
    Each persona keeps isolated wishlist, cart, and order history in SQLite.
    """
    if db.query(UserProfile).count() > 0:
        return

    demo_pw = _hash_password("kalasetu123")
    defaults = [
        UserProfile(
            name="Ananya Sharma",
            email="ananya.sharma@kalasetu.in",
            password_hash=demo_pw,
            role="buyer",
            city="Bengaluru, Karnataka",
            preferred_language="en",
            artisan_guild_id=None,
            wishlist_ids=[1, 37, 73, 145],
            cart_items=[],
            orders=[
                {
                    "orderId": "#GI-IND-2026-8412",
                    "timestamp": "18 Nov 2026, 04:15 PM",
                    "recipientName": "Ananya Sharma",
                    "shippingAddress": "42 Heritage Lane, Indiranagar",
                    "cityPincode": "Bengaluru — 560038",
                    "paymentMethod": "UPI Direct Guild Transfer",
                    "items": [],
                    "total": 7950,
                    "status": "Delivered · GI Verified",
                }
            ],
            is_seeded=True,
        ),
        UserProfile(
            name="Ramprasad Maurya",
            email="ramprasad.varanasi@kalasetu.in",
            password_hash=demo_pw,
            role="artisan",
            city="Varanasi, Uttar Pradesh",
            preferred_language="hi",
            artisan_guild_id=1,
            wishlist_ids=[2, 9],
            cart_items=[],
            orders=[],
            is_seeded=True,
        ),
        UserProfile(
            name="Dr. Meera Iyer",
            email="archivist@kalasetu.in",
            password_hash=demo_pw,
            role="archivist",
            city="New Delhi, India",
            preferred_language="ta",
            artisan_guild_id=None,
            wishlist_ids=[109, 181, 217],
            cart_items=[],
            orders=[],
            is_seeded=True,
        ),
    ]
    db.add_all(defaults)
    db.commit()


def get_current_session(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
) -> UserSession:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Bearer session token.",
        )
    token = authorization.split(" ", 1)[1].strip()
    sess = db.query(UserSession).filter(UserSession.token == token).first()
    if not sess:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session token.",
        )
    exp = sess.expires_at
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp < datetime.now(timezone.utc):
        db.delete(sess)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
        )
    return sess


@router.get("", response_model=List[PublicProfileCard])
def list_public_profiles(db: Session = Depends(get_db)):
    """Lists safe public profile cards without leaking emails, orders, or carts."""
    ensure_seeded_profiles(db)
    rows = db.query(UserProfile).order_by(UserProfile.id.asc()).all()
    return [
        PublicProfileCard(
            id=r.id,
            name=r.name,
            role=r.role,
            city=r.city,
            preferred_language=r.preferred_language,
            artisan_guild_id=r.artisan_guild_id,
            is_seeded=bool(r.is_seeded),
        )
        for r in rows
    ]


@router.post("/register", response_model=AuthSessionResponse, status_code=status.HTTP_201_CREATED)
def register_profile(payload: ProfileRegisterRequest, db: Session = Depends(get_db)):
    ensure_seeded_profiles(db)
    email_clean = payload.email.strip().lower()
    if "@" not in email_clean:
        raise HTTPException(status_code=400, detail="Valid email address is required.")

    existing = db.query(UserProfile).filter(UserProfile.email == email_clean).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists. Please sign in instead.",
        )

    user = UserProfile(
        name=payload.name.strip(),
        email=email_clean,
        password_hash=_hash_password(payload.password),
        role=payload.role,
        city=payload.city.strip(),
        preferred_language=payload.preferred_language.strip().lower(),
        artisan_guild_id=payload.artisan_guild_id,
        wishlist_ids=[],
        cart_items=[],
        orders=[],
        is_seeded=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    sess = _issue_session(db, user)
    return AuthSessionResponse(
        token=sess.token,
        expires_at=sess.expires_at,
        profile=_to_private(user),
    )


@router.post("/login", response_model=AuthSessionResponse)
def login_profile(payload: ProfileLoginRequest, db: Session = Depends(get_db)):
    ensure_seeded_profiles(db)
    email_clean = payload.email.strip().lower()
    user = db.query(UserProfile).filter(UserProfile.email == email_clean).first()
    if not user or not _verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    sess = _issue_session(db, user)
    return AuthSessionResponse(
        token=sess.token,
        expires_at=sess.expires_at,
        profile=_to_private(user),
    )


@router.post("/demo-unlock/{profile_id}", response_model=AuthSessionResponse)
def unlock_seeded_demo_profile(profile_id: int, db: Session = Depends(get_db)):
    """
    Issues a session ONLY for pre-seeded academic demo accounts (`is_seeded=True`).
    User-created accounts strictly require password authentication via /login.
    """
    ensure_seeded_profiles(db)
    user = db.query(UserProfile).filter(UserProfile.id == profile_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Profile not found.")
    if not user.is_seeded:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Custom user accounts require password verification via POST /api/profiles/login.",
        )
    sess = _issue_session(db, user)
    return AuthSessionResponse(
        token=sess.token,
        expires_at=sess.expires_at,
        profile=_to_private(user),
    )


@router.get("/me", response_model=PrivateProfileData)
def get_active_profile(
    sess: UserSession = Depends(get_current_session),
    db: Session = Depends(get_db),
):
    user = db.query(UserProfile).filter(UserProfile.id == sess.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Profile not found.")
    return _to_private(user)


@router.put("/me/state", response_model=PrivateProfileData)
def update_active_profile_state(
    payload: ProfileStateUpdateRequest,
    sess: UserSession = Depends(get_current_session),
    db: Session = Depends(get_db),
):
    user = db.query(UserProfile).filter(UserProfile.id == sess.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Profile not found.")

    if payload.name is not None:
        user.name = payload.name.strip()
    if payload.city is not None:
        user.city = payload.city.strip()
    if payload.preferred_language is not None:
        user.preferred_language = payload.preferred_language.strip().lower()
    if payload.wishlist_ids is not None:
        user.wishlist_ids = [int(x) for x in payload.wishlist_ids]
    if payload.cart_items is not None:
        user.cart_items = payload.cart_items
    if payload.orders is not None:
        user.orders = payload.orders

    db.commit()
    db.refresh(user)
    return _to_private(user)


@router.post("/logout")
def logout_session(
    sess: UserSession = Depends(get_current_session),
    db: Session = Depends(get_db),
):
    db.delete(sess)
    db.commit()
    return {"message": "Session terminated securely."}


@router.delete("/{profile_id}")
def delete_profile(
    profile_id: int,
    sess: UserSession = Depends(get_current_session),
    db: Session = Depends(get_db),
):
    if sess.user_id != profile_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Authorization denied: you can only remove your own authenticated profile.",
        )
    user = db.query(UserProfile).filter(UserProfile.id == profile_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Profile not found.")
    if user.is_seeded:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Default seeded showcase profiles cannot be deleted; sign out instead.",
        )
    db.delete(user)
    db.commit()
    return {"message": f"Profile {profile_id} and its sessions removed."}

"""
SQLAlchemy database models for Artisan and Product entities.
Includes table relationships, indexes, constraints, and JSON tag storage.
"""

from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Numeric,
    Boolean,
    DateTime,
    ForeignKey,
    JSON,
    CheckConstraint,
    func,
)
from sqlalchemy.orm import relationship
from backend.app.database import Base


class Artisan(Base):
    """
    Artisan database model representing traditional craftspeople.
    """
    __tablename__ = "artisans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(150), nullable=False, index=True)
    location = Column(String(150), nullable=False, index=True)
    preferred_language = Column(String(50), nullable=False, default="Hindi")
    craft_specialty = Column(String(100), nullable=False, index=True)
    contact_info = Column(String(150), nullable=True)
    is_synthetic = Column(Boolean, default=False, nullable=False, index=True)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )

    # 1-to-many relationship with products
    products = relationship(
        "Product",
        back_populates="artisan",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    @property
    def products_count(self) -> int:
        return len(self.products) if self.products is not None else 0

    def __repr__(self):
        return f"<Artisan(id={self.id}, name='{self.name}', craft='{self.craft_specialty}')>"


class Product(Base):
    """
    Product database model representing handcrafted goods cataloged by artisans.
    """
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    artisan_id = Column(
        Integer,
        ForeignKey("artisans.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False, index=True)
    material = Column(String(100), nullable=False, index=True)
    dimensions = Column(String(100), nullable=False)

    # Monetary and financial attributes (Numeric with 2 decimal places)
    material_cost = Column(Numeric(10, 2), nullable=False)
    labour_cost = Column(Numeric(10, 2), nullable=False)
    packaging_cost = Column(Numeric(10, 2), nullable=False)
    suggested_price = Column(Numeric(10, 2), nullable=False)

    quantity = Column(Integer, nullable=False, default=1)
    location = Column(String(150), nullable=False, index=True)
    language = Column(String(50), nullable=False, default="English")

    # Tags stored as JSON array (e.g. ["handloom", "silk", "traditional"])
    tags = Column(JSON, nullable=False, default=list)

    image_path = Column(String(255), nullable=True)
    is_synthetic = Column(Boolean, default=False, nullable=False, index=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Many-to-1 relationship with artisan
    artisan = relationship(
        "Artisan",
        back_populates="products",
    )

    __table_args__ = (
        CheckConstraint("material_cost >= 0", name="chk_positive_material_cost"),
        CheckConstraint("labour_cost >= 0", name="chk_positive_labour_cost"),
        CheckConstraint("packaging_cost >= 0", name="chk_positive_packaging_cost"),
        CheckConstraint("suggested_price >= 0", name="chk_positive_suggested_price"),
        CheckConstraint("quantity >= 0", name="chk_positive_quantity"),
    )

    def __repr__(self):
        return f"<Product(id={self.id}, name='{self.name}', category='{self.category}', price={self.suggested_price})>"

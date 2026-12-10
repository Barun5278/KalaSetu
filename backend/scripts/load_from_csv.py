"""
Populate Database from Real CSV Dataset Files.
Project: AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans
Course: INT396 (Unsupervised Learning)

Loads authentic handicraft and artisan records from:
- backend/data/real_artisans_dataset.csv
- backend/data/real_artisan_handicrafts_dataset.csv
"""

import sys
import csv
from decimal import Decimal
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.database import SessionLocal, engine, Base
from backend.app.models import Artisan, Product

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
ARTISANS_CSV = DATA_DIR / "real_artisans_dataset.csv"
PRODUCTS_CSV = DATA_DIR / "real_artisan_handicrafts_dataset.csv"


def load_real_dataset_from_csv():
    if not ARTISANS_CSV.exists() or not PRODUCTS_CSV.exists():
        raise FileNotFoundError(f"CSV files not found in {DATA_DIR}. Ensure dataset files exist.")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Clear existing data to ensure clean reload
        db.query(Product).delete()
        db.query(Artisan).delete()
        db.commit()

        # 1. Load Artisans
        artisan_id_map = {}
        with open(ARTISANS_CSV, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                artisan = Artisan(
                    name=row["name"],
                    location=row["location"],
                    preferred_language=row["preferred_language"],
                    craft_specialty=row["craft_specialty"],
                    contact_info=row["contact_info"],
                    is_synthetic=False,
                )
                db.add(artisan)
                db.flush()
                artisan_id_map[int(row["artisan_id"])] = artisan.id

        # 2. Load Products
        with open(PRODUCTS_CSV, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                csv_artisan_id = int(row["artisan_id"])
                actual_artisan_id = artisan_id_map.get(csv_artisan_id, 1)

                raw_tags = row["tags"].split(";") if row["tags"] else []
                clean_tags = [t.strip() for t in raw_tags if t.strip()]

                product = Product(
                    artisan_id=actual_artisan_id,
                    name=row["name"],
                    description=row["description"],
                    category=row["category"],
                    material=row["material"],
                    dimensions=row["dimensions"],
                    material_cost=Decimal(str(row["material_cost"])),
                    labour_cost=Decimal(str(row["labour_cost"])),
                    packaging_cost=Decimal(str(row["packaging_cost"])),
                    suggested_price=Decimal(str(row["suggested_price"])),
                    quantity=int(row["quantity"]),
                    location=row["location"],
                    language=row["language"],
                    tags=clean_tags,
                    image_path=(row.get("image_path") or "").strip() or None,
                    is_synthetic=False,
                )
                db.add(product)

        db.commit()

        artisan_count = db.query(Artisan).count()
        product_count = db.query(Product).count()
        print(f"[SUCCESS] Loaded {artisan_count} artisans and {product_count} products from CSV.")
        return artisan_count, product_count

    except Exception as e:
        db.rollback()
        print(f"[ERROR] Failed to load dataset from CSV: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    load_real_dataset_from_csv()

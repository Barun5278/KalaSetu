"""
Idempotent SQLite schema migration and provenance tagging for existing KalaSetu records.
Adds provenance, verification, GI reference, image licensing columns and indexes,
then cross-checks existing records against IP India's Part A GI Registry.
"""

import sqlite3
from datetime import datetime, timezone
from pathlib import Path
import sys

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.app.database import DB_FILE
from backend.scripts.gi_matcher import GIVerifier

NEW_COLUMNS = [
    ("source_name", "VARCHAR(160)"),
    ("source_url", "VARCHAR(500)"),
    ("source_type", "VARCHAR(60)"),
    ("verification_status", "VARCHAR(32) NOT NULL DEFAULT 'VERIFIED'"),
    ("gi_status", "VARCHAR(40) NOT NULL DEFAULT 'NOT_APPLICABLE'"),
    ("gi_registration_reference", "VARCHAR(160)"),
    ("image_source_url", "VARCHAR(500)"),
    ("image_license", "VARCHAR(180)"),
    ("last_verified_at", "DATETIME"),
]

INDEX_STATEMENTS = [
    "CREATE INDEX IF NOT EXISTS ix_products_source_name ON products (source_name)",
    "CREATE INDEX IF NOT EXISTS ix_products_source_url ON products (source_url)",
    "CREATE INDEX IF NOT EXISTS ix_products_source_type ON products (source_type)",
    "CREATE INDEX IF NOT EXISTS ix_products_verification_status ON products (verification_status)",
    "CREATE INDEX IF NOT EXISTS ix_products_gi_status ON products (gi_status)",
    "CREATE INDEX IF NOT EXISTS ix_products_cat_verif ON products (category, verification_status)",
    "CREATE INDEX IF NOT EXISTS ix_artisans_name ON artisans (name)",
]


def run_migration():
    conn = sqlite3.connect(DB_FILE)
    cur = conn.cursor()

    existing_cols = {row[1] for row in cur.execute("PRAGMA table_info(products)").fetchall()}
    added = []
    for col_name, col_def in NEW_COLUMNS:
        if col_name not in existing_cols:
            cur.execute(f"ALTER TABLE products ADD COLUMN {col_name} {col_def}")
            added.append(col_name)

    for stmt in INDEX_STATEMENTS:
        cur.execute(stmt)

    # Tag existing curated seed products (original 324) with honest provenance & GI checks
    verifier = GIVerifier()
    now_iso = datetime.now(timezone.utc).isoformat()
    rows = cur.execute(
        "SELECT id, name, description, location, category, image_path, source_name FROM products"
    ).fetchall()

    updated_seed = 0
    gi_matched_seed = 0
    for pid, name, desc, loc, cat, img_path, source_name in rows:
        if source_name is None:
            gi_status, gi_ref = verifier.match(name=name, description=desc or "", location=loc or "", category=cat or "")
            if gi_status == "VERIFIED_GI":
                gi_matched_seed += 1
            cur.execute(
                """
                UPDATE products
                SET source_name = ?,
                    source_url = ?,
                    source_type = ?,
                    verification_status = ?,
                    gi_status = ?,
                    gi_registration_reference = ?,
                    image_source_url = ?,
                    image_license = ?,
                    last_verified_at = ?
                WHERE id = ?
                """,
                (
                    "KalaSetu Original Heritage Catalog (324)",
                    "local://artisan_market.db/original_324",
                    "curated_heritage_seed",
                    "PARTIALLY_VERIFIED",
                    gi_status,
                    gi_ref,
                    img_path,
                    "Curated Local Studio & Wikimedia Commons Reference",
                    now_iso,
                    pid,
                ),
            )
            updated_seed += 1

    conn.commit()
    conn.close()
    print(f"Migration complete on {DB_FILE}")
    print(f"Columns added: {added}")
    print(f"Original seed rows tagged as PARTIALLY_VERIFIED: {updated_seed} (GI-matched: {gi_matched_seed})")


if __name__ == "__main__":
    run_migration()

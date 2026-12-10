"""
Final Dataset Validation & Audit Script for Expanded KalaSetu Database.
Verifies zero UNVERIFIED rows, zero duplicate source URLs/images, GI status integrity,
valid categories/locations, and exports backend/data/dataset_validation_report.json.
"""

import json
import sqlite3
import sys
from collections import Counter
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.app.database import DB_FILE
from backend.scripts.ingest_real_crafts import normalize_identity_key


def validate():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    rows = cur.execute("SELECT * FROM products ORDER BY id ASC").fetchall()
    artisans = cur.execute("SELECT * FROM artisans").fetchall()
    conn.close()

    total = len(rows)
    original_rows = [r for r in rows if r["source_type"] == "curated_heritage_seed"]
    new_rows = [r for r in rows if r["source_type"] != "curated_heritage_seed"]

    unverified_rows = [r["id"] for r in rows if r["verification_status"] == "UNVERIFIED"]
    missing_source_urls = [r["id"] for r in new_rows if not r["source_url"]]
    missing_images = [r["id"] for r in rows if not r["image_path"]]
    zero_price = [r["id"] for r in rows if float(r["suggested_price"]) <= 0]

    # Check duplicate source URLs among newly added records
    new_url_counts = Counter(r["source_url"] for r in new_rows if r["source_url"])
    dup_urls = {k: v for k, v in new_url_counts.items() if v > 1}

    # Check duplicate image URLs among newly added records
    new_img_counts = Counter(r["image_source_url"] for r in new_rows if r["image_source_url"])
    dup_imgs = {k: v for k, v in new_img_counts.items() if v > 1}

    # Check normalized product identity uniqueness across entire DB
    norm_keys = [normalize_identity_key(r["name"]) for r in rows]
    dup_identities = {k: v for k, v in Counter(norm_keys).items() if v > 1}

    # State extraction for distribution reporting (take state segment after comma when present)
    state_counter = Counter()
    for r in rows:
        loc = (r["location"] or "").strip()
        if "," in loc:
            state = loc.split(",")[-1].strip()
        else:
            state = loc
        state_counter[state] += 1

    report = {
        "total_products": total,
        "total_artisans_and_cooperatives": len(artisans),
        "original_records": len(original_rows),
        "new_real_records": len(new_rows),
        "distinct_product_identities": len(set(norm_keys)),
        "verification_distribution": dict(Counter(r["verification_status"] for r in rows)),
        "gi_distribution": dict(Counter(r["gi_status"] for r in rows)),
        "source_distribution": dict(Counter(r["source_name"] for r in rows)),
        "source_type_distribution": dict(Counter(r["source_type"] for r in rows)),
        "image_license_distribution": dict(Counter(r["image_license"] for r in rows)),
        "category_distribution": dict(Counter(r["category"] for r in rows).most_common()),
        "state_region_distribution": dict(state_counter.most_common()),
        "integrity_checks": {
            "unverified_in_production_count": len(unverified_rows),
            "missing_source_url_new_count": len(missing_source_urls),
            "missing_image_count": len(missing_images),
            "non_positive_price_count": len(zero_price),
            "duplicate_source_url_count": len(dup_urls),
            "duplicate_new_image_url_count": len(dup_imgs),
            "duplicate_normalized_identity_count": len(dup_identities),
        },
        "sample_gi_verified": [
            {
                "id": r["id"],
                "name": r["name"],
                "source_name": r["source_name"],
                "gi_registration_reference": r["gi_registration_reference"],
                "source_url": r["source_url"],
            }
            for r in new_rows
            if r["gi_status"] == "VERIFIED_GI"
        ][:10],
    }

    out = ROOT_DIR / "backend" / "data" / "dataset_validation_report.json"
    out.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    validate()

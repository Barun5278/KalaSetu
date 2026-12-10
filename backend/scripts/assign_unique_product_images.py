"""
Assigns distinct, relevant, optimized product images (`craft_001.jpg` .. `craft_324.jpg`)
to every product in SQLite (`backend/artisan_market.db`) and syncs `image_path`
into `backend/data/real_artisan_handicrafts_dataset.csv`.

Combines the 36 curated studio assets in `mobile/assets/crafts/` with locally
verified Wikimedia Commons photographs (staged or pooled), applying clean aspect-locked
5:4 framing (800x640 optimized JPEG) and distinct focal crops when variants share a craft family.
"""

import csv
import hashlib
import sys
from pathlib import Path
from typing import Dict, List, Tuple
from PIL import Image, ImageEnhance, ImageOps

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.database import SessionLocal
from backend.app.models import Product

ASSETS_CRAFTS_DIR = PROJECT_ROOT / "mobile" / "assets" / "crafts"
WIKI_POOL_DIR = Path(r"C:\Users\chauh\.gemini\antigravity\brain\8e8b43f3-55fc-4209-a72c-6dd3694fb2ca\scratch\wiki_crafts")
UPLOADS_PRODUCTS_DIR = PROJECT_ROOT / "backend" / "uploads" / "products"
PRODUCTS_CSV = PROJECT_ROOT / "backend" / "data" / "real_artisan_handicrafts_dataset.csv"

CATEGORY_POOL_MAP: Dict[str, Tuple[str, List[str]]] = {
    "Handloom textiles": (
        "handloom_saree",
        ["banarasi_saree.jpg", "kanchipuram_saree.jpg", "pochampally_ikat.jpg", "varanasi_loom.jpg", "kanchipuram_weaver.jpg", "handloom_weaver.jpg"],
    ),
    "Embroidery": (
        "embroidery",
        ["chikankari_embroidery.jpg", "kutch_embroidery.jpg", "phulkari_dupatta.jpg", "pashmina_shawl.jpg"],
    ),
    "Pottery and ceramics": (
        "pottery",
        ["jaipur_blue_pottery.jpg", "bankura_terracotta.jpg", "indian_potter_wheel.jpg", "indian_terracotta_pots.jpg"],
    ),
    "Wooden handicrafts": (
        "wooden",
        ["channapatna_toys.jpg", "kashmir_walnut_wood.jpg", "wood_carving_india.jpg"],
    ),
    "Metal crafts": (
        "metal",
        ["dhokra_bronze.jpg", "bidriware_inlay.jpg", "brass_lamp_india.jpg", "brass_sculpture_india.jpg"],
    ),
    "Handmade jewellery": (
        "jewellery",
        ["cuttack_tarakasi.jpg", "silver_filigree.jpg", "meenakari_jewelry.jpg", "kundan_jewelry.jpg"],
    ),
    "Home decor": (
        "decor",
        ["madhubani_painting.jpg", "madhubani_folk.jpg", "pattachitra_odisha.jpg", "pattachitra_making.jpg", "gond_painting.jpg", "tanjore_painting.jpg"],
    ),
    "Bags and accessories": (
        "bags",
        ["shantiniketan_leather.jpg", "pipili_applique.jpg", "kutch_embroidery.jpg", "pochampally_ikat.jpg"],
    ),
    "Bamboo and natural-fibre products": (
        "bamboo",
        ["bamboo_crafts.jpg", "cane_basket_india.jpg"],
    ),
}

KEYWORD_OVERRIDES: List[Tuple[str, str]] = [
    ("kanchipuram", "kanchipuram_saree.jpg"),
    ("banarasi", "banarasi_saree.jpg"),
    ("varanasi", "varanasi_loom.jpg"),
    ("pochampally", "pochampally_ikat.jpg"),
    ("chikan", "chikankari_embroidery.jpg"),
    ("phulkari", "phulkari_dupatta.jpg"),
    ("pashmina", "pashmina_shawl.jpg"),
    ("sozni", "pashmina_shawl.jpg"),
    ("kutch", "kutch_embroidery.jpg"),
    ("blue pottery", "jaipur_blue_pottery.jpg"),
    ("bankura", "bankura_terracotta.jpg"),
    ("channapatna", "channapatna_toys.jpg"),
    ("walnut", "kashmir_walnut_wood.jpg"),
    ("dhokra", "dhokra_bronze.jpg"),
    ("bidri", "bidriware_inlay.jpg"),
    ("tarakasi", "cuttack_tarakasi.jpg"),
    ("filigree", "silver_filigree.jpg"),
    ("meenakari", "meenakari_jewelry.jpg"),
    ("kundan", "kundan_jewelry.jpg"),
    ("madhubani", "madhubani_painting.jpg"),
    ("pattachitra", "pattachitra_odisha.jpg"),
    ("gond", "gond_painting.jpg"),
    ("tanjore", "tanjore_painting.jpg"),
    ("thanjavur", "tanjore_painting.jpg"),
    ("pipili", "pipili_applique.jpg"),
    ("shantiniketan", "shantiniketan_leather.jpg"),
    ("cane", "cane_basket_india.jpg"),
    ("bamboo", "bamboo_crafts.jpg"),
]

# Focal framing modes to differentiate multi-product variants cleanly (zero text/distortion)
CROP_VARIANTS = [
    (0.0, 0.0, 1.0, 1.0, 1.00, 1.00),      # Full studio framing
    (0.08, 0.04, 0.88, 0.88, 1.03, 1.02),  # Tighter centered focus
    (0.0, 0.06, 0.82, 0.86, 1.05, 0.99),   # Left-focused craft detail
    (0.18, 0.06, 0.98, 0.88, 1.02, 1.03),  # Right-focused weave/carving motif
    (0.10, 0.12, 0.90, 0.96, 1.06, 1.01),  # Lower texture emphasis
]


def render_distinct_product_image(src_path: Path, dst_path: Path, variant_idx: int) -> None:
    fx0, fy0, fx1, fy1, contrast, bright = CROP_VARIANTS[variant_idx % len(CROP_VARIANTS)]
    with Image.open(src_path) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        w, h = im.size
        crop_box = (int(w * fx0), int(h * fy0), max(int(w * fx1), int(w * fx0) + 120), max(int(h * fy1), int(h * fy0) + 120))
        cropped = im.crop(crop_box)
        # Aspect-preserving center fit to crisp 800x640 (5:4)
        fitted = ImageOps.fit(cropped, (800, 640), method=Image.Resampling.LANCZOS)
        if contrast != 1.0:
            fitted = ImageEnhance.Contrast(fitted).enhance(contrast)
        if bright != 1.0:
            fitted = ImageEnhance.Brightness(fitted).enhance(bright)
        fitted.save(dst_path, format="JPEG", quality=85, optimize=True, progressive=True)


def build_category_sources() -> Dict[str, List[Path]]:
    sources: Dict[str, List[Path]] = {}
    for cat, (wiki_bucket, local_files) in CATEGORY_POOL_MAP.items():
        pool: List[Path] = []
        for lf in local_files:
            p = ASSETS_CRAFTS_DIR / lf
            if p.exists():
                pool.append(p)
        wiki_dir = WIKI_POOL_DIR / wiki_bucket
        if wiki_dir.exists():
            pool.extend(sorted(wiki_dir.glob("*.jpg")))
        sources[cat] = pool
    return sources


def assign_all_images():
    UPLOADS_PRODUCTS_DIR.mkdir(parents=True, exist_ok=True)
    cat_sources = build_category_sources()
    usage_counts: Dict[Path, int] = {}
    assigned_map: Dict[int, str] = {}
    hashes = set()

    db = SessionLocal()
    try:
        products = db.query(Product).order_by(Product.id.asc()).all()
        for idx_in_cat_tracker, p in enumerate(products):
            pool = cat_sources.get(p.category) or list(ASSETS_CRAFTS_DIR.glob("*.jpg"))
            hay = f"{p.name} {p.material} {p.location}".lower()

            # Prefer keyword-matched photo on first pass, otherwise cycle evenly across pool
            chosen_src = None
            for kw, fname in KEYWORD_OVERRIDES:
                kw_path = ASSETS_CRAFTS_DIR / fname
                if kw in hay and kw_path in pool and usage_counts.get(kw_path, 0) < 2:
                    chosen_src = kw_path
                    break

            if chosen_src is None:
                # Pick least-used photo in category pool rotated by product id for maximum diversity
                rotated = pool[p.id % len(pool):] + pool[:p.id % len(pool)]
                chosen_src = min(rotated, key=lambda sp: usage_counts.get(sp, 0))

            v_idx = usage_counts.get(chosen_src, 0)
            usage_counts[chosen_src] = v_idx + 1

            filename = f"craft_{p.id:03d}.jpg"
            dst = UPLOADS_PRODUCTS_DIR / filename
            render_distinct_product_image(chosen_src, dst, v_idx)
            hashes.add(hashlib.md5(dst.read_bytes()).hexdigest())

            rel_path = f"uploads/products/{filename}"
            p.image_path = rel_path
            assigned_map[p.id] = rel_path

        db.commit()
        print(f"Updated {len(assigned_map)} products in SQLite. Unique image file hashes: {len(hashes)}")
    finally:
        db.close()

    # Sync image_path column cleanly back into CSV for persistence across re-seeds
    if PRODUCTS_CSV.exists():
        with open(PRODUCTS_CSV, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            fieldnames = list(reader.fieldnames or [])
            rows = list(reader)
        if "image_path" not in fieldnames:
            fieldnames.append("image_path")
        for row in rows:
            pid = int(row["product_id"])
            if pid in assigned_map:
                row["image_path"] = assigned_map[pid]
        with open(PRODUCTS_CSV, "w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            writer.writerows(rows)
        print(f"Synced image_path into CSV: {PRODUCTS_CSV}")


if __name__ == "__main__":
    assign_all_images()

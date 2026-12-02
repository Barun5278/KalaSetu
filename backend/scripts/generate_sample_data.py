"""
Dataset Loader for Artisan Market Linkage Platform.
Project: AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans
Course: INT396 (Unsupervised Learning)

Seeds and refreshes the persistent SQLite database from the authentic real CSV dataset:
- backend/data/real_artisans_dataset.csv
- backend/data/real_artisan_handicrafts_dataset.csv
"""

import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.scripts.load_from_csv import load_real_dataset_from_csv


def seed_database(reset_synthetic: bool = False) -> int:
    artisans_count, products_count = load_real_dataset_from_csv()
    return products_count


def main():
    print("[INFO] Seeding authentic real handicraft dataset from CSV...")
    count = seed_database()
    print(f"[SUCCESS] Real handicraft products in database: {count}")


if __name__ == "__main__":
    main()

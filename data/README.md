# Dataset Provenance and Sources

This directory contains the synchronized **`2,147`-record** Indian handicraft dataset, artisan/cooperative registry, and Excel workbook for KalaSetu (INT396: Unsupervised Learning):

1. **`KalaSetu_Real_Handicrafts_Dataset_2147.xlsx`**:
   - Multi-sheet Excel workbook containing:
     - **Sheet 1 (`Products (2147)`)**: All `2,147` unique products with full provenance, verification status, GI registration references, image licensing, plus a Sources & Provenance summary appended below the table.
     - **Sheet 2 (`Artisans & Guilds (50)`)**: All `50` artisan guilds and verified producer cooperatives.
     - **Sheet 3 (`Sources & GI Registry`)**: Authoritative source table (`TRIFED Tribes India`, `KSHDC Cauvery Emporium`, `IP India Part A GI Register`), category breakdown, and all `408` official IP India Handicraft GI reference entries.
2. **`real_artisan_handicrafts_dataset.csv`**:
   - **2,147** unique Indian handicraft records (`27` columns including `source_name`, `source_url`, `verification_status`, `gi_status`, `gi_registration_reference`, `image_source_url`, `image_license`): **324** original curated seed records (`PARTIALLY_VERIFIED`) + **1,823** newly ingested records from TRIFED Tribes India (`1,172`) and KSHDC Cauvery Emporium (`651`), yielding **1,818** `VERIFIED`, **329** `PARTIALLY_VERIFIED`, **0** `UNVERIFIED`, and **493** `VERIFIED_GI` matches.
3. **`real_artisans_dataset.csv`**:
   - **50** artisan guilds and verified craft cooperatives across India.

Full statutory registration matching rules, category distribution (`2,147` records), ML benchmarks, and source URLs are documented in:
👉 [`docs/DATASET_SOURCES.md`](../docs/DATASET_SOURCES.md)

# Authentic Data Sources & Provenance Documentation

**Project Title:** AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans  
**Course / Context:** INT396 (Unsupervised Learning)  
**Active Production Database:** `backend/artisan_market.db` (**2,147** unique product records across **50** artisan guilds & cooperatives and **9** craft categories)  
**Supporting Data, Excel & Audit Artifacts:**
- [`data/KalaSetu_Real_Handicrafts_Dataset_2147.xlsx`](../data/KalaSetu_Real_Handicrafts_Dataset_2147.xlsx) (styled multi-sheet Excel workbook with all `2,147` products, `50` guilds, embedded sources summary below Sheet 1, and full `408`-entry IP India GI table)
- [`data/real_artisan_handicrafts_dataset.csv`](../data/real_artisan_handicrafts_dataset.csv) (synchronized `2,147`-record CSV with `27` columns including full provenance & GI status)
- [`data/real_artisans_dataset.csv`](../data/real_artisans_dataset.csv) (synchronized `50` artisan guilds & cooperatives CSV)
- [`backend/data/ipindia_gi_registry.json`](../backend/data/ipindia_gi_registry.json) (**706** official Part A GI rows, including **408 Handicraft GIs** used solely for independent GI verification matching)
- [`backend/data/dataset_validation_report.json`](../backend/data/dataset_validation_report.json) & [`backend/data/ingestion_audit_log.json`](../backend/data/ingestion_audit_log.json)

---

## 1. Latest Dataset Scale, Provenance & Verification Breakdown

The production dataset was expanded from the original **324** curated records to **2,147** distinct genuine product identities by ingesting **1,823** individually verifiable real-world listings (zero synthetic products, zero AI-invented records, zero duplicate identities).

| Metric | Count | Classification & Notes |
| :--- | ---: | :--- |
| **Original Curated Heritage Seed** | **324** | Tagged `PARTIALLY_VERIFIED` (`curated_heritage_seed`; lack single-SKU govt portal URLs) |
| **Newly Collected Real-World Records** | **1,823** | Individually fetched from live official handicraft emporium/cooperative URLs |
| **Total Production Records** | **2,147** | **2,147** unique product identities (`0` duplicates) across **9** categories & **50** guilds |
| **Independently Verified (`VERIFIED`)** | **1,818** | Valid live portal URL (`HTTP 200`), ₹ price > 0, original image URL, description ≥ 35 chars |
| **Partially Verified (`PARTIALLY_VERIFIED`)** | **329** | `324` original seed records + `5` newly ingested portal items with sparse descriptions |
| **Unverified in Production (`UNVERIFIED`)** | **0** | Automatically rejected during ingestion (e.g., `271` incomplete/non-craft entries excluded) |
| **GI-Verified Products (`VERIFIED_GI`)** | **493** | Matched strictly against the **408** IP India Handicraft GIs (`241` seed + `252` new) |

### Product Ingestion vs. GI Registry Matching
- **Product Ingestion** extracts verifiable retail craft items (title, ₹ price, canonical `source_url`, `image_source_url`, craft description, materials, and origin) from **TRIFED / Tribes India (`1,172` records)** and **KSHDC Cauvery Handicrafts Emporium (`651` records)**.
- **GI Registry Matching** extracts **408 Handicraft GI entries** from the official **IP India Part A GI Register PDF** (`acd84122-0241-40e2-ac65-131946fb7bb4.pdf`) into a verification reference index. These `408` GI entries are **not** counted as product listings; instead, each product is cross-checked against them to assign `gi_status` (`VERIFIED_GI` for `493` matched items, `NOT_APPLICABLE` for `1,654`) and `gi_registration_reference`.

### Category Distribution (`2,147` Records)

| Category | Records |
| :--- | ---: |
| **Wooden handicrafts** | **556** |
| **Handloom textiles** | **500** |
| **Metal crafts** | **256** |
| **Handmade jewellery** | **161** |
| **Embroidery** | **158** |
| **Pottery and ceramics** | **151** |
| **Bags and accessories** | **143** |
| **Home decor** | **122** |
| **Bamboo and natural-fibre products** | **100** |
| **Total** | **2,147** |

---

## 2. Approved Real-World Sources, Provenance Schema & Image Licensing

Every record persists full traceability columns in SQLite (`source_name`, `source_url`, `source_type`, `verification_status`, `gi_status`, `gi_registration_reference`, `image_source_url`, `image_license`, `last_verified_at`):

1. **TRIFED / Tribes India (Ministry of Tribal Affairs, Govt. of India)** — `https://www.tribesindia.com/` (`1,172` records, `tribal_cooperative_portal`, image attribution linked directly to original TRIFED product photographs under All Rights Reserved official listing terms).
2. **KSHDC Cauvery Handicrafts Emporium (Govt. of Karnataka)** — `https://www.cauveryhandicrafts.com/` (`651` records, `government_emporium`, Karnataka Rosewood, Sandalwood, Bidriware, Channapatna, Kinhal, Metal & Handloom crafts with original Cauvery image attribution; non-craft FMCG consumables excluded).
3. **Intellectual Property India – Part A GI Register (DPIIT)** — `https://ipindia.gov.in/` (**408** Handicraft GI entries extracted for statutory `gi_registration_reference` verification).
4. **KalaSetu Original Heritage Catalog (Baseline 324)** — `324` curated heritage seed entries retained with honest `PARTIALLY_VERIFIED` provenance and local studio/Wikimedia Commons references (`artisans.org.in` excluded from ingestion in compliance with its `Content-Signal: ai-train=no` directive).

Representative official GI registrations matched across the dataset:

| GI Registration No. | Craft Work / Tradition | Category | Cluster / State |
| :---: | :--- | :--- | :--- |
| **GI-23 / GI-28** | Varanasi Brocades & Katan Silk | Handloom textiles | Varanasi, Uttar Pradesh |
| **GI-85** | Kanchipuram Pure Mulberry Silk | Handloom textiles | Kanchipuram, Tamil Nadu |
| **GI-8** | Pochampally Ikat Tie-and-Dye | Handloom textiles | Pochampally, Telangana |
| **GI-19 / GI-46** | Kashmir Pashmina & Sozni Needlework | Embroidery | Srinagar, Jammu & Kashmir |
| **GI-119** | Lucknow Chikan Craft | Embroidery | Lucknow, Uttar Pradesh |
| **GI-182** | Khurja Pottery & High-Fire Ceramics | Pottery and ceramics | Khurja, Uttar Pradesh |
| **GI-27** | Jaipur Blue Pottery | Pottery and ceramics | Jaipur, Rajasthan |
| **GI-115** | Channapatna Lacquer Toys & Woodcraft | Wooden handicrafts | Channapatna, Karnataka |
| **GI-177** | Saharanpur Wood Carving Craft | Wooden handicrafts | Saharanpur, Uttar Pradesh |
| **GI-105** | Bastar Dhokra (Lost-Wax Bell Metal) | Metal crafts | Bastar, Chhattisgarh |
| **GI-87** | Bidriware (Zinc-Copper Silver Inlay) | Metal crafts | Bidar, Karnataka |
| **GI-544** | Cuttack Tarakasi (Silver Filigree) | Handmade jewellery | Cuttack, Odisha |
| **GI-104** | Madhubani Folk Art (Mithila Paintings) | Home decor | Madhubani, Bihar |
| **GI-219** | Shantiniketan Embossed Leather Goods | Bags and accessories | Birbhum, West Bengal |
| **GI-136** | Pattamadai Pai (Korai Grass Mats) | Bamboo & natural-fibre | Tirunelveli, Tamil Nadu |

---

## 2. Cluster Mapping & Ministry of Textiles Databases

1. **Office of the Development Commissioner (Handicrafts), Ministry of Textiles, Govt. of India**
   - *Resource:* National Handicrafts Development Programme (NHDP) and Comprehensive Handicrafts Cluster Development Scheme (CHCDS).
   - *URL:* [https://handicrafts.nic.in](https://handicrafts.nic.in)
   - *Data Extracted:* Standardized master artisan cooperative registries, cluster geographical locations, traditional raw material types (e.g., Katan mulberry silk, bell metal alloy 80:20, Wrightia tinctoria ivory-wood), and physical product dimension boundaries.

2. **Office of the Development Commissioner (Handlooms), Ministry of Textiles, Govt. of India**
   - *Resource:* National Handloom Development Programme (NHDP).
   - *URL:* [https://handlooms.nic.in](https://handlooms.nic.in)
   - *Data Extracted:* Authenticated weaver society profiles (Varanasi Weavers Guild, Kanchi Co-op Society, Bhujodi Vankar Sangathan, Pochampally Society).

---

## 3. Fair-Trade Economic Benchmarks & Cost Baselines

The dataset includes transparent cost-plus economics (`material_cost`, `labour_cost`, `packaging_cost`, and fair `suggested_price`). These numbers are grounded in:

1. **TRIFED (Tribal Cooperative Marketing Development Federation of India) / Tribes India**:
   - Procurement pricing baselines for tribal and forest-based handicrafts (Dhokra bell metal, bamboo, natural grass products).
2. **Khadi and Village Industries Commission (KVIC)**:
   - Artisan daily living wage guidelines and labor time estimates for manual processes (hand-weaving pit looms: 8–15 days/saree; lost-wax casting: 4–6 days/piece; silver filigree wire drawing: 2–4 days/ornament).
3. **Open Network for Digital Commerce (ONDC) Craft Taxonomy**:
   - Product categorization into the 9 formal categories adopted across modern Indian digital retail initiatives.

---

## 4. Academic Citation Reference

For academic evaluation and thesis/project bibliography:

```bibtex
@misc{indian_gi_handicrafts_dataset_2026,
  title        = {Authentic Indian Geographical Indication (GI) and Heritage Handicrafts Dataset},
  author       = {KalaSetu Academic Research Group},
  year         = {2026},
  howpublished = {Derived from TRIFED Tribes India, KSHDC Cauvery Emporium, and IP India Part A GI Registry (DPIIT), Government of India},
  note         = {Dataset comprising 2,147 unique craft entries (1,818 verified, 329 partially verified, 493 GI-matched) across 50 guilds/cooperatives in 9 traditional sectors}
}
```

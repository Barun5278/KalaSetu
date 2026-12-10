# Phase 7 — Final Quality Assurance, Security & Demonstration Readiness Report

**Project Title:** AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans  
**Academic Course / Scope:** Final Quality Assurance, Security Audit & Academic Demonstration Review  
**Date of Verification:** October 2026  
**Environment:** Python 3.11.9, FastAPI 0.115.0, SQLAlchemy 2.0.36, SQLite 3, Pillow 10.4.0, Node.js v20.12.2, Expo SDK 51, React Native 0.74.5, TypeScript 5.3.3  

---

## 1. Executive Summary & Project Status

The academic project **“AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans”** has completed all planned development milestones from Phase 1 through Phase 7.

| Phase | Milestone Description | Implementation Status | Verification Status |
| :--- | :--- | :---: | :---: |
| **Phase 1** | Foundation & FastAPI Backend Architecture | Complete | 4/4 Tests Passed |
| **Phase 2** | Database, Schema, Provenance & Real Dataset (**2,147 Products**, **50 Guilds/Cooperatives**) | Complete | Verified |
| **Phase 3** | Unsupervised ML (`k=12` K-Means, DBSCAN, TF-IDF Similarity, In-Memory Caching) | Complete | Verified |
| **Phase 4** | Mobile Frontend UI, Navigation & Theme Components | Complete | Validated |
| **Phase 5** | Frontend–Backend Live Service Integration & Network Fallback | Complete | 15/15 Integration Tests Passed |
| **Phase 6** | AI-Powered Smart Cataloging, Pillow Image Processing & Fair Pricing | Complete | 18/18 Tests Passed |
| **Phase 7** | Quality Assurance, Security Audit, Reliability Hardening & Demo Readiness | Complete | 19/19 Tests Passed |

**Overall Automated Test Status:** **75 Total Tests Executed — 75 Passed (100% Pass Rate, 0 Failures)**.

---

## 2. Security Audit Findings & Applied Fixes

A comprehensive security review of the backend services, API routers, and configuration was performed. The following defects were identified and resolved:

### A. CORS Allowlist Overhaul
- **Identified Risk:** Previously, `app.add_middleware(CORSMiddleware)` utilized `allow_origins=["*"]` in conjunction with `allow_credentials=True`. In modern browser fetch standards and CORS specifications, wildcard origins cannot be paired with the credentials flag, leading to potential browser rejections or permissive cross-origin execution.
- **Remediation:**
  - Implemented `backend/app/config.py` with an environment-driven allowlist (`ALLOWED_ORIGINS`).
  - Configured sensible, restricted development defaults: `http://localhost:8081`, `http://127.0.0.1:8081`, `http://localhost:19006`, `http://127.0.0.1:19006`, `http://localhost:8000`, `http://127.0.0.1:8000`, `http://localhost:3000`, `http://127.0.0.1:3000`, `http://10.0.2.2:8000`, `http://10.0.2.2:8081`.
  - Added optional `ALLOWED_ORIGIN_REGEX` for local network / LAN mobile testing without hardcoding public production origins.
  - Implemented dynamic compliance: if `*` is explicitly passed in `ALLOWED_ORIGINS`, `allow_credentials` is automatically set to `False`.

### B. Configuration, Secrets & Environment Isolation
- **Identified Risk:** Risk of accidental API key leakage or committing local configuration into source control.
- **Remediation:**
  - Created `.env.example` with non-secret configuration placeholders for `PORT`, `HOST`, `ALLOWED_ORIGINS`, `DATABASE_URL`, `GEMINI_API_KEY`, and `AI_MODEL_NAME`.
  - Verified `.gitignore` actively ignores `.env`, `.env.*`, `backend/uploads/`, and `*.db`.
  - Confirmed the application starts cleanly when optional external AI credentials (`GEMINI_API_KEY`) are omitted, seamlessly utilizing the deterministic fallback engine.

### C. File Upload Security & Path Traversal Hardening
- **Identified Risk:** Potential directory traversal attempts (`../../secret.txt`) and arbitrary file extension access in the image enhancement pipeline.
- **Remediation:**
  - Updated `_resolve_safe_path()` in `backend/app/services/image_processor.py` with strict rejection of path traversal sequences (`..`, `/..`, `\..\`) returning `HTTP 400 Bad Request`.
  - Enforced server-side extension filtering (`.jpg`, `.jpeg`, `.png`, `.webp`) before any disk access or enhancement processing.
  - Added robust exception handling for corrupted or disguised image files (`UnidentifiedImageError`, `OSError`) to return `HTTP 400 Bad Request` rather than unhandled `500 Internal Server Error`.
  - Added transactional cleanup: if image enhancement fails mid-flight, any partially written destination file is unlinked immediately.

### D. Input Validation & Boundary Enforcement
- **Remediation:**
  - Confirmed Pydantic v2 boundary rules across all endpoints: negative prices, negative material/labour/packaging costs, and excessive margins ($>500\%$) strictly return `HTTP 422 Unprocessable Entity`.
  - Unsupported language codes passed to the translation service strictly return `HTTP 400 Bad Request` with an explicit list of supported ISO codes.

### E. Database Safety, Provenance & Test Isolation
- **Remediation:**
  - Automated tests that require entity creation (such as `test_phase6.py` and `test_phase7.py`) perform immediate targeted deletion and cleanup upon completion.
  - Verified before and after all test runs that the production dataset preserves all **2,147 unique craft records** (`324` original `PARTIALLY_VERIFIED` seed + `1,823` new portal records; `1,818` `VERIFIED` + `329` `PARTIALLY_VERIFIED`, `0` `UNVERIFIED`) and **50** artisans/cooperatives.

---

## 3. Files Created and Modified in Phase 7

| File Path | Status | Purpose |
| :--- | :---: | :--- |
| `backend/app/config.py` | **NEW** | Application configuration module managing CORS allowlists, environment variables, and fallback defaults. |
| `.env.example` | **NEW** | Clean environment configuration template with placeholders and setup instructions. |
| `backend/tests/test_phase7.py` | **NEW** | Dedicated 19-test QA suite covering health, CORS, input validation, file security, pricing boundaries, ML fallbacks, and database isolation. |
| `docs/PHASE7_FINAL_QA_REPORT.md` | **NEW** | Comprehensive Phase 7 QA, security audit, and evaluation report. |
| `docs/DEMO_GUIDE.md` | **NEW** | Step-by-step Windows PowerShell guide for academic examiners and live demonstrations. |
| `backend/app/main.py` | **MODIFIED** | Integrated `settings.cors_origins` and updated root endpoint documentation metadata to Phase 7. |
| `backend/app/services/image_processor.py` | **MODIFIED** | Hardened path traversal checks, allowed extension verification, corrupted image handling, and partial write cleanup. |
| `README.md` | **MODIFIED** | Updated with Phase 7 setup, test execution instructions, and documentation links. |

---

## 4. Automated Verification Results

All automated test suites were executed on the development environment.

### 4.1. Phase 7 Dedicated QA Suite (`backend/tests/test_phase7.py`)
```powershell
$env:PYTHONPATH="."
.\backend\venv\Scripts\python backend/tests/test_phase7.py
```
**Result:** `Ran 19 tests in 0.354s - OK`
- `test_health_endpoint_healthy`: Passed
- `test_root_endpoint_metadata`: Passed
- `test_cors_allowed_origin`: Passed (Origin `http://localhost:8081` received Allow-Origin header)
- `test_cors_disallowed_origin`: Passed (Disallowed origin blocked from CORS reflection)
- `test_validation_missing_payload`: Passed (422 returned)
- `test_validation_negative_price_rejected`: Passed (422 returned)
- `test_pricing_negative_cost_rejected`: Passed (422 returned)
- `test_pricing_excessive_margin_rejected`: Passed (422 returned)
- `test_translation_unsupported_language_code`: Passed (400 returned)
- `test_image_path_traversal_sequence_blocked`: Passed (400 returned on traversal sequences)
- `test_image_invalid_extension_blocked`: Passed (400 returned on disallowed extensions)
- `test_image_enhance_corrupted_file_handled_gracefully`: Passed (400 returned on corrupt bytes)
- `test_pricing_boundary_zero_costs`: Passed (Base cost ₹0.0, margin ₹0.0, suggested ₹0.0)
- `test_pricing_boundary_max_margin_calculation`: Passed (100 base + 500% margin = ₹600.0)
- `test_ai_draft_deterministic_rules_honesty`: Passed (Reported `deterministic-rules-engine-v1`)
- `test_translation_provider_unavailable_honesty`: Passed (Reported `provider_unavailable`)
- `test_ml_existing_artifacts_healthy`: Passed (Verified `k=12` clusters, `2,147` samples, silhouette `0.3120`)
- `test_ml_graceful_missing_artifacts_handling`: Passed (400 with actionable error when artifacts missing)
- `test_database_record_preservation_and_isolation`: Passed (`2,147` products & `50` guilds/cooperatives preserved cleanly)

### 4.2. Baseline Regression Suites (Phases 1, 2, 3, and 6)
```powershell
$env:PYTHONPATH="."
.\backend\venv\Scripts\python backend/tests/test_endpoints.py  # Phase 1: 4/4 Passed
.\backend\venv\Scripts\python backend/tests/test_phase2.py     # Phase 2: 10/10 Passed
.\backend\venv\Scripts\python backend/tests/test_phase3.py     # Phase 3: 9/9 Passed
.\backend\venv\Scripts\python backend/tests/test_phase6.py     # Phase 6: 18/18 Passed
```
**Result:** **41 / 41 Regression Tests Passed (0 Regressions).**

### 4.3. End-to-End Live Integration Verification (`mobile/scripts/verify_integration.js`)
```powershell
& "C:\Program Files\nodejs\node.exe" mobile/scripts/verify_integration.js
```
**Result:** **15 / 15 Live HTTP Endpoints Passed** against the running Uvicorn server (Health, Products, Product #1, Artisans, Artisan #1, ML Status, Clusters, Evaluation, TF-IDF Similar, Product CRUD, Image Upload, Pillow Enhance, Draft Gen, Translate, Suggest Price, and Final Database Integrity Check).

### 4.4. Mobile TypeScript Compilation
```powershell
cd mobile; npm run type-check; cd ..
```
**Result:** **Exit Code 0** (0 TypeScript errors across all components, screens, services, and theme definitions).

---

## 5. Database & ML Artifact Integrity

### Database Record Preservation & Provenance Breakdown
- **Product Records:** **2,147** unique real-world items across **9** craft categories (**324** original `PARTIALLY_VERIFIED` curated seed + **1,823** newly ingested records from TRIFED Tribes India `1,172` and KSHDC Cauvery Emporium `651`).
- **Verification Split:** **1,818** `VERIFIED` + **329** `PARTIALLY_VERIFIED` (`0` `UNVERIFIED`).
- **GI Verification:** **493** products matched against **408** Handicraft GI entries parsed from the IP India Part A GI Register PDF (GI entries are verification references, not counted as extra product records).
- **Artisan & Producer Guilds:** **50** guilds and cooperatives (`27` original + `23` verified regional collectives).
- **Status:** Verified identical before and after all test runs (`0` duplicate URLs, `0` duplicate identities).

### Pre-trained ML Artifacts (Mtime-Cached In-Memory)
The 4 serialized joblib/json artifacts in `backend/app/ml/artifacts/` store the `2,147`-record models:
1. `cluster_manager.joblib`
2. `metadata.json`
3. `pipeline.joblib`
4. `similarity_engine.joblib`

---

## 6. Machine Learning Evaluation Analysis, Benchmarks & Academic Disclosure

The unsupervised clustering engine was evaluated across candidate cluster counts ($k \in \{3, 4, 5, 6, 7, 8, 9, 10, 12\}$) on the **2,147-record** real dataset (`354`-dimensional L2-normalized TF-IDF + standardized numeric feature matrix):

- **Primary Clustering (K-Means) Selected $k$:** **12 clusters** (compared to `k = 8` on the 324-record baseline)
- **Silhouette Score:** **`0.3120`** (up from `0.1855` on 324 records)
- **Davies–Bouldin Index:** **`1.6907`** (improved from `2.2728` on 324 records)
- **Inertia (WCSS):** **`842.5720`**
- **Exploratory DBSCAN (`eps=0.55, min_samples=4`):** Discovered **`63` dense clusters** and marked **`452` records as noise** due to sparse vocabulary tails, confirming K-Means as the primary catalog partitioning algorithm while DBSCAN serves exploratory density analysis.
- **Similarity Engine (500-dim TF-IDF Cosine Similarity):** **`98.7%`** Top-1 and **`96.8%`** Precision@5 same-category retrieval across all `2,147` records.

### Before-and-After Performance Benchmarks (`324` vs. `2,147` Records)

| Metric | Before (`n = 324`) | After (`n = 2,147`) |
| :--- | ---: | ---: |
| **Dataset Size** | `324` | `2,147` |
| **Optimal K** | `8` | `12` |
| **Silhouette Score** | `0.1855` | `0.3120` |
| **Davies–Bouldin Index** | `2.2728` | `1.6907` |
| **TF-IDF + Numerical Preprocessing** | `0.0761 s` | `0.5254 s` |
| **K-Means Grid Search (`k=3..12`)** | `2.1203 s` | `4.2121 s` |
| **Product Pagination API (`page_size=48`)** | `4.50 ms` | `3.97 ms` |
| **Product Search API (`?search=silk`)** | `5.25 ms` | `14.69 ms` |
| **Cached Cluster API (`/api/ml/clusters`)** | `9.62 ms` | `2.35 ms` |
| **Cached Similar-Product API (`/api/ml/similar/1`)** | `11.51 ms` | `4.26 ms` |

### Scientific Interpretation & Disclaimers
1. **Honest Verification Boundaries:** Of the `2,147` records, `1,818` newly ingested portal listings are `VERIFIED` and `329` (including the original `324` seed rows) are `PARTIALLY_VERIFIED`; `0` `UNVERIFIED` entries are retained. GI status (`493` `VERIFIED_GI`) reflects deterministic matching against IP India's `408` Handicraft GIs.
2. **Unsupervised Learning:** Neither K-Means nor DBSCAN uses predefined category labels during model fitting; category distributions and ARI are computed retrospectively for analysis only.
3. **Benchmark Tradeoffs:** Moving from `324` to `2,147` records naturally increased batch preprocessing/training time (`0.0761s → 0.5254s`, grid search `2.1203s → 4.2121s`) and unindexed substring search (`5.25ms → 14.69ms`), while indexed pagination remained steady (`4.50ms → 3.97ms`) and `mtime`-validated in-memory caching made `/api/ml/clusters` (`9.62ms → 2.35ms`) and `/api/ml/similar/1` (`11.51ms → 4.26ms`) significantly faster.
4. **TF-IDF Similarity:** Recommendations are content-based (TF-IDF cosine similarity of craft names, materials, and descriptions) rather than collaborative purchase histories.
5. **Transparent Cost-Plus Pricing:** Suggested pricing is computed via explicit cost-plus formulas ($\text{Base Cost} \times (1 + \frac{\text{margin}}{100})$) for seller-entered costs; newly ingested emporium listings retain official published retail prices without fabricating missing internal cost breakdowns.

---

## 7. Known Limitations & Production Readiness Roadmap

While the application is fully functional for local demonstration and academic evaluation, the following items are documented as future production requirements:

1. **Authentication & Authorization:** The current prototype has no user authentication (JWT/OAuth2). Anyone with API access can create or modify products. A production release must implement role-based access control (Artisan vs. Buyer vs. Admin).
2. **Persistent Storage for Media:** Craft photographs are stored on the local backend filesystem under `backend/uploads/`. Production deployments should utilize secure cloud object storage (e.g., AWS S3 or Google Cloud Storage) with signed access URLs.
3. **Database Scalability:** SQLite is suitable for single-instance academic demonstration but lacks concurrent write throughput for a multi-tenant marketplace. Migration to PostgreSQL is recommended for production scale.
4. **Offline Mobile Synchronization:** While the mobile app includes an offline demo fallback toggle in Settings, full offline-first bidirectional synchronization (e.g., via WatermelonDB or SQLite on device) is reserved for Phase 8.
5. **Physical Device Testing:** Testing was conducted on localhost, Chrome/Edge web browsers, Node.js scripts, and automated test clients. Full physical device testing across varied Android/iOS hardware remains a post-academic deployment task.

---

## 8. Final Readiness Assessment

The project **“AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans”** satisfies all requirements for academic evaluation and live demonstration:
- **Backend Stability:** Uvicorn/FastAPI backend runs cleanly with verified health and OpenAPI documentation.
- **Security:** Configurable CORS allowlist, safe image processing, directory traversal blocks, and environment-isolated secrets are in place.
- **ML Integrity:** Pre-trained clustering and recommendation engines are fully operational with graceful degradation when artifacts are absent.
- **Mobile Integration:** React Native/Expo app connects smoothly to the live backend with typed API methods, before/after enhancement preview, and clear error messaging.
- **Academic Rigor:** Honest reporting of deterministic fallbacks, provider unavailability, and scientific evaluation metrics.

**Verdict:** **READY FOR ACADEMIC DEMONSTRATION & PROJECT SUBMISSION.**

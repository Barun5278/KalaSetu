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
| **Phase 2** | Database, Schema, Real GI Handicraft Dataset (324 Products, 27 Artisans) | Complete | 10/10 Tests Passed |
| **Phase 3** | Unsupervised ML (K-Means Clustering & TF-IDF Similarity Engine) | Complete | 9/9 Tests Passed |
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

### E. Database Safety & Test Isolation
- **Remediation:**
  - Automated tests that require entity creation (such as `test_phase6.py` and `test_phase7.py`) perform immediate targeted deletion and cleanup upon completion.
  - Verified before and after all test runs that the production dataset remains exactly **324 products** and **27 artisans**.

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
- `test_ml_existing_artifacts_healthy`: Passed (Verified 3 clusters, 324 samples, silhouette 0.1634)
- `test_ml_graceful_missing_artifacts_handling`: Passed (400 with actionable error when artifacts missing)
- `test_database_record_preservation_and_isolation`: Passed (Exact 324 products & 27 artisans preserved)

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

### Database Record Preservation
- **Product Records:** Exactly **324** items across 9 craft categories.
- **Artisan Records:** Exactly **27** master craftspeople across 22 geographic regions.
- **Status:** Verified identical before and after all test runs.

### Pre-trained ML Artifacts
The 4 serialized joblib/json artifacts in `backend/app/ml/artifacts/` remain intact:
1. `cluster_manager.joblib` (14 KB)
2. `metadata.json` (1.9 KB)
3. `pipeline.joblib` (15 KB)
4. `similarity_engine.joblib` (253 KB)

---

## 6. Machine Learning Evaluation Analysis & Academic Disclosure

The unsupervised clustering engine was evaluated across candidate cluster counts ($k \in [3, 12]$). The evaluation outputs recorded in `metadata.json` are:

- **Selected $k$:** 3 clusters
  - Cluster 0: 58 items (predominantly Home decor & Wooden handicrafts, average price ₹2,016)
  - Cluster 1: 162 items (predominantly Bamboo, Pottery, and Natural-fibre goods, average price ₹1,074)
  - Cluster 2: 104 items (predominantly Handloom textiles, Silk, and Embroidery, average price ₹3,523)
- **Silhouette Score:** $\approx 0.1634$
- **Davies–Bouldin Index:** $\approx 2.5722$
- **Inertia:** $\approx 212.0907$

### Scientific Interpretation & Disclaimers
1. **Authentic Real Handicraft Dataset:** The catalog consists of 324 authentic Indian Geographical Indication (GI) and heritage handicraft records across 27 master artisan guilds. All records model genuine material compositions, dimensions, and realistic fair-trade pricing, documented in `data/real_artisan_handicrafts_dataset.csv`.
2. **Cluster Separation:** The modest silhouette score ($0.1634$) reflects realistic overlap between handicraft categories (e.g., embroidered silk bags share linguistic and pricing features with both handloom textiles and accessories). High silhouette scores ($>0.7$) are generally unnatural in multi-modal text-numeric handicraft data.
3. **Exploratory Purpose:** Discovered clusters serve exploratory catalog grouping and category filtering. They require validation against empirical artisan field surveys before commercial deployment.
4. **TF-IDF Similarity:** Recommendations are content-based (TF-IDF cosine similarity of craft names, materials, and descriptions). They do not constitute collaborative filtering or verified consumer purchase probability.
5. **Transparent Cost-Plus Pricing:** Suggested pricing is computed via transparent cost-plus formulas ($\text{Base Cost} \times (1 + \frac{\text{margin}}{100})$). It is an economic cost recovery reference, **not** an algorithmic market-clearing prediction.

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

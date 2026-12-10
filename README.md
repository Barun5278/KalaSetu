# AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans

An assistive, AI-powered platform designed to empower marginalized artisans by streamlining product cataloging, automating descriptions and tagging, and connecting artisans with wider digital marketplaces.

---

## Current Status: Phase 7 Completed (Final QA, Security & Demo Readiness)

Phase 7 hardens the entire application across security, configuration, error boundaries, test coverage, and documentation for academic evaluation and live demonstration:

1. **Configurable CORS Allowlist**: Replaced insecure wildcard CORS with an environment-driven allowlist supporting Metro/Expo web (`localhost:8081`), Expo development tools (`19006`), Android emulator (`10.0.2.2`), and local development hosts.
2. **Environment & Secrets Management**: Added `.env.example` template with clean placeholders; verified real secrets and media uploads are gitignored.
3. **File Security & Path Traversal Prevention**: Strict rejection of path traversal sequences (`..`) and disallowed extensions with HTTP 400 Bad Request; graceful error handling on corrupt image files.
4. **Comprehensive Automated Testing & Verification**: Backend pytest suite (`test_phase7.py`, `test_phase6.py`, `test_phase3.py`, `test_phase2.py`, `test_endpoints.py`, `test_platform_upgrades.py` — 62+ passing tests), live integration script (`verify_integration.js`), TypeScript typecheck (`0` errors), and dataset integrity validation (`0` unverified rows, `0` duplicate product identities).
5. **Academic Documentation & Demo Guide**: Complete evaluation report in [`docs/PHASE7_FINAL_QA_REPORT.md`](docs/PHASE7_FINAL_QA_REPORT.md), provenance & GI matching docs in [`docs/DATASET_SOURCES.md`](docs/DATASET_SOURCES.md), and demonstration walkthrough in [`docs/DEMO_GUIDE.md`](docs/DEMO_GUIDE.md).
6. **Verified Provenance & Data Expansion Guarantee**: Expanded from the original **324** curated heritage products and **27** guilds (`PARTIALLY_VERIFIED`) to **2,147** unique real-world handicraft records (**1,818** independently `VERIFIED` + **329** `PARTIALLY_VERIFIED`, **0** `UNVERIFIED`) and **50** producer guilds/cooperatives in `backend/artisan_market.db`, with **493** entries matched against **408** Handicraft GI entries from the official IP India Part A GI Register, and `k = 12` K-Means + TF-IDF ML artifacts cached in memory.

---

## Project Structure

```text
Int396 project/
├── .gitignore                   # Ignores venvs, pycache, SQLite (*.db), uploads, ML artifacts, node_modules
├── README.md                    # Project documentation, setup guide, and API reference
├── backend/                     # Python FastAPI Backend
│   ├── artisan_market.db        # Persistent SQLite database (2,147 real products, 50 guilds/cooperatives)
│   ├── requirements.txt         # Dependencies (FastAPI, SQLAlchemy, scikit-learn, Pillow, python-multipart)
│   ├── uploads/                 # Product media storage (gitignored)
│   │   └── products/            # Uploaded & enhanced craft photographs
│   ├── venv/                    # Python virtual environment (ignored by Git)
│   ├── app/
│   │   ├── __init__.py          # App package initializer
│   │   ├── database.py          # SQLite engine, session factory, get_db dependency
│   │   ├── models.py            # SQLAlchemy Artisan & Product database models
│   │   ├── schemas.py           # Pydantic v2 validation and serialization schemas
│   │   ├── schemas_cataloging.py# Phase 6 Pydantic schemas for upload, enhance, text, pricing
│   │   ├── main.py              # FastAPI app with CORS, static /uploads mount, routers
│   │   ├── services/            # Phase 6 Modular Services
│   │   │   ├── image_processor.py # Pillow validation & conservative enhancement pipeline
│   │   │   ├── pricing_service.py # Decimal-safe transparent cost-plus price calculator
│   │   │   └── ai_provider.py     # Gemini provider interface & deterministic rules fallback
│   │   ├── ml/                  # Phase 3: Machine Learning Engine
│   │   │   ├── preprocessing.py # Feature extraction, TF-IDF, numeric scaling
│   │   │   ├── clustering.py    # K-Means & exploratory DBSCAN
│   │   │   ├── similarity.py    # TF-IDF Cosine Similarity engine
│   │   │   ├── evaluation.py    # Silhouette score, Davies-Bouldin metrics
│   │   │   ├── artifacts_manager.py # Model persistence management
│   │   │   └── artifacts/       # Saved model binaries & metadata
│   │   └── routers/
│   │       ├── artisans.py      # Artisan REST endpoints
│   │       ├── products.py      # Product REST endpoints (CRUD, filter, pagination)
│   │       ├── ml.py            # Machine Learning REST endpoints
│   │       └── cataloging.py    # Phase 6 Smart Cataloging REST endpoints
│   └── tests/
│       ├── test_endpoints.py    # Phase 1 regression test suite
│       ├── test_phase2.py       # Phase 2 isolated in-memory test suite
│       ├── test_phase3.py       # Phase 3 isolated ML test suite
│       ├── test_phase6.py       # Phase 6 Smart Cataloging unit & integration test suite (18 tests)
│       └── verify_live_server.py# Live Uvicorn HTTP server integration verification
└── mobile/                      # React Native Expo Mobile Application
    ├── package.json             # Mobile dependencies (Expo SDK 51, expo-image-picker)
    ├── tsconfig.json            # Strict TypeScript configuration
    ├── app.json                 # Expo project configuration
    ├── .env.example             # Network host mapping guide (10.0.2.2 vs 127.0.0.1 vs LAN IP)
    ├── App.tsx                  # Root navigation and view container
    ├── scripts/
    │   └── verify_integration.js# Phase 5 & 6 automated 15-endpoint integration test suite
    └── src/
        ├── config/
        │   └── api.ts           # Platform-aware base URL resolution & cataloging routes
        ├── services/
        │   └── api.ts           # Live FastAPI HTTP communication service (all endpoints)
        ├── types/
        │   └── index.ts         # TypeScript definitions matching backend schemas
        ├── components/          # Reusable UI components (Header, Badge, ProductCard, etc.)
        └── screens/             # Application screens including updated SmartCatalogingScreen
```

---

## Quickstart Guide (Windows)

### 1. Start the FastAPI Backend & ML Engine

Open a PowerShell terminal in `c:\Users\Sushil Kumar\Desktop\Int396 project`:

```powershell
# Set PYTHONPATH and start FastAPI server with Uvicorn
$env:PYTHONPATH="."
.\backend\venv\Scripts\uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Interactive API documentation:
- **Swagger UI**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc**: [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)
- **Health Check**: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health)

*(Optional)* To enable external Google Gemini AI text generation and translation, set the environment variable prior to starting Uvicorn:
```powershell
$env:GEMINI_API_KEY="your-gemini-api-key"
```
If no key is configured, the backend automatically and honestly uses the built-in deterministic rules draft engine without errors.

### 2. Start the React Native Mobile Application

In a second PowerShell window:

```powershell
cd mobile

# Verify TypeScript compilation
npm run type-check

# Start Expo development server
npx expo start
```

Press `w` in the terminal to view in your web browser, or scan the QR code with **Expo Go** on an Android or iOS device connected to the same Wi-Fi network.

---

## Automated Verification & Test Suites

```powershell
# 1. Phase 7 Dedicated QA, Security & Reliability Test Suite (19 tests):
$env:PYTHONPATH="."
.\backend\venv\Scripts\python backend/tests/test_phase7.py

# 2. Phase 6 Smart Cataloging Backend Unit Tests (18 tests):
$env:PYTHONPATH="."
.\backend\venv\Scripts\python backend/tests/test_phase6.py

# 2. End-to-End Live Integration Suite (15 endpoints):
cd mobile
npm run test:integration
cd ..

# 3. Mobile TypeScript Type Check:
cd mobile
npm run type-check
cd ..

# 4. Backend Phase 3 Machine Learning Test Suite:
$env:PYTHONPATH="."
.\backend\venv\Scripts\python backend/tests/test_phase3.py

# 5. Backend Phase 2 Database & CRUD Test Suite:
$env:PYTHONPATH="."
.\backend\venv\Scripts\python backend/tests/test_phase2.py

# 6. Backend Phase 1 Foundation Test Suite:
$env:PYTHONPATH="."
.\backend\venv\Scripts\python backend/tests/test_endpoints.py
```

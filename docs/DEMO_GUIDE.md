# Comprehensive Academic Demonstration Guide

**Project Title:** AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans  
**Target Platform:** Windows 10/11 (PowerShell), Python 3.11, FastAPI, React Native with Expo SDK 51  
**Scope:** Step-by-step walk-through for evaluators, project reviewers, and academic examiners.

> [!NOTE]
> **Real Handicraft Dataset Notice**:
> The production catalog in `backend/artisan_market.db` contains **2,147** unique real-world Indian handicraft records (**1,818** independently `VERIFIED` from TRIFED Tribes India & KSHDC Cauvery Emporium + **329** `PARTIALLY_VERIFIED` including the **324** original curated seed records, **0** `UNVERIFIED`), **50** artisan guilds/cooperatives, and **493** items matched against **408** official IP India Handicraft GI entries. The baseline `324`-record snapshot remains archived in `data/real_artisan_handicrafts_dataset.csv`.

---

## Prerequisites & Initial Setup

Open **Windows PowerShell** in the project directory:
```powershell
cd "c:\Users\Sushil Kumar\Desktop\Int396 project"
```

Ensure Python and Node.js are available:
```powershell
python --version   # Expected: Python 3.11.x
node --version     # Expected: v18+ or v20+
```

---

## Step 1: Start the FastAPI Backend Server

Run the backend server using the dedicated virtual environment:

```powershell
$env:PYTHONPATH="."
.\backend\venv\Scripts\uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

You should see output similar to:
```text
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

---

## Step 2: Verify Health Check & Interactive Documentation

1. Open your web browser and navigate to:
   - **Health Check:** [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health)
     - Expected JSON:
       ```json
       {
         "status": "healthy",
         "message": "Artisan Market Linkage Backend is running successfully.",
         "phase": "Phase 3 - Active"
       }
       ```
   - **Interactive Swagger Documentation:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
     - Explore the endpoints grouped under:
       - `General` (`GET /`)
       - `Health` (`GET /api/health`)
       - `Products` (`GET /api/products`, `POST /api/products`, etc.)
       - `Artisans` (`GET /api/artisans`, `GET /api/artisans/{id}`)
       - `Machine Learning` (`GET /api/ml/status`, `GET /api/ml/clusters`, `GET /api/ml/evaluation`, `GET /api/ml/similar/{id}`)
       - `Smart Cataloging` (`upload-image`, `enhance-image`, `generate-description`, `translate`, `suggest-price`)

---

## Step 3: Start the React Native / Expo Mobile Application

Open a **second PowerShell terminal window**, navigate to `mobile/`, and launch Expo:

```powershell
$env:PATH = "C:\Program Files\nodejs;$env:PATH"
cd "c:\Users\Sushil Kumar\Desktop\Int396 project\mobile"
& "C:\Program Files\nodejs\npx.cmd" expo start
```

When Metro bundler starts:
- Press **`w`** in the terminal to launch the mobile app in your **web browser** (`http://localhost:8081`).
- Or press **`a`** to launch on an active **Android Emulator**.
- Or scan the QR code using the **Expo Go** mobile app on a physical Android/iOS phone connected to the same Wi-Fi network.

---

## Step 4: Configure Backend Host in Settings (If needed)

In the mobile app, tap the **Settings** icon (bottom navigation bar):
- **Web Browser / iOS Simulator:** Default `http://127.0.0.1:8000` works immediately.
- **Android Emulator:** Automatically uses `http://10.0.2.2:8000` to reach the Windows host loopback.
- **Physical Mobile Device on Wi-Fi:** Enter your computer's local LAN IP address (e.g., `http://192.168.1.15:8000`) and tap **Save URL**.
- Tap **Test Backend Connection**: You should see a green badge indicating `"Online & Healthy"`.

---

## Step 5: Browse Catalog Products & Artisan Profiles

1. Tap **Shop** in the navigation:
   - Browse the **2,147** cataloged handicrafts via paginated batches (`48` items per page + *Load More*).
   - Filter by craft category chip (e.g., *Wooden handicrafts* [556], *Handloom textiles* [500], *Metal crafts* [256], *Handmade jewellery* [161], *Embroidery* [158], *Pottery and ceramics* [151], *Bags and accessories* [143], *Home decor* [122], *Bamboo and natural-fibre products* [100]).
   - Use the live search bar to search for terms like `"rosewood"`, `"bidri"`, `"silk"`, or `"dhokra"`.
2. Tap **Artisan Guilds**:
   - Browse all **50** registered artisan guilds and producer cooperatives (`27` heritage guilds + `23` verified TRIFED/Cauvery collectives).
   - Tap an artisan profile (e.g., *KSHDC Cauvery Emporium Cooperative* or *Varanasi Weavers Guild*) to view its craft specialty and cataloged products.

---

## Step 6: View ML Clusters & Similar Product Recommendations

1. In the **Shop** tab, tap any product (e.g., *Banarasi Katan Silk Saree* or *Bidri Elephant Check Design*):
   - Scroll down to the **"AI-Powered Similar Handicrafts"** section.
   - The app makes a live request to `GET /api/ml/similar/{product_id}` (served from cached artifacts in `~4.26 ms`).
   - Observe content-similar recommendations ranked by TF-IDF cosine similarity (`98.7%` Top-1 and `96.8%` Precision@5 same-category accuracy across `2,147` items).
2. In the interactive API docs ([http://127.0.0.1:8000/docs#/Machine%20Learning](http://127.0.0.1:8000/docs#/Machine%20Learning)):
   - Execute `GET /api/ml/clusters` (`~2.35 ms` cached) to inspect the **12** unsupervised K-Means clusters (`k = 12`) and data-derived summaries.
   - Execute `GET /api/ml/evaluation` to inspect the updated unsupervised metrics (Silhouette score: `0.3120`, Davies-Bouldin index: `1.6907`, Inertia: `842.57`, alongside DBSCAN exploratory findings: `63` clusters, `452` noise points).

---

## Step 7: Smart Cataloging Workflow (Phase 6 Demonstration)

Tap **Smart Cataloging** in the bottom navigation to experience the assistive craft registration workflow:

### A. Select the Registering Artisan
- Scroll horizontally across the artisan chips at the top and tap an artisan (e.g., *Sita Devi Pottery*).
- The origin location auto-populates to the artisan's cluster (*Khurja, Uttar Pradesh*).

### B. Capture or Select a Craft Photo
- Tap **Choose Craft Photo** (or camera).
- Select any image (JPEG, PNG, or WebP format, up to 5 MB).
- The local image displays in the preview box.

### C. Upload Image to Backend
- Tap **Upload Photo to Server**.
- The app uploads the image via `POST /api/cataloging/upload-image`.
- The server validates file integrity via Pillow and stores it safely with a unique UUID filename in `backend/uploads/products/`.
- Notice the success notification confirming dimensions and upload status.

### D. Apply Classical Pillow Image Enhancement
- Tap **Enhance with Pillow**.
- The app sends `POST /api/cataloging/enhance-image`.
- The backend performs EXIF orientation normalization, aspect-preserving downscaling (if $>1600\,\text{px}$), and subtle sharpness ($+20\%$), contrast ($+8\%$), and brightness ($+4\%$) boosts.
- A toggle button appears with **"Original"** and **"Enhanced"** tabs. Toggle between them to inspect the visual refinement side by side.
- Note the explicit educational disclaimer: classical digital signal processing via Pillow, **not generative AI hallucinations**.

### E. Auto-Generate Structured Catalog Draft
- Fill in basic facts:
  - **Category:** Select *Pottery and ceramics*
  - **Primary Material:** Enter `Terracotta Clay`
  - **Dimensions:** Enter `15x15x20 cm`
  - **Artisan Notes:** Enter `Hand-turned decorative water pot with natural ochre wash`
- Tap **Generate Catalog Draft ✨**.
- The app calls `POST /api/cataloging/generate-description`.
- If `GEMINI_API_KEY` is not configured, the deterministic rules engine (`deterministic-rules-engine-v1`) instantaneously creates a structured title, description, and searchable tags based strictly on entered facts without inventing unprovided materials or false certifications.

### F. Multilingual Translation Assistance
- In the **Multilingual Assistance** section, tap the **Hindi (हिन्दी)** button.
- The app calls `POST /api/cataloging/translate`.
- When external translation credentials are not configured, observe the honest status message:
  `"provider_unavailable: Set GEMINI_API_KEY in the environment to activate live translation."`
- Highlight to examiners that the application never fakes translations or crashes when external services are unconfigured.

### G. Compute Transparent Cost-Plus Fair Price
- Enter your production costs:
  - **Material Cost:** `₹150`
  - **Labour Cost:** `₹250`
  - **Packaging Cost:** `₹40`
  - **Target Artisan Margin:** `35%`
- Tap **Calculate Fair Price Suggestion 🏷️**.
- The app executes `POST /api/cataloging/suggest-price`.
- Observe the calculation breakdown card:
  - **Base Cost:** ₹440.00
  - **Artisan Surplus (35%):** ₹154.00
  - **Suggested Selling Price:** **₹594.00**
- Notice the transparent explanation and disclaimer confirming this is an ethical cost-recovery baseline, not an algorithmic market prediction.

### H. Submit Product to the Catalog
- Tap **Submit Product to Official Catalog 🎉**.
- The app submits the full product payload to `POST /api/products`.
- Upon confirmation, tap **View Catalog** to see your newly registered craft immediately displayed in the catalog.

---

## Step 8: Run Automated Test Suites for Verification

To demonstrate automated quality assurance and security to examiners, run the test suites in PowerShell:

```powershell
$env:PYTHONPATH="."

# 1. Run Phase 7 QA and Security Suite (19 tests)
.\backend\venv\Scripts\python backend/tests/test_phase7.py

# 2. Run All Regression Suites (41 tests)
.\backend\venv\Scripts\python backend/tests/test_endpoints.py
.\backend\venv\Scripts\python backend/tests/test_phase2.py
.\backend\venv\Scripts\python backend/tests/test_phase3.py
.\backend\venv\Scripts\python backend/tests/test_phase6.py

# 3. Run Live 15-Endpoint End-to-End Integration Suite
& "C:\Program Files\nodejs\node.exe" mobile/scripts/verify_integration.js

# 4. Run Mobile TypeScript Strict Compilation
cd mobile; & "C:\Program Files\nodejs\npm.cmd" run type-check; cd ..
```

All 75 automated checks will pass with 0 errors.

---

## Troubleshooting Common Questions

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| `Network connection error: Unable to reach backend` | Backend server is not running or wrong host configured | Start backend in terminal 1. On Android emulator use `http://10.0.2.2:8000`. On web use `http://127.0.0.1:8000`. |
| `CORS Error / Origin blocked` | Browser origin is not in allowlist | Add origin to `ALLOWED_ORIGINS` in `.env` or run on `localhost:8081` (included by default). |
| `Path traversal sequence ('..') is strictly forbidden` | Tested file path contains `..` | Expected security behavior. The server blocks directory traversal attempts with HTTP 400. |
| `Provider status: provider_unavailable` | External translation key is not set | Normal academic prototype behavior. The app honestly reports missing keys rather than hallucinating translations. |
| Port 8000 already in use | Another Uvicorn process is listening on port 8000 | Find and terminate the process using `Get-Process python` or run on port 8001: `--port 8001`. |

---

## Academic Presentation Checklist

- [x] Backend running and Swagger UI accessible at `/docs`
- [x] Exact dataset counts: 2,147 unique craft products (1,818 verified, 329 partially verified, 493 GI-matched), 50 guilds/cooperatives
- [x] Unsupervised K-Means clustering (`k = 12`, Silhouette `0.3120`) and TF-IDF similarity working live with mtime-validated caching
- [x] Mobile app connected to live backend with zero demo simulation
- [x] Pillow classical enhancement demonstrated with before/after comparison
- [x] Deterministic text draft generation demonstrated without hallucination
- [x] Transparent cost-plus pricing demonstrated with clear economic formula
- [x] Security audit verified: CORS allowlist, path traversal block, input validation
- [x] All 75 automated tests passing cleanly

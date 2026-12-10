"""
Measures before/after API and ML benchmarks cleanly against backend/artisan_market.db
and saves JSON report to backend/data/benchmark_<label>.json.
"""

import json
import sys
import time
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.database import SessionLocal
from backend.app.models import Product
from backend.app.ml.preprocessing import HandicraftFeaturePipeline
from backend.app.ml.clustering import ClusterManager
from backend.app.ml.similarity import ProductSimilarityEngine


def run_benchmark(label: str):
    db = SessionLocal()
    products = db.query(Product).order_by(Product.id.asc()).all()
    n_products = len(products)
    db.close()

    # 1. ML Pipeline micro-benchmarks (preprocess, KMeans select_best_k, similarity fit & top-k query)
    t0 = time.perf_counter()
    pipeline = HandicraftFeaturePipeline(max_text_features=350)
    X = pipeline.fit_transform(products)
    t_prep = time.perf_counter() - t0

    t1 = time.perf_counter()
    cm = ClusterManager(random_state=42)
    cm.fit(X=X, products=products, candidate_k_values=[3, 4, 5, 6, 7, 8, 9, 10, 12], feature_names=pipeline.tfidf.get_feature_names_out().tolist())
    t_cluster = time.perf_counter() - t1

    t2 = time.perf_counter()
    sim = ProductSimilarityEngine(max_features=500)
    sim.fit(products)
    t_sim_fit = time.perf_counter() - t2

    t3 = time.perf_counter()
    for p in products[:25]:
        sim.get_similar_products(p.id, 5)
    t_sim_query_25 = time.perf_counter() - t3

    # 2. FastAPI Endpoint Benchmarks via TestClient
    api_timings = {}
    with TestClient(app) as client:
        endpoints = [
            ("products_page1_48", "/api/products?page=1&page_size=48"),
            ("products_category_filter", "/api/products?category=Metal%20crafts&page=1&page_size=48"),
            ("products_search", "/api/products?search=silk&page=1&page_size=48"),
            ("artisans_list", "/api/artisans?limit=50"),
            ("ml_clusters", "/api/ml/clusters"),
            ("ml_similar_1", "/api/ml/similar/1?top_n=6"),
        ]
        for name, url in endpoints:
            # Warmup 1 call then time 5 calls
            _ = client.get(url)
            times = []
            last_status = None
            for _ in range(5):
                s = time.perf_counter()
                resp = client.get(url)
                times.append((time.perf_counter() - s) * 1000.0)
                last_status = resp.status_code
            api_timings[name] = {
                "status": last_status,
                "avg_ms": round(sum(times) / len(times), 2),
                "min_ms": round(min(times), 2),
                "max_ms": round(max(times), 2),
            }

    result = {
        "label": label,
        "sample_count": n_products,
        "ml_timings_sec": {
            "feature_pipeline_fit_transform": round(t_prep, 4),
            "kmeans_select_best_k_and_eval": round(t_cluster, 4),
            "similarity_engine_fit": round(t_sim_fit, 4),
            "similarity_25_queries_ms": round(t_sim_query_25 * 1000.0, 2),
        },
        "ml_metrics": cm.evaluation_results,
        "api_timings_ms": api_timings,
    }

    out = ROOT_DIR / "backend" / "data" / f"benchmark_{label}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    lbl = sys.argv[1] if len(sys.argv) > 1 else "baseline_324"
    run_benchmark(lbl)

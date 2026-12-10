"""
Empirical Benchmark: Standard KMeans vs MiniBatchKMeans on the expanded 2,147-record dataset.
Compares training latency, inertia, Silhouette Score, and Davies-Bouldin Index across candidate K values.
"""

import json
import sys
import time
from pathlib import Path
from sklearn.cluster import KMeans, MiniBatchKMeans
from sklearn.metrics import silhouette_score, davies_bouldin_score

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.app.database import SessionLocal
from backend.app.models import Product
from backend.app.ml.preprocessing import HandicraftFeaturePipeline

CANDIDATE_KS = [3, 4, 5, 6, 7, 8, 9, 10, 12]


def eval_clustering():
    db = SessionLocal()
    products = db.query(Product).order_by(Product.id.asc()).all()
    db.close()

    t0 = time.perf_counter()
    pipeline = HandicraftFeaturePipeline(max_text_features=350)
    X = pipeline.fit_transform(products)
    prep_sec = time.perf_counter() - t0

    kmeans_results = []
    t_km_start = time.perf_counter()
    for k in CANDIDATE_KS:
        t_k = time.perf_counter()
        km = KMeans(n_clusters=k, n_init=10, max_iter=300, random_state=42)
        labels = km.fit_predict(X)
        kmeans_results.append({
            "k": k,
            "fit_sec": round(time.perf_counter() - t_k, 4),
            "silhouette": round(float(silhouette_score(X, labels)), 4),
            "davies_bouldin": round(float(davies_bouldin_score(X, labels)), 4),
            "inertia": round(float(km.inertia_), 4),
        })
    total_km_sec = time.perf_counter() - t_km_start

    mb_results = []
    t_mb_start = time.perf_counter()
    for k in CANDIDATE_KS:
        t_k = time.perf_counter()
        mb = MiniBatchKMeans(n_clusters=k, batch_size=256, n_init=10, max_iter=300, random_state=42)
        labels = mb.fit_predict(X)
        mb_results.append({
            "k": k,
            "fit_sec": round(time.perf_counter() - t_k, 4),
            "silhouette": round(float(silhouette_score(X, labels)), 4),
            "davies_bouldin": round(float(davies_bouldin_score(X, labels)), 4),
            "inertia": round(float(mb.inertia_), 4),
        })
    total_mb_sec = time.perf_counter() - t_mb_start

    best_km = max(kmeans_results, key=lambda r: r["silhouette"])
    best_mb = max(mb_results, key=lambda r: r["silhouette"])

    report = {
        "sample_count": len(products),
        "feature_matrix_shape": list(X.shape),
        "preprocessing_sec": round(prep_sec, 4),
        "kmeans_total_eval_sec": round(total_km_sec, 4),
        "minibatch_total_eval_sec": round(total_mb_sec, 4),
        "best_kmeans": best_km,
        "best_minibatch": best_mb,
        "kmeans_by_k": kmeans_results,
        "minibatch_by_k": mb_results,
    }
    out = ROOT_DIR / "backend" / "data" / "kmeans_vs_minibatch_benchmark.json"
    out.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    eval_clustering()

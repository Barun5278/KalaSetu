"""
Standalone training script for Phase 3 Unsupervised Machine Learning.
Trains K-Means clustering, evaluates candidate k values, builds the TF-IDF
cosine similarity engine, and persists model artifacts.

Run from project root:
    .\\backend\\venv\\Scripts\\python backend/scripts/train_ml_models.py
"""

import sys
from pathlib import Path

# Add project root to sys.path so script can run from any directory
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.app.database import SessionLocal
from backend.app.models import Product
from backend.app.ml.preprocessing import HandicraftFeaturePipeline
from backend.app.ml.clustering import ClusterManager
from backend.app.ml.similarity import ProductSimilarityEngine
from backend.app.ml.artifacts_manager import ArtifactsManager


def train_and_persist_models():
    print("=" * 70)
    print("  PHASE 3: UNSUPERVISED MACHINE LEARNING TRAINING PIPELINE")
    print("=" * 70)

    db = SessionLocal()
    try:
        products = db.query(Product).order_by(Product.id.asc()).all()
        n_products = len(products)
        print(f"[INFO] Loaded {n_products} products from database.")

        if n_products < 3:
            print("[ERROR] Insufficient products in database to train clustering model.")
            sys.exit(1)

        # 1. Feature Extraction & Preprocessing
        print("\n[STEP 1/4] Preprocessing features & TF-IDF vectorization...")
        pipeline = HandicraftFeaturePipeline(max_text_features=350)
        X = pipeline.fit_transform(products)
        feature_names = pipeline.tfidf.get_feature_names_out().tolist()
        print(f"       Generated normalized feature matrix: shape={X.shape}")

        # 2. Candidate k Search & K-Means Clustering
        print("\n[STEP 2/4] Evaluating candidate k values for K-Means...")
        candidate_k_values = [3, 4, 5, 6, 7, 8, 9, 10, 12]
        cluster_manager = ClusterManager(random_state=42)
        cluster_manager.fit(
            X=X,
            products=products,
            candidate_k_values=candidate_k_values,
            feature_names=feature_names,
        )

        print("\n--- Candidate Evaluation Grid ---")
        print(f"{'k':<5} | {'Silhouette':<12} | {'Davies-Bouldin':<16} | {'Inertia (WCSS)':<14}")
        print("-" * 55)
        for cand in cluster_manager.candidate_scores:
            print(
                f"{cand['k']:<5} | {cand['silhouette_score']:<12} | "
                f"{cand['davies_bouldin_index']:<16} | {cand['inertia']:<14}"
            )

        print(f"\n[INFO] Selected optimal k: {cluster_manager.best_k}")
        print(f"       Silhouette Score: {cluster_manager.evaluation_results.get('silhouette_score')}")
        print(f"       Davies-Bouldin Index: {cluster_manager.evaluation_results.get('davies_bouldin_index')}")
        print(f"       Inertia: {cluster_manager.evaluation_results.get('inertia')}")

        # 3. Exploratory DBSCAN
        print("\n[STEP 3/4] Running exploratory DBSCAN evaluation...")
        dbscan_results = cluster_manager.run_exploratory_dbscan(X, eps=0.55, min_samples=4)
        print(f"       DBSCAN clusters found: {dbscan_results['clusters_discovered']}, noise points: {dbscan_results['noise_points']}")

        # 4. TF-IDF Cosine Similarity Engine
        print("\n[STEP 4/4] Fitting TF-IDF Cosine Similarity recommendation engine...")
        similarity_engine = ProductSimilarityEngine(max_features=500)
        similarity_engine.fit(products)
        print("       Similarity engine fitted successfully.")

        # 5. Persist Model Artifacts
        artifacts_mgr = ArtifactsManager()
        metadata = artifacts_mgr.save_artifacts(
            pipeline=pipeline,
            cluster_manager=cluster_manager,
            similarity_engine=similarity_engine,
            sample_count=n_products,
            extra_metadata={"dbscan_exploratory": dbscan_results},
        )
        print(f"\n[SUCCESS] Artifacts successfully persisted to: {artifacts_mgr.artifacts_dir}")
        print(f"          Artifacts: pipeline.joblib, cluster_manager.joblib, similarity_engine.joblib, metadata.json")

        # 6. Display Cluster Summaries
        print("\n" + "=" * 70)
        print("  DATA-DERIVED CLUSTER SUMMARIES")
        print("=" * 70)
        for cid, summary in cluster_manager.cluster_summaries.items():
            top_cats = ", ".join(f"{c['category']} ({c['count']})" for c in summary["top_categories"])
            top_mats = ", ".join(f"{m['material']} ({m['count']})" for m in summary["top_materials"])
            top_kw = ", ".join(summary["top_terms"][:4]) if summary["top_terms"] else "N/A"
            avg_p = summary["price_statistics"]["average"]
            print(f"\n[Cluster #{cid}] Size: {summary['product_count']} products | Avg Price: INR {avg_p}")
            print(f"   Top Categories: {top_cats}")
            print(f"   Top Materials:  {top_mats}")
            print(f"   Key Terms:      {top_kw}")
            samples = ", ".join(s['name'] for s in summary['representative_samples'][:2])
            print(f"   Samples:        {samples}")

        # 7. Demo Similarity Recommendation
        if products:
            sample_prod = products[0]
            print("\n" + "=" * 70)
            print(f"  DEMO SIMILARITY RECOMMENDATIONS FOR PRODUCT ID {sample_prod.id}")
            print(f"  Title: {sample_prod.name} ({sample_prod.category})")
            print("=" * 70)
            recs = similarity_engine.get_similar_products(product_id=sample_prod.id, limit=3)
            for r in recs:
                print(f"   -> [{r['similarity_score']:.4f}] {r['name']} ({r['category']} - {r['material']}) [INR {r['suggested_price']}]")

        print("\n[COMPLETE] Phase 3 ML model training and validation finished successfully.\n")

    finally:
        db.close()


if __name__ == "__main__":
    train_and_persist_models()

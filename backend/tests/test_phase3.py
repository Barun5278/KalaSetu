"""
Isolated automated test suite for Phase 3:
Unsupervised Machine Learning Engine (K-Means, TF-IDF Cosine Similarity, Evaluation, Model Persistence, and ML REST APIs).
Uses an isolated in-memory SQLite database and isolated temporary artifact directory.
"""

import shutil
import tempfile
import unittest
from pathlib import Path
from decimal import Decimal
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.database import Base, get_db
from backend.app.main import app
from backend.app.models import Artisan, Product
from backend.app.ml.preprocessing import HandicraftFeaturePipeline
from backend.app.ml.clustering import ClusterManager
from backend.app.ml.similarity import ProductSimilarityEngine
from backend.app.ml.artifacts_manager import ArtifactsManager
import backend.app.routers.ml as ml_router_module

# Isolated in-memory SQLite test database
TEST_DB_URL = "sqlite:///:memory:"
test_engine = create_engine(
    TEST_DB_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


client = TestClient(app)


class Phase3MLTestSuite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app.dependency_overrides[get_db] = override_get_db
        Base.metadata.create_all(bind=test_engine)
        # Create a temporary directory for isolated test artifacts
        cls.temp_dir = tempfile.mkdtemp()
        cls.test_artifacts_mgr = ArtifactsManager(artifacts_dir=Path(cls.temp_dir))
        # Patch the router's artifact manager to use our isolated test directory
        cls.original_artifacts_mgr = ml_router_module.artifacts_mgr
        ml_router_module.artifacts_mgr = cls.test_artifacts_mgr

    @classmethod
    def tearDownClass(cls):
        app.dependency_overrides.pop(get_db, None)
        ml_router_module.artifacts_mgr = cls.original_artifacts_mgr
        Base.metadata.drop_all(bind=test_engine)
        shutil.rmtree(cls.temp_dir, ignore_errors=True)

    def setUp(self):
        db = TestingSessionLocal()
        db.query(Product).delete()
        db.query(Artisan).delete()
        db.commit()
        db.close()

    def _seed_sample_products(self, count: int = 15):
        """Helper to seed sample products across 3 distinct craft categories."""
        db = TestingSessionLocal()
        artisan = Artisan(
            name="Test Master Artisan",
            location="Varanasi, Uttar Pradesh",
            preferred_language="Hindi",
            craft_specialty="Handloom textiles",
        )
        db.add(artisan)
        db.commit()
        db.refresh(artisan)

        categories = [
            ("Handloom textiles", "Silk", ["silk", "saree", "handloom"], "Banarasi Silk Saree", 1500.0, 3500.0),
            ("Pottery and ceramics", "Clay", ["clay", "terracotta", "pottery"], "Terracotta Pitcher", 200.0, 600.0),
            ("Metal crafts", "Brass", ["brass", "metal", "diya"], "Engraved Brass Diya", 400.0, 1100.0),
        ]

        products = []
        for i in range(count):
            cat_tuple = categories[i % len(categories)]
            p = Product(
                artisan_id=artisan.id,
                name=f"{cat_tuple[3]} Edition #{i+1}",
                description=f"Authentic {cat_tuple[0]} handicraft made from genuine {cat_tuple[1]}.",
                category=cat_tuple[0],
                material=cat_tuple[1],
                dimensions="30x20 cm",
                material_cost=Decimal(str(cat_tuple[4] * 0.4)),
                labour_cost=Decimal(str(cat_tuple[4] * 0.5)),
                packaging_cost=Decimal("50.00"),
                suggested_price=Decimal(str(cat_tuple[5])),
                quantity=10,
                location="Varanasi, Uttar Pradesh",
                language="Hindi",
                tags=cat_tuple[2],
            )
            db.add(p)
            products.append(p)

        db.commit()
        db.close()

    # ------------------------------------------------------------------------
    # 1. Status & Missing Artifact Handling Tests
    # ------------------------------------------------------------------------
    def test_status_when_not_trained(self):
        # Clear artifacts in temp dir
        for f in Path(self.temp_dir).glob("*"):
            if f.is_file():
                f.unlink()

        res = client.get("/api/ml/status")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["status"], "not_trained")
        self.assertFalse(data["artifacts_available"])

    def test_endpoints_return_400_when_models_not_trained(self):
        # Clear artifacts in temp dir
        for f in Path(self.temp_dir).glob("*"):
            if f.is_file():
                f.unlink()

        res_clusters = client.get("/api/ml/clusters")
        self.assertEqual(res_clusters.status_code, 400)
        self.assertIn("not been trained", res_clusters.json()["detail"].lower())

        res_eval = client.get("/api/ml/evaluation")
        self.assertEqual(res_eval.status_code, 400)

        res_sim = client.get("/api/ml/similar/1")
        self.assertEqual(res_sim.status_code, 400)

    # ------------------------------------------------------------------------
    # 2. Training with Empty / Insufficient Dataset
    # ------------------------------------------------------------------------
    def test_train_fails_with_insufficient_data(self):
        # Database is empty initially
        res = client.post("/api/ml/train")
        self.assertEqual(res.status_code, 400)
        self.assertIn("insufficient", res.json()["detail"].lower())

    # ------------------------------------------------------------------------
    # 3. Model Training, Preprocessing & Persistence
    # ------------------------------------------------------------------------
    def test_successful_training_and_artifacts(self):
        self._seed_sample_products(count=15)

        train_res = client.post("/api/ml/train")
        self.assertEqual(train_res.status_code, 200)
        data = train_res.json()
        self.assertEqual(data["status"], "trained")
        self.assertTrue(data["artifacts_available"])
        self.assertEqual(data["sample_count"], 15)
        self.assertGreaterEqual(data["selected_k"], 2)

        # Verify artifacts manager can load the saved models
        pipeline, cluster_mgr, sim_engine, meta = self.test_artifacts_mgr.load_artifacts()
        self.assertTrue(pipeline.is_fitted)
        self.assertTrue(cluster_mgr.is_trained)
        self.assertTrue(sim_engine.is_fitted)
        self.assertEqual(meta["sample_count"], 15)

    # ------------------------------------------------------------------------
    # 4. Cluster Endpoints & Data-Derived Summaries
    # ------------------------------------------------------------------------
    def test_clusters_endpoints_and_summaries(self):
        self._seed_sample_products(count=15)
        client.post("/api/ml/train")

        # GET /api/ml/clusters
        clusters_res = client.get("/api/ml/clusters")
        self.assertEqual(clusters_res.status_code, 200)
        clusters_data = clusters_res.json()
        self.assertGreater(clusters_data["total_clusters"], 0)

        # Inspect first cluster summary
        first_cluster = clusters_data["clusters"][0]
        cid = first_cluster["cluster_id"]
        self.assertGreater(first_cluster["product_count"], 0)
        self.assertTrue(len(first_cluster["top_categories"]) > 0)
        self.assertGreater(first_cluster["price_statistics"]["average"], 0)

        # GET /api/ml/clusters/{cluster_id}
        detail_res = client.get(f"/api/ml/clusters/{cid}")
        self.assertEqual(detail_res.status_code, 200)
        detail_data = detail_res.json()
        self.assertEqual(detail_data["cluster_id"], cid)
        self.assertEqual(len(detail_data["products"]), first_cluster["product_count"])

        # Test nonexistent cluster ID returns 404
        bad_cluster_res = client.get("/api/ml/clusters/99999")
        self.assertEqual(bad_cluster_res.status_code, 404)

    # ------------------------------------------------------------------------
    # 5. Evaluation Metrics
    # ------------------------------------------------------------------------
    def test_evaluation_endpoint(self):
        self._seed_sample_products(count=15)
        client.post("/api/ml/train")

        eval_res = client.get("/api/ml/evaluation")
        self.assertEqual(eval_res.status_code, 200)
        eval_data = eval_res.json()

        self.assertEqual(eval_data["sample_count"], 15)
        self.assertIsNotNone(eval_data["inertia"])
        self.assertGreaterEqual(eval_data["inertia"], 0.0)

        # Silhouette score must be between -1.0 and 1.0
        if eval_data["silhouette_score"] is not None:
            self.assertGreaterEqual(eval_data["silhouette_score"], -1.0)
            self.assertLessEqual(eval_data["silhouette_score"], 1.0)

        # Davies-Bouldin index is non-negative
        if eval_data["davies_bouldin_index"] is not None:
            self.assertGreaterEqual(eval_data["davies_bouldin_index"], 0.0)

        self.assertIn("limitations", eval_data)

    # ------------------------------------------------------------------------
    # 6. TF-IDF Cosine Similarity Recommendations
    # ------------------------------------------------------------------------
    def test_similar_products_recommendations(self):
        self._seed_sample_products(count=15)
        client.post("/api/ml/train")

        # Get first product ID
        db = TestingSessionLocal()
        first_product = db.query(Product).first()
        prod_id = first_product.id
        db.close()

        # Query top 3 similar products
        sim_res = client.get(f"/api/ml/similar/{prod_id}?limit=3")
        self.assertEqual(sim_res.status_code, 200)
        sim_data = sim_res.json()

        self.assertEqual(sim_data["source_product_id"], prod_id)
        self.assertEqual(len(sim_data["recommendations"]), 3)

        # Critical requirement: Original product must be EXCLUDED from its own recommendations
        rec_ids = [r["id"] for r in sim_data["recommendations"]]
        self.assertNotIn(prod_id, rec_ids)

        # Verify similarity scores are within [0.0, 1.0] and sorted in descending order
        scores = [r["similarity_score"] for r in sim_data["recommendations"]]
        for s in scores:
            self.assertGreaterEqual(s, 0.0)
            self.assertLessEqual(s, 1.0)
        self.assertEqual(scores, sorted(scores, reverse=True))

    def test_similar_products_nonexistent_and_invalid_limit(self):
        self._seed_sample_products(count=15)
        client.post("/api/ml/train")

        # Nonexistent product ID returns 404
        res_404 = client.get("/api/ml/similar/999999")
        self.assertEqual(res_404.status_code, 404)

        # Invalid limits return 422 validation error
        res_neg = client.get("/api/ml/similar/1?limit=-1")
        self.assertEqual(res_neg.status_code, 422)

        res_zero = client.get("/api/ml/similar/1?limit=0")
        self.assertEqual(res_zero.status_code, 422)

        res_too_large = client.get("/api/ml/similar/1?limit=100")
        self.assertEqual(res_too_large.status_code, 422)

    # ------------------------------------------------------------------------
    # 7. Regression Tests for Preserved Phase 1 & 2 Endpoints
    # ------------------------------------------------------------------------
    def test_preserved_phase1_and_phase2_endpoints(self):
        self._seed_sample_products(count=3)

        # Root
        root_res = client.get("/")
        self.assertEqual(root_res.status_code, 200)
        self.assertIn("Phase 3", root_res.json()["phase"])

        # Health
        health_res = client.get("/api/health")
        self.assertEqual(health_res.status_code, 200)

        # Artisans list
        art_res = client.get("/api/artisans")
        self.assertEqual(art_res.status_code, 200)

        # Products list
        prod_res = client.get("/api/products")
        self.assertEqual(prod_res.status_code, 200)
        self.assertEqual(prod_res.json()["total"], 3)


if __name__ == "__main__":
    unittest.main()

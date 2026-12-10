"""
Phase 7 Automated Quality Assurance, Security, and Reliability Test Suite.
Project: AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans

Covers:
- Application startup, health check, and root documentation metadata
- CORS allowlist enforcement for allowed and disallowed origins
- Strict input validation and Pydantic boundary checks
- File upload security, strict directory traversal rejection, and extension filtering
- Corrupted image enhancement error handling and safe file cleanup
- Transparent pricing boundary conditions
- Honest AI draft generation and translation provider fallback reporting
- Pre-trained ML artifacts integrity and graceful missing-artifact handling
- Database record preservation and isolated operations
"""

import io
import os
import unittest
from decimal import Decimal
from unittest.mock import patch, MagicMock
from pathlib import Path
from PIL import Image
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.config import settings
from backend.app.database import SessionLocal
from backend.app.models import Product, Artisan
from backend.app.services.image_processor import image_processing_service
from backend.app.services.pricing_service import pricing_service


class Phase7QualityAssuranceTestSuite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.created_test_files = []

    @classmethod
    def tearDownClass(cls):
        # Remove any lingering test files created during image testing
        for file_path in cls.created_test_files:
            try:
                if file_path.exists():
                    file_path.unlink()
            except Exception:
                pass

    # =========================================================================
    # 1. Health and Documentation Endpoints
    # =========================================================================

    def test_health_endpoint_healthy(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "healthy")
        self.assertIn("Artisan Market Linkage", data["message"])

    def test_root_endpoint_metadata(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "online")
        self.assertEqual(data["project"], settings.PROJECT_NAME)
        self.assertIn("Phase 3", data["phase"])
        self.assertIn("Phase 7", data["phase"])
        self.assertEqual(data["version"], "7.0.0")
        self.assertIn("/docs", data["documentation"]["swagger_ui"])
        self.assertIn("/redoc", data["documentation"]["redoc"])

    # =========================================================================
    # 2. CORS Allowlist Enforcement
    # =========================================================================

    def test_cors_allowed_origin(self):
        # http://localhost:8081 is in the default allowlist
        headers = {"Origin": "http://localhost:8081"}
        response = self.client.get("/api/health", headers=headers)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers.get("access-control-allow-origin"),
            "http://localhost:8081",
        )
        self.assertEqual(
            response.headers.get("access-control-allow-credentials"),
            "true",
        )

    def test_cors_disallowed_origin(self):
        # http://unauthorized-evil-domain.com is NOT in the allowlist
        headers = {"Origin": "http://unauthorized-evil-domain.com"}
        response = self.client.get("/api/health", headers=headers)
        self.assertEqual(response.status_code, 200)
        # Disallowed origin must NOT receive access-control-allow-origin header
        self.assertNotEqual(
            response.headers.get("access-control-allow-origin"),
            "http://unauthorized-evil-domain.com",
        )

    # =========================================================================
    # 3. Input Validation & Error Boundaries
    # =========================================================================

    def test_validation_missing_payload(self):
        response = self.client.post("/api/products", json={})
        self.assertEqual(response.status_code, 422)
        errors = response.json().get("detail", [])
        self.assertTrue(len(errors) > 0)

    def test_validation_negative_price_rejected(self):
        invalid_product = {
            "artisan_id": 1,
            "name": "Invalid Price Craft",
            "description": "Handmade with negative price test.",
            "category": "Home decor",
            "material": "Clay",
            "dimensions": "10x10 cm",
            "material_cost": 50.0,
            "labour_cost": 50.0,
            "packaging_cost": 10.0,
            "suggested_price": -500.0,  # Negative price
            "quantity": 2,
            "location": "Jaipur",
            "language": "Hindi",
        }
        response = self.client.post("/api/products", json=invalid_product)
        self.assertEqual(response.status_code, 422)

    def test_pricing_negative_cost_rejected(self):
        response = self.client.post(
            "/api/cataloging/suggest-price",
            json={
                "material_cost": -100.0,
                "labour_cost": 200.0,
                "packaging_cost": 20.0,
                "margin_percentage": 30.0,
            },
        )
        self.assertEqual(response.status_code, 422)

    def test_pricing_excessive_margin_rejected(self):
        response = self.client.post(
            "/api/cataloging/suggest-price",
            json={
                "material_cost": 100.0,
                "labour_cost": 200.0,
                "packaging_cost": 20.0,
                "margin_percentage": 501.0,  # Max allowed is 500%
            },
        )
        self.assertEqual(response.status_code, 422)

    def test_translation_unsupported_language_code(self):
        response = self.client.post(
            "/api/cataloging/translate",
            json={
                "text": "Handcrafted brass bowl",
                "source_language": "en",
                "target_language": "zz_invalid",
            },
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("Unsupported target language", response.json()["detail"])

    # =========================================================================
    # 4. File Security & Path Traversal Prevention
    # =========================================================================

    def test_image_path_traversal_sequence_blocked(self):
        traversal_attempts = [
            "../../secret.txt",
            "..\\..\\windows\\system.ini",
            "uploads/products/../../../etc/passwd",
            "/../artisan_market.db",
        ]
        for attempt in traversal_attempts:
            response = self.client.post(
                "/api/cataloging/enhance-image",
                json={"image_path": attempt},
            )
            self.assertEqual(
                response.status_code,
                400,
                f"Expected 400 for path traversal attempt '{attempt}', got {response.status_code}",
            )
            self.assertIn("Path traversal", response.json()["detail"])

    def test_image_invalid_extension_blocked(self):
        invalid_extensions = [
            "uploads/products/malicious_script.sh",
            "uploads/products/database_dump.db",
            "uploads/products/exploit.exe",
        ]
        for attempt in invalid_extensions:
            response = self.client.post(
                "/api/cataloging/enhance-image",
                json={"image_path": attempt},
            )
            self.assertEqual(
                response.status_code,
                400,
                f"Expected 400 for disallowed extension '{attempt}', got {response.status_code}",
            )
            self.assertIn("Invalid file type", response.json()["detail"])

    def test_image_enhance_corrupted_file_handled_gracefully(self):
        # Create a fake file with non-image corrupt bytes and valid extension
        corrupt_filename = "corrupted_test_craft.jpg"
        corrupt_path = image_processing_service.upload_dir / corrupt_filename
        with open(corrupt_path, "wb") as f:
            f.write(b"NOT_A_VALID_JPEG_HEADER_RANDOM_GARBAGE_BYTES_1234567890")
        self.created_test_files.append(corrupt_path)

        response = self.client.post(
            "/api/cataloging/enhance-image",
            json={"image_path": corrupt_filename},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("corrupted", response.json()["detail"].lower())

    # =========================================================================
    # 5. Pricing Boundary Calculations
    # =========================================================================

    def test_pricing_boundary_zero_costs(self):
        response = self.client.post(
            "/api/cataloging/suggest-price",
            json={
                "material_cost": 0.0,
                "labour_cost": 0.0,
                "packaging_cost": 0.0,
                "margin_percentage": 0.0,
            },
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["base_cost"], 0.0)
        self.assertEqual(data["margin_amount"], 0.0)
        self.assertEqual(data["suggested_price"], 0.0)

    def test_pricing_boundary_max_margin_calculation(self):
        # 500% margin on 100 base cost => 100 + 500 = 600
        response = self.client.post(
            "/api/cataloging/suggest-price",
            json={
                "material_cost": 50.0,
                "labour_cost": 50.0,
                "packaging_cost": 0.0,
                "margin_percentage": 500.0,
            },
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["base_cost"], 100.0)
        self.assertEqual(data["margin_amount"], 500.0)
        self.assertEqual(data["suggested_price"], 600.0)

    # =========================================================================
    # 6. AI Draft & Translation Fallback Honesty
    # =========================================================================

    def test_ai_draft_deterministic_rules_honesty(self):
        # Without an external API key, system must report deterministic fallback honestly
        response = self.client.post(
            "/api/cataloging/generate-description",
            json={
                "name": "Terracotta Chai Kulhad",
                "category": "Pottery and ceramics",
                "material": "Clay",
                "dimensions": "8x8 cm",
                "location": "Varanasi",
                "language": "Hindi",
            },
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertFalse(data["is_ai_generated"])
        self.assertEqual(data["provider_status"], "deterministic_fallback")
        self.assertEqual(data["model_used"], "deterministic-rules-engine-v1")
        self.assertIn("Terracotta Chai Kulhad", data["suggested_title"])

    def test_translation_provider_unavailable_honesty(self):
        # Offline NMT must translate without external API keys and preserve original text separately
        response = self.client.post(
            "/api/cataloging/translate",
            json={
                "text": "Handcrafted brass bell with floral engravings",
                "source_language": "en",
                "target_language": "hi",
            },
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(bool(data["translated_text"]))
        self.assertEqual(data["provider_status"], "offline_nmt_ready")
        self.assertEqual(data["original_text"], "Handcrafted brass bell with floral engravings")

    # =========================================================================
    # 7. Machine Learning Artifacts Integrity & Fallback
    # =========================================================================

    def test_ml_existing_artifacts_healthy(self):
        # Check ML status
        status_resp = self.client.get("/api/ml/status")
        self.assertEqual(status_resp.status_code, 200)
        status_data = status_resp.json()
        self.assertEqual(status_data["status"], "trained")
        self.assertTrue(status_data["artifacts_available"])
        self.assertGreaterEqual(status_data["sample_count"], 2147)
        self.assertGreaterEqual(status_data["cluster_count"], 3)

        # Check clusters
        clusters_resp = self.client.get("/api/ml/clusters")
        self.assertEqual(clusters_resp.status_code, 200)
        clusters_data = clusters_resp.json()
        self.assertEqual(clusters_data["total_clusters"], status_data["cluster_count"])

        # Check evaluation metrics
        eval_resp = self.client.get("/api/ml/evaluation")
        self.assertEqual(eval_resp.status_code, 200)
        eval_data = eval_resp.json()
        self.assertGreater(eval_data["silhouette_score"], 0.0)
        self.assertGreater(eval_data["davies_bouldin_index"], 0.0)

    def test_ml_graceful_missing_artifacts_handling(self):
        # Mock are_artifacts_available to return False
        with patch("backend.app.routers.ml.artifacts_mgr.are_artifacts_available", return_value=False):
            # Status endpoint returns not_trained gracefully without crashing
            status_resp = self.client.get("/api/ml/status")
            self.assertEqual(status_resp.status_code, 200)
            self.assertEqual(status_resp.json()["status"], "not_trained")
            self.assertFalse(status_resp.json()["artifacts_available"])

            # Clusters endpoint raises HTTP 400 with helpful instruction
            clusters_resp = self.client.get("/api/ml/clusters")
            self.assertEqual(clusters_resp.status_code, 400)
            self.assertIn("not been trained yet", clusters_resp.json()["detail"])

    # =========================================================================
    # 8. Database Record Preservation & Isolation
    # =========================================================================

    def test_database_record_preservation_and_isolation(self):
        db = SessionLocal()
        try:
            initial_product_count = db.query(Product).count()
            initial_artisan_count = db.query(Artisan).count()

            # Verify baseline counts are preserved & expanded with verified real records
            self.assertGreaterEqual(initial_product_count, 2147)
            self.assertGreaterEqual(initial_artisan_count, 27)

            # Perform a temporary test creation and targeted deletion
            new_product = Product(
                artisan_id=1,
                name="Phase 7 QA Isolation Test Artifact",
                description="Temporary product created to verify database isolation and rollback.",
                category="Metal crafts",
                material="Bell Metal",
                dimensions="12x12 cm",
                material_cost=Decimal("120.0"),
                labour_cost=Decimal("180.0"),
                packaging_cost=Decimal("20.0"),
                suggested_price=Decimal("432.0"),
                quantity=3,
                location="Bastar, Chhattisgarh",
                language="Hindi",
                tags=["bastar", "dhokra", "qa_test"],
                is_synthetic=True,
            )
            db.add(new_product)
            db.commit()
            db.refresh(new_product)
            temp_id = new_product.id

            # Verify count increased by 1
            self.assertEqual(db.query(Product).count(), initial_product_count + 1)

            # Delete the test product
            db.delete(new_product)
            db.commit()

            # Confirm clean restoration to exact initial counts
            self.assertEqual(db.query(Product).count(), initial_product_count)
            self.assertEqual(db.query(Artisan).count(), initial_artisan_count)

        finally:
            db.close()


if __name__ == "__main__":
    unittest.main()

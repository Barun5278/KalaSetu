"""
Unit and integration test suite for Phase 6 Smart Cataloging endpoints.
Tests image upload validation, classical Pillow enhancement, catalog draft generation,
multilingual translation assistance, transparent pricing calculations, and regression compatibility.
"""

import io
import unittest
from unittest.mock import patch, AsyncMock
from decimal import Decimal
from PIL import Image
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.services.image_processor import image_processing_service
from backend.app.services.pricing_service import pricing_service
from backend.app.services.ai_provider import ai_provider_service, DeterministicDraftEngine


class TestPhase6SmartCataloging(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.created_files = []

    def tearDown(self):
        # Clean up any temporary files created during testing
        for path in self.created_files:
            try:
                if path.exists():
                    path.unlink()
            except Exception:
                pass

    def _create_dummy_image_bytes(self, format="JPEG", size=(200, 200), color=(180, 80, 50)) -> bytes:
        buf = io.BytesIO()
        img = Image.new("RGB", size, color=color)
        img.save(buf, format=format)
        return buf.getvalue()

    # ========================================================================
    # 1. Product Image Upload Tests
    # ========================================================================

    def test_upload_valid_jpeg_image(self):
        img_bytes = self._create_dummy_image_bytes(format="JPEG", size=(300, 200))
        response = self.client.post(
            "/api/cataloging/upload-image",
            files={"file": ("test_craft.jpg", img_bytes, "image/jpeg")},
        )
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertIn("filename", data)
        self.assertTrue(data["filename"].endswith(".jpg"))
        self.assertEqual(data["width"], 300)
        self.assertEqual(data["height"], 200)
        self.assertEqual(data["content_type"], "image/jpeg")
        self.assertTrue(data["relative_path"].startswith("uploads/products/"))

        # Mark for cleanup
        target_file = image_processing_service.upload_dir / data["filename"]
        self.created_files.append(target_file)

    def test_upload_invalid_mime_type(self):
        response = self.client.post(
            "/api/cataloging/upload-image",
            files={"file": ("document.txt", b"plain text data", "text/plain")},
        )
        self.assertEqual(response.status_code, 415)
        self.assertIn("Unsupported media type", response.json()["detail"])

    def test_upload_corrupt_image(self):
        corrupt_bytes = b"\xFF\xD8\xFF\xE0corrupt_payload_here_not_real_image"
        response = self.client.post(
            "/api/cataloging/upload-image",
            files={"file": ("corrupt.jpg", corrupt_bytes, "image/jpeg")},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("Invalid or corrupted", response.json()["detail"])

    def test_upload_oversized_file(self):
        # 6 MB dummy payload
        oversized_bytes = b"0" * (6 * 1024 * 1024)
        response = self.client.post(
            "/api/cataloging/upload-image",
            files={"file": ("huge.jpg", oversized_bytes, "image/jpeg")},
        )
        self.assertEqual(response.status_code, 413)
        self.assertIn("exceeds the 5 MB limit", response.json()["detail"])

    # ========================================================================
    # 2. Image Enhancement Tests
    # ========================================================================

    def test_enhance_image_success(self):
        # First upload an image
        img_bytes = self._create_dummy_image_bytes(format="JPEG", size=(400, 300))
        upload_resp = self.client.post(
            "/api/cataloging/upload-image",
            files={"file": ("sample_for_enhance.jpg", img_bytes, "image/jpeg")},
        )
        self.assertEqual(upload_resp.status_code, 201)
        upload_data = upload_resp.json()
        orig_file = image_processing_service.upload_dir / upload_data["filename"]
        self.created_files.append(orig_file)

        # Enhance the image
        enhance_resp = self.client.post(
            "/api/cataloging/enhance-image",
            json={"image_path": upload_data["relative_path"]},
        )
        self.assertEqual(enhance_resp.status_code, 200)
        enh_data = enhance_resp.json()

        self.assertIn("enhanced_path", enh_data)
        self.assertIn("operations_performed", enh_data)
        self.assertIn("original_dimensions", enh_data)
        self.assertIn("enhanced_dimensions", enh_data)
        self.assertNotEqual(enh_data["original_path"], enh_data["enhanced_path"])

        enh_file = image_processing_service.upload_dir / enh_data["enhanced_path"].split("/")[-1]
        self.created_files.append(enh_file)
        self.assertTrue(enh_file.exists())
        self.assertTrue(orig_file.exists())  # Original preserved!

    def test_enhance_image_not_found(self):
        response = self.client.post(
            "/api/cataloging/enhance-image",
            json={"image_path": "uploads/products/non_existent_file_99999.jpg"},
        )
        self.assertEqual(response.status_code, 404)

    def test_enhance_image_path_traversal_blocked(self):
        response = self.client.post(
            "/api/cataloging/enhance-image",
            json={"image_path": "../../secret.txt"},
        )
        # Directory traversal attempts are sanitized or caught
        self.assertIn(response.status_code, [400, 404])

    # ========================================================================
    # 3. Smart Catalog Text Generation Tests
    # ========================================================================

    def test_generate_description_deterministic_fallback(self):
        # Test without any external AI credentials (default state)
        payload = {
            "name": "Chanderi Silk Dupatta",
            "category": "Handloom textiles",
            "material": "Chanderi Silk & Zari",
            "dimensions": "2.5m x 0.9m",
            "location": "Chanderi, Madhya Pradesh",
            "artisan_notes": "Traditional hand-spun weave using fine silk warp and gold zari motifs.",
            "language": "English",
        }
        response = self.client.post("/api/cataloging/generate-description", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()

        self.assertIn("Chanderi Silk Dupatta", data["suggested_title"])
        self.assertIn("handcrafted within the handloom textiles tradition", data["suggested_description"].lower())
        self.assertIn("chanderi, madhya pradesh", data["suggested_description"].lower())
        self.assertIn("handmade", data["suggested_tags"])
        self.assertIn("chanderi", data["suggested_tags"])
        self.assertEqual(data["is_ai_generated"], False)
        self.assertEqual(data["provider_status"], "deterministic_fallback")
        self.assertEqual(data["model_used"], "deterministic-rules-engine-v1")

    def test_generate_description_with_mocked_ai(self):
        # Test when external AI provider succeeds
        mock_response = {
            "suggested_title": "Authentic Handwoven Chanderi Silk Stole",
            "suggested_description": "Exquisite silk stole handcrafted in Chanderi with traditional gold zari borders.",
            "suggested_tags": ["chanderi", "silk", "handloom", "zari"],
            "suggested_category": "Handloom textiles",
            "language": "English",
            "is_ai_generated": True,
            "provider_status": "configured",
            "model_used": "gemini-1.5-flash",
            "disclaimer": "AI-generated draft based on artisan inputs.",
        }

        with patch.object(ai_provider_service, "generate_catalog_draft", new_callable=AsyncMock) as mock_method:
            mock_method.return_value = mock_response
            response = self.client.post(
                "/api/cataloging/generate-description",
                json={"name": "Chanderi Silk", "category": "Handloom textiles"},
            )
            self.assertEqual(response.status_code, 200)
            data = response.json()
            self.assertEqual(data["suggested_title"], "Authentic Handwoven Chanderi Silk Stole")
            self.assertEqual(data["is_ai_generated"], True)
            self.assertEqual(data["provider_status"], "configured")

    # ========================================================================
    # 4. Multilingual Translation Tests
    # ========================================================================

    def test_translate_provider_unavailable(self):
        # Verify offline-first translation succeeds without any external API key
        payload = {
            "text": "Handcrafted brass idol made in Moradabad.",
            "source_language": "en",
            "target_language": "hi",
        }
        response = self.client.post("/api/cataloging/translate", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(bool(data["translated_text"]))
        self.assertEqual(data["provider_status"], "offline_nmt_ready")
        self.assertEqual(data["original_text"], payload["text"])

    def test_translate_same_language(self):
        payload = {
            "text": "Same language test string.",
            "source_language": "en",
            "target_language": "en",
        }
        response = self.client.post("/api/cataloging/translate", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["translated_text"], "Same language test string.")
        self.assertEqual(data["provider_status"], "offline_nmt_ready")

    def test_translate_unsupported_language_code(self):
        payload = {
            "text": "Hello world",
            "source_language": "en",
            "target_language": "xx_unsupported",
        }
        response = self.client.post("/api/cataloging/translate", json=payload)
        self.assertEqual(response.status_code, 400)
        self.assertIn("Unsupported target language", response.json()["detail"])

    def test_translate_mocked_success(self):
        mock_result = {
            "translated_text": "मुरादाबाद में बनी हस्तनिर्मित पीतल की मूर्ति।",
            "source_language": "en",
            "target_language": "hi",
            "provider_status": "configured",
            "message": "Successfully translated from English to Hindi via Gemini.",
        }

        with patch.object(ai_provider_service, "translate_text", new_callable=AsyncMock) as mock_method:
            mock_method.return_value = mock_result
            payload = {
                "text": "Handcrafted brass idol made in Moradabad.",
                "source_language": "en",
                "target_language": "hi",
            }
            response = self.client.post("/api/cataloging/translate", json=payload)
            self.assertEqual(response.status_code, 200)
            data = response.json()
            self.assertEqual(data["translated_text"], "मुरादाबाद में बनी हस्तनिर्मित पीतल की मूर्ति।")
            self.assertEqual(data["provider_status"], "configured")

    # ========================================================================
    # 5. Transparent Pricing Service Tests
    # ========================================================================

    def test_suggest_price_standard_calculation(self):
        # Base: 450 + 350 + 50 = 850
        # Margin: 35% -> 850 * 1.35 = 1147.50
        payload = {
            "material_cost": 450.0,
            "labour_cost": 350.0,
            "packaging_cost": 50.0,
            "margin_percentage": 35.0,
        }
        response = self.client.post("/api/cataloging/suggest-price", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["base_cost"], 850.0)
        self.assertEqual(data["suggested_price"], 1147.50)
        self.assertEqual(data["margin_amount"], 297.50)
        self.assertIn("Artisan Surplus", data["calculation_explanation"])
        self.assertIn("economic cost-plus reference", data["disclaimer"])

    def test_suggest_price_zero_margin(self):
        payload = {
            "material_cost": 200.0,
            "labour_cost": 100.0,
            "packaging_cost": 0.0,
            "margin_percentage": 0.0,
        }
        response = self.client.post("/api/cataloging/suggest-price", json=payload)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["base_cost"], 300.0)
        self.assertEqual(data["suggested_price"], 300.0)
        self.assertEqual(data["margin_amount"], 0.0)

    def test_suggest_price_negative_cost_rejected(self):
        payload = {
            "material_cost": -100.0,
            "labour_cost": 50.0,
            "packaging_cost": 10.0,
        }
        response = self.client.post("/api/cataloging/suggest-price", json=payload)
        self.assertEqual(response.status_code, 422)  # Pydantic ge=0 validation error

    def test_suggest_price_excessive_margin_rejected(self):
        payload = {
            "material_cost": 100.0,
            "labour_cost": 50.0,
            "packaging_cost": 10.0,
            "margin_percentage": 600.0,  # exceeds 500%
        }
        response = self.client.post("/api/cataloging/suggest-price", json=payload)
        self.assertEqual(response.status_code, 422)

    # ========================================================================
    # 6. Database Preservation & Creation Compatibility
    # ========================================================================

    def test_product_creation_with_uploaded_image_reference(self):
        # Verify an uploaded image path integrates directly with POST /api/products
        img_bytes = self._create_dummy_image_bytes(format="JPEG", size=(250, 250))
        upload_resp = self.client.post(
            "/api/cataloging/upload-image",
            files={"file": ("pottery.jpg", img_bytes, "image/jpeg")},
        )
        self.assertEqual(upload_resp.status_code, 201)
        upload_data = upload_resp.json()
        img_file = image_processing_service.upload_dir / upload_data["filename"]
        self.created_files.append(img_file)

        # Create product with this image
        create_payload = {
            "artisan_id": 1,
            "name": "Phase 6 Integration Terracotta Pot",
            "description": "Hand-turned terracotta clay pot with burnished finish.",
            "category": "Pottery and ceramics",
            "material": "River Clay",
            "dimensions": "20x20x25 cm",
            "material_cost": 150.0,
            "labour_cost": 250.0,
            "packaging_cost": 40.0,
            "suggested_price": 594.0,
            "quantity": 5,
            "location": "Khurja, Uttar Pradesh",
            "language": "Hindi",
            "tags": ["terracotta", "clay", "pottery"],
            "image_path": upload_data["relative_path"],
            "is_synthetic": False,
        }
        create_resp = self.client.post("/api/products", json=create_payload)
        self.assertEqual(create_resp.status_code, 201)
        created_id = create_resp.json()["id"]

        # Clean up created product
        del_resp = self.client.delete(f"/api/products/{created_id}")
        self.assertEqual(del_resp.status_code, 200)


if __name__ == "__main__":
    unittest.main()

"""
Comprehensive automated test suite for Phase 2:
Database, Product Models, Synthetic Dataset, and Product APIs.
Uses an isolated in-memory SQLite database so development data is completely safe.
"""

import unittest
from decimal import Decimal
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.database import Base, get_db
from backend.app.main import app
from backend.app.models import Artisan, Product

# Create isolated in-memory SQLite database for testing
TEST_DATABASE_URL = "sqlite:///:memory:"

test_engine = create_engine(
    TEST_DATABASE_URL,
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


class Phase2BackendTestSuite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Override dependency in FastAPI app
        app.dependency_overrides[get_db] = override_get_db
        # Create all tables on the in-memory test database
        Base.metadata.create_all(bind=test_engine)

    @classmethod
    def tearDownClass(cls):
        app.dependency_overrides.pop(get_db, None)
        Base.metadata.drop_all(bind=test_engine)

    def setUp(self):
        # Clear data between tests to ensure test isolation
        db = TestingSessionLocal()
        db.query(Product).delete()
        db.query(Artisan).delete()
        db.commit()
        db.close()

    # ------------------------------------------------------------------------
    # 1. Preserved Phase 1 Tests
    # ------------------------------------------------------------------------
    def test_preserved_phase1_root(self):
        response = client.get("/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertIn("project", data)
        self.assertEqual(data["status"], "online")
        self.assertIn("/docs", data["documentation"]["swagger_ui"])

    def test_preserved_phase1_health(self):
        response = client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "healthy")

    def test_preserved_docs(self):
        response = client.get("/docs")
        self.assertEqual(response.status_code, 200)

    # ------------------------------------------------------------------------
    # 2. Artisan Endpoints Tests
    # ------------------------------------------------------------------------
    def test_create_and_get_artisan(self):
        artisan_payload = {
            "name": "Rameshwar Kumbhar",
            "location": "Khurja, Uttar Pradesh",
            "preferred_language": "Hindi",
            "craft_specialty": "Pottery and ceramics",
            "contact_info": "+91-98765-43210",
            "is_synthetic": False,
        }
        create_res = client.post("/api/artisans", json=artisan_payload)
        self.assertEqual(create_res.status_code, 201)
        created_data = create_res.json()
        self.assertEqual(created_data["name"], artisan_payload["name"])
        self.assertIn("id", created_data)
        artisan_id = created_data["id"]

        # Retrieve artisan by ID
        get_res = client.get(f"/api/artisans/{artisan_id}")
        self.assertEqual(get_res.status_code, 200)
        detail_data = get_res.json()
        self.assertEqual(detail_data["id"], artisan_id)
        self.assertEqual(detail_data["craft_specialty"], "Pottery and ceramics")
        self.assertEqual(detail_data["products"], [])

    def test_get_nonexistent_artisan_returns_404(self):
        res = client.get("/api/artisans/999999")
        self.assertEqual(res.status_code, 404)
        self.assertIn("not found", res.json()["detail"].lower())

    # ------------------------------------------------------------------------
    # 3. Product Endpoints Tests
    # ------------------------------------------------------------------------
    def test_create_and_get_product(self):
        # First create an artisan
        artisan_res = client.post("/api/artisans", json={
            "name": "Bimla Devi",
            "location": "Madhubani, Bihar",
            "preferred_language": "Hindi",
            "craft_specialty": "Home decor",
            "contact_info": "bimla@demo.com",
        })
        artisan_id = artisan_res.json()["id"]

        product_payload = {
            "artisan_id": artisan_id,
            "name": "Madhubani Painted Fish Coaster",
            "description": "Handcrafted terracotta coaster with traditional fish motif.",
            "category": "Home decor",
            "material": "Terracotta & Natural Pigments",
            "dimensions": "10x10 cm",
            "material_cost": 50.00,
            "labour_cost": 120.00,
            "packaging_cost": 20.00,
            "suggested_price": 280.00,
            "quantity": 15,
            "location": "Madhubani, Bihar",
            "language": "Hindi",
            "tags": ["madhubani", "coaster", "folk-art"],
            "image_path": "assets/sample.jpg",
            "is_synthetic": False,
        }

        create_res = client.post("/api/products", json=product_payload)
        self.assertEqual(create_res.status_code, 201)
        created_product = create_res.json()
        self.assertEqual(created_product["name"], product_payload["name"])
        product_id = created_product["id"]

        # Retrieve single product
        get_res = client.get(f"/api/products/{product_id}")
        self.assertEqual(get_res.status_code, 200)
        self.assertEqual(get_res.json()["id"], product_id)

        # Check that artisan detail response now includes this product
        artisan_detail = client.get(f"/api/artisans/{artisan_id}").json()
        self.assertEqual(len(artisan_detail["products"]), 1)
        self.assertEqual(artisan_detail["products"][0]["id"], product_id)

    def test_create_product_missing_artisan_returns_404(self):
        product_payload = {
            "artisan_id": 999999,  # Does not exist
            "name": "Ghost Saree",
            "description": "Saree with no artisan.",
            "category": "Handloom textiles",
            "material": "Silk",
            "dimensions": "5m",
            "material_cost": 100.00,
            "labour_cost": 100.00,
            "packaging_cost": 10.00,
            "suggested_price": 300.00,
            "quantity": 1,
            "location": "Varanasi",
            "language": "Hindi",
            "tags": ["test"],
        }
        res = client.post("/api/products", json=product_payload)
        self.assertEqual(res.status_code, 404)
        self.assertIn("does not exist", res.json()["detail"].lower())

    def test_negative_price_and_cost_validation(self):
        # First create an artisan
        artisan_res = client.post("/api/artisans", json={
            "name": "Test Artisan",
            "location": "Test City",
            "preferred_language": "Hindi",
            "craft_specialty": "Metal crafts",
        })
        artisan_id = artisan_res.json()["id"]

        # Test negative suggested_price
        invalid_payload = {
            "artisan_id": artisan_id,
            "name": "Invalid Price Item",
            "description": "Item with negative pricing.",
            "category": "Metal crafts",
            "material": "Brass",
            "dimensions": "10 cm",
            "material_cost": 50.00,
            "labour_cost": 50.00,
            "packaging_cost": 10.00,
            "suggested_price": -150.00,  # Invalid negative price!
            "quantity": 5,
            "location": "Test City",
            "language": "English",
            "tags": ["test"],
        }
        res = client.post("/api/products", json=invalid_payload)
        self.assertEqual(res.status_code, 422)  # Pydantic validation error

        # Test negative labour_cost
        invalid_payload["suggested_price"] = 200.00
        invalid_payload["labour_cost"] = -50.00  # Invalid negative cost!
        res2 = client.post("/api/products", json=invalid_payload)
        self.assertEqual(res2.status_code, 422)

    def test_product_update_and_delete(self):
        # Create artisan
        artisan_res = client.post("/api/artisans", json={
            "name": "Abdul Latif",
            "location": "Moradabad, Uttar Pradesh",
            "preferred_language": "Hindi",
            "craft_specialty": "Metal crafts",
        })
        artisan_id = artisan_res.json()["id"]

        # Create product
        prod_res = client.post("/api/products", json={
            "artisan_id": artisan_id,
            "name": "Brass Diya",
            "description": "Classic peacock diya.",
            "category": "Metal crafts",
            "material": "Brass",
            "dimensions": "15 cm",
            "material_cost": 120.00,
            "labour_cost": 180.00,
            "packaging_cost": 25.00,
            "suggested_price": 450.00,
            "quantity": 10,
            "location": "Moradabad, Uttar Pradesh",
            "language": "Hindi",
            "tags": ["brass", "diya"],
        })
        prod_id = prod_res.json()["id"]

        # Update product price and quantity
        update_res = client.put(f"/api/products/{prod_id}", json={
            "suggested_price": 500.00,
            "quantity": 8,
        })
        self.assertEqual(update_res.status_code, 200)
        self.assertEqual(Decimal(str(update_res.json()["suggested_price"])), Decimal("500.00"))
        self.assertEqual(update_res.json()["quantity"], 8)

        # Delete product
        del_res = client.delete(f"/api/products/{prod_id}")
        self.assertEqual(del_res.status_code, 200)

        # Verify deletion returns 404
        get_res = client.get(f"/api/products/{prod_id}")
        self.assertEqual(get_res.status_code, 404)

    # ------------------------------------------------------------------------
    # 4. Filtering and Pagination Tests
    # ------------------------------------------------------------------------
    def test_product_filtering_and_pagination(self):
        # Create artisan
        artisan_res = client.post("/api/artisans", json={
            "name": "Kavita Sahu",
            "location": "Raghurajpur, Odisha",
            "preferred_language": "Odia",
            "craft_specialty": "Home decor",
        })
        artisan_id = artisan_res.json()["id"]

        # Insert 15 items across 2 categories
        for i in range(10):
            client.post("/api/products", json={
                "artisan_id": artisan_id,
                "name": f"Pattachitra Scroll {i+1}",
                "description": "Hand painted palm leaf scroll.",
                "category": "Home decor",
                "material": "Palm Leaf",
                "dimensions": "30x10 cm",
                "material_cost": 100,
                "labour_cost": 200,
                "packaging_cost": 20,
                "suggested_price": 450,
                "quantity": 5,
                "location": "Raghurajpur, Odisha",
                "language": "Odia",
                "tags": ["pattachitra"],
            })

        for i in range(5):
            client.post("/api/products", json={
                "artisan_id": artisan_id,
                "name": f"Bamboo Basket {i+1}",
                "description": "Handwoven bamboo storage basket.",
                "category": "Bamboo and natural-fibre products",
                "material": "Bamboo",
                "dimensions": "20x20 cm",
                "material_cost": 50,
                "labour_cost": 100,
                "packaging_cost": 10,
                "suggested_price": 220,
                "quantity": 8,
                "location": "Barpeta, Assam",
                "language": "Assamese",
                "tags": ["bamboo"],
            })

        # Test pagination (page 1, page_size 5)
        page1 = client.get("/api/products?page=1&page_size=5").json()
        self.assertEqual(page1["total"], 15)
        self.assertEqual(len(page1["items"]), 5)
        self.assertEqual(page1["page"], 1)
        self.assertEqual(page1["page_size"], 5)
        self.assertEqual(page1["total_pages"], 3)

        # Test Category Filter
        cat_filtered = client.get("/api/products?category=Bamboo").json()
        self.assertEqual(cat_filtered["total"], 5)
        for item in cat_filtered["items"]:
            self.assertIn("Bamboo", item["category"])

        # Test Location Filter
        loc_filtered = client.get("/api/products?location=Odisha").json()
        self.assertEqual(loc_filtered["total"], 10)


if __name__ == "__main__":
    unittest.main()

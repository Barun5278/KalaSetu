"""
Unit tests for Phase 1 endpoints using FastAPI TestClient.
"""

from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "project" in data
    assert data["status"] == "online"
    assert "/docs" in data["documentation"]["swagger_ui"]
    print(" Root endpoint test passed!")


def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "Artisan Market Linkage" in data["message"]
    print(" Health check endpoint test passed!")


def test_docs_accessible():
    response = client.get("/docs")
    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    print(" Swagger UI docs endpoint test passed!")


def test_openapi_schema():
    response = client.get("/openapi.json")
    assert response.status_code == 200
    schema = response.json()
    assert schema["info"]["title"] == "Artisan Market Linkage & Smart Cataloging API"
    assert "/api/health" in schema["paths"]
    print(" OpenAPI schema endpoint test passed!")


if __name__ == "__main__":
    test_read_root()
    test_health_check()
    test_docs_accessible()
    test_openapi_schema()
    print("\nAll Phase 1 automated tests succeeded successfully!")

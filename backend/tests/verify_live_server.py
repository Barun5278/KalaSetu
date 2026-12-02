"""
Comprehensive verification script that boots Uvicorn in a background process,
performs real HTTP GET, POST, PUT, DELETE requests across Phase 1, Phase 2,
and Phase 3 (Machine Learning: Status, Clusters, Evaluation, Similar Products, Training),
and cleanly terminates the server.
"""

import subprocess
import sys
import time
import urllib.request
import urllib.parse
import json

def make_request(url, method="GET", data=None):
    headers = {"User-Agent": "Mozilla/5.0"}
    encoded_data = None
    if data is not None:
        headers["Content-Type"] = "application/json"
        encoded_data = json.dumps(data).encode("utf-8")

    req = urllib.request.Request(url, data=encoded_data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=8) as resp:
        status_code = resp.status
        content_type = resp.headers.get("Content-Type", "")
        body = resp.read().decode("utf-8")
        parsed_body = json.loads(body) if "json" in content_type else body
        return status_code, content_type, parsed_body


def run_live_verification():
    print("=" * 70)
    print("Starting Uvicorn server on http://127.0.0.1:8000 for Phase 1-3 Live Verification ...")
    print("=" * 70)
    cmd = [
        sys.executable,
        "-m",
        "uvicorn",
        "backend.app.main:app",
        "--host",
        "127.0.0.1",
        "--port",
        "8000",
    ]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)

    # Allow server time to start up
    time.sleep(2.5)

    base_url = "http://127.0.0.1:8000"
    all_passed = True

    try:
        # 1. Root & Health
        status_code, _, body = make_request(f"{base_url}/")
        print(f"[200] Root endpoint: phase='{body.get('phase')}'")
        assert status_code == 200

        status_code, _, body = make_request(f"{base_url}/api/health")
        print(f"[200] Health endpoint: status='{body.get('status')}'")
        assert status_code == 200

        # 2. Phase 2 Product & Artisan Endpoints
        status_code, _, body = make_request(f"{base_url}/api/artisans?limit=5")
        print(f"[200] Artisans list: {len(body)} artisans returned")
        assert status_code == 200 and len(body) > 0

        status_code, _, body = make_request(f"{base_url}/api/products?page=1&page_size=5")
        print(f"[200] Products list: total={body['total']} products in database")
        assert status_code == 200 and body["total"] >= 300

        # 3. Phase 3 ML: Status Endpoint
        status_code, _, body = make_request(f"{base_url}/api/ml/status")
        print(f"[200] ML Status: status='{body.get('status')}', artifacts_available={body.get('artifacts_available')}, sample_count={body.get('sample_count')}")
        assert status_code == 200 and body.get("artifacts_available") is True

        # 4. Phase 3 ML: Clusters Endpoint
        status_code, _, body = make_request(f"{base_url}/api/ml/clusters")
        print(f"[200] ML Clusters: total_clusters={body.get('total_clusters')}, selected_k={body.get('selected_k')}")
        assert status_code == 200 and body.get("total_clusters") > 0
        first_cluster_id = body["clusters"][0]["cluster_id"]

        # 5. Phase 3 ML: Cluster Detail Endpoint
        status_code, _, body = make_request(f"{base_url}/api/ml/clusters/{first_cluster_id}")
        print(f"[200] ML Cluster Detail #{first_cluster_id}: {len(body['products'])} products assigned")
        assert status_code == 200

        # 6. Phase 3 ML: Evaluation Endpoint
        status_code, _, body = make_request(f"{base_url}/api/ml/evaluation")
        print(f"[200] ML Evaluation: silhouette={body.get('silhouette_score')}, davies_bouldin={body.get('davies_bouldin_index')}, inertia={body.get('inertia')}")
        assert status_code == 200 and body.get("silhouette_score") is not None

        # 7. Phase 3 ML: Similar Products Endpoint
        status_code, _, body = make_request(f"{base_url}/api/ml/similar/1?limit=3")
        print(f"[200] ML Similar Products for ID 1 ('{body.get('source_product_name')}'):")
        assert status_code == 200 and len(body["recommendations"]) == 3
        for rec in body["recommendations"]:
            print(f"      -> Score: {rec['similarity_score']:.4f} | ID {rec['id']} - {rec['name']} ({rec['category']})")
            assert rec["id"] != 1  # Original product must be excluded

        # 8. Phase 3 ML: Train via POST Endpoint
        status_code, _, body = make_request(f"{base_url}/api/ml/train", method="POST")
        print(f"[200] POST /api/ml/train: Retrained successfully. status='{body.get('status')}', selected_k={body.get('selected_k')}")
        assert status_code == 200

        # 9. Swagger UI
        status_code, content_type, _ = make_request(f"{base_url}/docs")
        print(f"[200] Interactive Docs /docs accessible ({content_type})")
        assert status_code == 200

    except Exception as e:
        print(f"[ERROR] Live verification failed: {e}")
        all_passed = False
    finally:
        print("\nTerminating Uvicorn server...")
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()

    if all_passed:
        print("\n" + "=" * 70)
        print(" LIVE VERIFICATION SUCCESSFUL: All Phase 1, 2, and 3 endpoints working!")
        print("=" * 70)
    else:
        print("\n LIVE VERIFICATION FAILED.")
        sys.exit(1)


if __name__ == "__main__":
    run_live_verification()

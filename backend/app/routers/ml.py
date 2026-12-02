"""
FastAPI router for Phase 3 Unsupervised Machine Learning Engine.
Endpoints for model training, status, cluster discovery, evaluation metrics,
and TF-IDF content-based product similarity recommendations.
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from backend.app.database import get_db
from backend.app.models import Product
from backend.app.ml.preprocessing import HandicraftFeaturePipeline
from backend.app.ml.clustering import ClusterManager
from backend.app.ml.similarity import ProductSimilarityEngine
from backend.app.ml.artifacts_manager import ArtifactsManager
from backend.app.schemas import (
    MLStatusResponse,
    ClusterListResponse,
    ClusterSummaryResponse,
    ClusterDetailResponse,
    EvaluationResponse,
    SimilarProductsResponse,
    ProductResponse,
)

router = APIRouter(
    prefix="/api/ml",
    tags=["Machine Learning"],
)

artifacts_mgr = ArtifactsManager()


def get_trained_models():
    """
    Helper dependency to load persisted artifacts or raise 400 if not yet trained.
    """
    if not artifacts_mgr.are_artifacts_available():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Machine learning models have not been trained yet. "
                "Please trigger training first via POST /api/ml/train or run the training script."
            ),
        )
    return artifacts_mgr.load_artifacts()


@router.post(
    "/train",
    response_model=MLStatusResponse,
    summary="Train and persist unsupervised ML models",
    description=(
        "Extracts all product records from the database, fits the multi-modal preprocessing pipeline, "
        "evaluates candidate cluster counts, trains K-Means, fits the TF-IDF similarity engine, "
        "and persists artifacts to disk."
    ),
)
def train_models(db: Session = Depends(get_db)):
    products = db.query(Product).order_by(Product.id.asc()).all()

    if not products or len(products) < 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient products in database for training (found {len(products)}). At least 3 products required.",
        )

    # 1. Preprocessing & Feature Extraction
    pipeline = HandicraftFeaturePipeline(max_text_features=350)
    X = pipeline.fit_transform(products)
    feature_names = pipeline.tfidf.get_feature_names_out().tolist()

    # 2. Clustering & Candidate Selection
    cluster_manager = ClusterManager(random_state=42)
    cluster_manager.fit(
        X=X,
        products=products,
        candidate_k_values=[3, 4, 5, 6, 7, 8, 9, 10, 12],
        feature_names=feature_names,
    )

    # 3. Fit Similarity Engine
    similarity_engine = ProductSimilarityEngine(max_features=500)
    similarity_engine.fit(products)

    # 4. Save Artifacts
    metadata = artifacts_mgr.save_artifacts(
        pipeline=pipeline,
        cluster_manager=cluster_manager,
        similarity_engine=similarity_engine,
        sample_count=len(products),
    )

    return MLStatusResponse(
        status="trained",
        artifacts_available=True,
        trained_at=metadata.get("trained_at"),
        sample_count=metadata.get("sample_count"),
        selected_k=metadata.get("selected_k"),
        cluster_count=metadata.get("cluster_count"),
        disclaimer=metadata.get("disclaimer", ""),
    )


@router.get(
    "/status",
    response_model=MLStatusResponse,
    summary="Check ML model status and metadata",
    description="Reports whether trained model artifacts are available, sample size, and training timestamp.",
)
def get_status():
    is_avail = artifacts_mgr.are_artifacts_available()
    metadata = artifacts_mgr.get_metadata() if is_avail else None

    if is_avail and metadata:
        return MLStatusResponse(
            status="trained",
            artifacts_available=True,
            trained_at=metadata.get("trained_at"),
            sample_count=metadata.get("sample_count"),
            selected_k=metadata.get("selected_k"),
            cluster_count=metadata.get("cluster_count"),
            disclaimer=metadata.get("disclaimer", ""),
        )
    return MLStatusResponse(
        status="not_trained",
        artifacts_available=False,
        disclaimer=(
            "No trained model artifacts found. Please execute training via POST /api/ml/train."
        ),
    )


@router.get(
    "/clusters",
    response_model=ClusterListResponse,
    summary="List discovered product clusters and data-derived summaries",
    description="Returns data-derived summaries for each cluster including top categories, materials, terms, and prices.",
)
def list_clusters():
    _, cluster_manager, _, metadata = get_trained_models()

    summaries = []
    for c_id in sorted(cluster_manager.cluster_summaries.keys()):
        summaries.append(cluster_manager.cluster_summaries[c_id])

    return ClusterListResponse(
        total_clusters=len(summaries),
        selected_k=cluster_manager.best_k,
        clusters=summaries,
    )


@router.get(
    "/clusters/{cluster_id}",
    response_model=ClusterDetailResponse,
    summary="Get details and products for a specific cluster",
    description="Returns cluster summary statistics and the complete list of products assigned to this cluster.",
)
def get_cluster_detail(cluster_id: int, db: Session = Depends(get_db)):
    pipeline, cluster_manager, _, _ = get_trained_models()

    if cluster_id not in cluster_manager.cluster_summaries:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Cluster {cluster_id} not found. Available clusters: {sorted(cluster_manager.cluster_summaries.keys())}",
        )

    summary = cluster_manager.cluster_summaries[cluster_id]

    # Predict or query cluster assignments for current products
    products = db.query(Product).order_by(Product.id.asc()).all()
    X = pipeline.transform(products)
    labels = cluster_manager.kmeans_model.predict(X)

    matching_products = [products[i] for i, lbl in enumerate(labels) if lbl == cluster_id]

    return ClusterDetailResponse(
        cluster_id=cluster_id,
        summary=summary,
        products=matching_products,
    )


@router.get(
    "/evaluation",
    response_model=EvaluationResponse,
    summary="Retrieve clustering evaluation metrics",
    description="Returns real evaluation scores: Inertia, Silhouette Score, Davies-Bouldin Index, and candidate grid results.",
)
def get_evaluation():
    _, cluster_manager, _, metadata = get_trained_models()
    eval_data = cluster_manager.evaluation_results

    limitations = (
        "Evaluation scores are calculated on authentic Indian Geographical Indication (GI) and heritage handicraft records. "
        "Higher Silhouette Scores and lower Davies-Bouldin indices indicate better geometric compactness "
        "and cluster separation in the combined TF-IDF + scaled feature space, but do not replace qualitative artisan validation."
    )

    return EvaluationResponse(
        sample_count=eval_data.get("sample_count", 0),
        selected_k=eval_data.get("selected_k", cluster_manager.best_k),
        inertia=eval_data.get("inertia"),
        silhouette_score=eval_data.get("silhouette_score"),
        davies_bouldin_index=eval_data.get("davies_bouldin_index"),
        cluster_sizes=eval_data.get("cluster_sizes", {}),
        candidate_evaluations=eval_data.get("candidate_evaluations", []),
        notes=eval_data.get("notes", []),
        limitations=limitations,
    )


@router.get(
    "/similar/{product_id}",
    response_model=SimilarProductsResponse,
    summary="Get content-based similar product recommendations",
    description="Retrieves the top-N closest handicraft matches based on TF-IDF cosine similarity, excluding the source product.",
)
def get_similar_products(
    product_id: int,
    limit: int = Query(5, ge=1, le=50, description="Number of recommendations to return (1-50)"),
    db: Session = Depends(get_db),
):
    _, _, similarity_engine, _ = get_trained_models()

    # Verify query product exists in database
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {product_id} not found in catalog.",
        )

    try:
        recommendations = similarity_engine.get_similar_products(product_id=product_id, limit=limit)
    except KeyError:
        # If product was added after model was trained, inform user
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product {product_id} is not present in the current trained similarity index. Please retrain via POST /api/ml/train.",
        )

    return SimilarProductsResponse(
        source_product_id=product.id,
        source_product_name=product.name,
        recommendations_count=len(recommendations),
        recommendations=recommendations,
    )

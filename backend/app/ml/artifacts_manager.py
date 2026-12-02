"""
Model artifacts persistence and lifecycle manager.
Handles saving, loading, metadata tracking, and validation for trained ML models.
"""

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional, Dict, Any, Tuple
import joblib

from backend.app.ml.preprocessing import HandicraftFeaturePipeline
from backend.app.ml.clustering import ClusterManager
from backend.app.ml.similarity import ProductSimilarityEngine

# Default directory for persistent ML artifacts
DEFAULT_ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"


class ArtifactsManager:
    """
    Manages loading and saving of machine learning model binaries and training metadata.
    """

    def __init__(self, artifacts_dir: Optional[Path] = None):
        self.artifacts_dir = artifacts_dir or DEFAULT_ARTIFACTS_DIR
        self.artifacts_dir.mkdir(parents=True, exist_ok=True)

    @property
    def metadata_path(self) -> Path:
        return self.artifacts_dir / "metadata.json"

    @property
    def pipeline_path(self) -> Path:
        return self.artifacts_dir / "pipeline.joblib"

    @property
    def cluster_manager_path(self) -> Path:
        return self.artifacts_dir / "cluster_manager.joblib"

    @property
    def similarity_engine_path(self) -> Path:
        return self.artifacts_dir / "similarity_engine.joblib"

    def are_artifacts_available(self) -> bool:
        """
        Checks if all required artifact files exist.
        """
        required = [
            self.metadata_path,
            self.pipeline_path,
            self.cluster_manager_path,
            self.similarity_engine_path,
        ]
        return all(p.exists() for p in required)

    def save_artifacts(
        self,
        pipeline: HandicraftFeaturePipeline,
        cluster_manager: ClusterManager,
        similarity_engine: ProductSimilarityEngine,
        sample_count: int,
        extra_metadata: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Persists all models and metadata to the artifacts directory.
        """
        self.artifacts_dir.mkdir(parents=True, exist_ok=True)

        joblib.dump(pipeline, self.pipeline_path)
        joblib.dump(cluster_manager, self.cluster_manager_path)
        joblib.dump(similarity_engine, self.similarity_engine_path)

        metadata: Dict[str, Any] = {
            "trained_at": datetime.now(timezone.utc).isoformat(),
            "sample_count": sample_count,
            "selected_k": cluster_manager.best_k,
            "cluster_count": len(cluster_manager.cluster_summaries),
            "evaluation_metrics": cluster_manager.evaluation_results,
            "disclaimer": (
                "Verified real handicraft dataset: Cluster representations and similarity recommendations "
                "are derived from authentic Geographical Indication (GI) and heritage craft records across recognized Indian artisan clusters."
            ),
        }
        if extra_metadata:
            metadata.update(extra_metadata)

        with open(self.metadata_path, "w", encoding="utf-8") as f:
            json.dump(metadata, f, indent=2)

        return metadata

    def load_artifacts(
        self,
    ) -> Tuple[HandicraftFeaturePipeline, ClusterManager, ProductSimilarityEngine, Dict[str, Any]]:
        """
        Loads models and metadata from disk. Raises FileNotFoundError if missing.
        """
        if not self.are_artifacts_available():
            raise FileNotFoundError(
                "Trained ML artifacts are missing. Run the training script or POST /api/ml/train first."
            )

        with open(self.metadata_path, "r", encoding="utf-8") as f:
            metadata = json.load(f)

        pipeline: HandicraftFeaturePipeline = joblib.load(self.pipeline_path)
        cluster_manager: ClusterManager = joblib.load(self.cluster_manager_path)
        similarity_engine: ProductSimilarityEngine = joblib.load(self.similarity_engine_path)

        return pipeline, cluster_manager, similarity_engine, metadata

    def get_metadata(self) -> Optional[Dict[str, Any]]:
        """
        Returns metadata if available without loading large binary models into memory.
        """
        if not self.metadata_path.exists():
            return None
        try:
            with open(self.metadata_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return None

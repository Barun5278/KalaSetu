"""
Model artifacts persistence and lifecycle manager.
Handles saving, loading, metadata tracking, and validation for trained ML models.
"""

import json
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional, Dict, Any, Tuple
import joblib

from backend.app.ml.preprocessing import HandicraftFeaturePipeline
from backend.app.ml.clustering import ClusterManager
from backend.app.ml.similarity import ProductSimilarityEngine

# Default directory for persistent ML artifacts
DEFAULT_ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"

# Process-wide mtime-validated in-memory cache so /api/ml/* does not re-deserialize .joblib per request
_ARTIFACTS_CACHE_LOCK = threading.Lock()
_ARTIFACTS_CACHE: Dict[str, Tuple[Tuple[int, ...], Tuple[Any, ...]]] = {}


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
                "Unsupervised cluster representations and similarity recommendations are derived from 2,147 real-world Indian handicraft records "
                "(1,818 verified from TRIFED Tribes India & KSHDC Cauvery Emporium + 329 partially verified including the 324 curated heritage seed), "
                "with 493 entries matched against the IP India Part A GI Registry."
            ),
        }
        if extra_metadata:
            metadata.update(extra_metadata)

        with open(self.metadata_path, "w", encoding="utf-8") as f:
            json.dump(metadata, f, indent=2)

        # Refresh in-memory cache immediately after saving
        cache_key = str(self.artifacts_dir.resolve())
        mtimes = self._artifact_mtimes()
        with _ARTIFACTS_CACHE_LOCK:
            _ARTIFACTS_CACHE[cache_key] = (
                mtimes,
                (pipeline, cluster_manager, similarity_engine, metadata),
            )

        return metadata

    def _artifact_mtimes(self) -> Tuple[int, ...]:
        paths = [
            self.metadata_path,
            self.pipeline_path,
            self.cluster_manager_path,
            self.similarity_engine_path,
        ]
        return tuple(p.stat().st_mtime_ns for p in paths)

    def load_artifacts(
        self,
    ) -> Tuple[HandicraftFeaturePipeline, ClusterManager, ProductSimilarityEngine, Dict[str, Any]]:
        """
        Loads models and metadata using an mtime-invalidated in-memory cache.
        Raises FileNotFoundError if artifacts are missing.
        """
        if not self.are_artifacts_available():
            raise FileNotFoundError(
                "Trained ML artifacts are missing. Run the training script or POST /api/ml/train first."
            )

        cache_key = str(self.artifacts_dir.resolve())
        current_mtimes = self._artifact_mtimes()

        with _ARTIFACTS_CACHE_LOCK:
            cached = _ARTIFACTS_CACHE.get(cache_key)
            if cached and cached[0] == current_mtimes:
                return cached[1]

        with open(self.metadata_path, "r", encoding="utf-8") as f:
            metadata = json.load(f)

        pipeline: HandicraftFeaturePipeline = joblib.load(self.pipeline_path)
        cluster_manager: ClusterManager = joblib.load(self.cluster_manager_path)
        similarity_engine: ProductSimilarityEngine = joblib.load(self.similarity_engine_path)

        bundle = (pipeline, cluster_manager, similarity_engine, metadata)
        with _ARTIFACTS_CACHE_LOCK:
            _ARTIFACTS_CACHE[cache_key] = (self._artifact_mtimes(), bundle)

        return bundle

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

"""
Evaluation metrics calculation for unsupervised clustering models.
Computes real, data-derived metrics: Inertia, Silhouette Score, Davies-Bouldin Index,
and cluster-size distributions with robust error and edge-case handling.
"""

from typing import Dict, Any, List, Optional
import numpy as np
from sklearn.metrics import silhouette_score, davies_bouldin_score


def evaluate_clustering(
    X: np.ndarray,
    labels: np.ndarray,
    inertia: Optional[float] = None,
) -> Dict[str, Any]:
    """
    Evaluates clustering quality across the dataset and returns a structured dictionary of metrics.
    Gracefully handles edge cases such as small sample sizes or degenerate cluster counts.
    """
    n_samples = len(X)
    unique_labels = np.unique(labels)
    # Ignore noise cluster (-1 from DBSCAN) for core metric calculation if present
    valid_labels = [lbl for lbl in unique_labels if lbl != -1]
    n_clusters = len(valid_labels)

    # Compute cluster size distribution
    cluster_sizes = {}
    for lbl in unique_labels:
        key = "noise" if lbl == -1 else f"cluster_{int(lbl)}"
        cluster_sizes[key] = int(np.sum(labels == lbl))

    metrics: Dict[str, Any] = {
        "sample_count": n_samples,
        "cluster_count": n_clusters,
        "cluster_sizes": cluster_sizes,
        "inertia": float(round(inertia, 4)) if inertia is not None else None,
        "silhouette_score": None,
        "davies_bouldin_index": None,
        "notes": [],
    }

    # Silhouette and Davies-Bouldin are mathematically valid only when 2 <= n_clusters <= n_samples - 1
    if n_clusters < 2:
        metrics["notes"].append(
            "Silhouette and Davies-Bouldin scores require at least 2 distinct clusters."
        )
        return metrics

    if n_samples <= n_clusters:
        metrics["notes"].append(
            "Sample count must strictly exceed cluster count to compute separation metrics."
        )
        return metrics

    # Filter out noise points for score calculation if evaluating DBSCAN
    if -1 in unique_labels:
        mask = labels != -1
        if np.sum(mask) <= n_clusters:
            metrics["notes"].append("Insufficient non-noise points to calculate scores.")
            return metrics
        eval_X = X[mask]
        eval_labels = labels[mask]
    else:
        eval_X = X
        eval_labels = labels

    # Compute Silhouette Score
    try:
        # If dataset is very large, sample_size can be used; for our 324+ items full computation is fast and exact
        sil_val = float(silhouette_score(eval_X, eval_labels, metric="euclidean"))
        metrics["silhouette_score"] = round(sil_val, 4)
    except Exception as e:
        metrics["notes"].append(f"Silhouette calculation exception: {str(e)}")

    # Compute Davies-Bouldin Index (lower is better, indicating denser and better separated clusters)
    try:
        db_val = float(davies_bouldin_score(eval_X, eval_labels))
        metrics["davies_bouldin_index"] = round(db_val, 4)
    except Exception as e:
        metrics["notes"].append(f"Davies-Bouldin calculation exception: {str(e)}")

    return metrics

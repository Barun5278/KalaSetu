"""
Unsupervised clustering algorithms (K-Means and exploratory DBSCAN)
with candidate k search, model evaluation, and data-derived cluster summaries.
"""

from collections import Counter
from typing import List, Dict, Any, Tuple, Optional
import numpy as np
from sklearn.cluster import KMeans, DBSCAN
from sklearn.metrics import silhouette_score, davies_bouldin_score

from backend.app.ml.evaluation import evaluate_clustering


class ClusterManager:
    """
    Manages training of K-Means clustering, candidate k evaluation,
    cluster summary generation, and optional exploratory DBSCAN.
    """

    def __init__(self, random_state: int = 42):
        self.random_state = random_state
        self.best_k: Optional[int] = None
        self.kmeans_model: Optional[KMeans] = None
        self.candidate_scores: List[Dict[str, Any]] = []
        self.evaluation_results: Dict[str, Any] = {}
        self.cluster_summaries: Dict[int, Dict[str, Any]] = {}
        self.is_trained: bool = False

    def select_best_k(
        self, X: np.ndarray, candidate_k_values: Optional[List[int]] = None
    ) -> Tuple[int, List[Dict[str, Any]]]:
        """
        Evaluates candidate cluster counts using Silhouette Score and Davies-Bouldin index.
        Returns the chosen k and the candidate evaluation metrics.
        """
        n_samples = len(X)
        if candidate_k_values is None:
            # Candidate values suitable for diverse craft categories
            candidate_k_values = [3, 4, 5, 6, 7, 8, 9, 10, 12]

        # Filter candidate k to ensure 2 <= k < distinct samples
        n_distinct = len(np.unique(X, axis=0))
        valid_candidates = [k for k in candidate_k_values if 2 <= k < n_distinct]
        if not valid_candidates:
            # Fallback for small or repetitive datasets
            fallback_k = min(3, max(2, n_distinct - 1)) if n_distinct > 2 else 2
            valid_candidates = [fallback_k]

        candidates_metrics = []
        best_k = valid_candidates[0]
        best_score = -1.0

        for k in valid_candidates:
            km = KMeans(n_clusters=k, random_state=self.random_state, n_init=10)
            labels = km.fit_predict(X)

            sil = float(silhouette_score(X, labels))
            db = float(davies_bouldin_score(X, labels))
            inertia = float(km.inertia_)

            metric_entry = {
                "k": k,
                "silhouette_score": round(sil, 4),
                "davies_bouldin_index": round(db, 4),
                "inertia": round(inertia, 4),
            }
            candidates_metrics.append(metric_entry)

            # Maximize silhouette score
            if sil > best_score:
                best_score = sil
                best_k = k

        return best_k, candidates_metrics

    def fit(
        self,
        X: np.ndarray,
        products: List[Any],
        k: Optional[int] = None,
        candidate_k_values: Optional[List[int]] = None,
        feature_names: Optional[List[str]] = None,
    ):
        """
        Trains K-Means on the feature matrix X and generates data-derived cluster summaries.
        """
        if len(X) == 0:
            raise ValueError("Feature matrix X cannot be empty.")

        # 1. Select optimal k if not explicitly specified
        if k is None:
            self.best_k, self.candidate_scores = self.select_best_k(X, candidate_k_values)
        else:
            self.best_k = k
            self.candidate_scores = []

        # 2. Train the selected K-Means model
        self.kmeans_model = KMeans(
            n_clusters=self.best_k,
            random_state=self.random_state,
            n_init=15,
            max_iter=300,
        )
        labels = self.kmeans_model.fit_predict(X)

        # 3. Calculate full evaluation metrics
        self.evaluation_results = evaluate_clustering(
            X=X,
            labels=labels,
            inertia=self.kmeans_model.inertia_,
        )
        self.evaluation_results["selected_k"] = self.best_k
        self.evaluation_results["candidate_evaluations"] = self.candidate_scores

        # 4. Generate data-derived cluster summaries
        self.cluster_summaries = self.generate_cluster_summaries(
            labels=labels,
            products=products,
            feature_names=feature_names,
        )

        self.is_trained = True
        return self

    def generate_cluster_summaries(
        self,
        labels: np.ndarray,
        products: List[Any],
        feature_names: Optional[List[str]] = None,
    ) -> Dict[int, Dict[str, Any]]:
        """
        Derives descriptive characteristics for each cluster directly from the actual assigned products.
        """
        clusters: Dict[int, Dict[str, Any]] = {}
        unique_labels = sorted(set(labels))

        for cluster_id in unique_labels:
            indices = np.where(labels == cluster_id)[0]
            cluster_products = [products[i] for i in indices]

            # Extract fields safely whether product is dict or ORM object
            categories = []
            materials = []
            locations = []
            prices = []
            sample_items = []

            for p in cluster_products:
                cat = p.get("category") if isinstance(p, dict) else getattr(p, "category", "")
                mat = p.get("material") if isinstance(p, dict) else getattr(p, "material", "")
                loc = p.get("location") if isinstance(p, dict) else getattr(p, "location", "")
                name = p.get("name") if isinstance(p, dict) else getattr(p, "name", "")
                pid = p.get("id") if isinstance(p, dict) else getattr(p, "id", None)
                price_val = p.get("suggested_price") if isinstance(p, dict) else getattr(p, "suggested_price", 0.0)

                if cat:
                    categories.append(cat)
                if mat:
                    materials.append(mat)
                if loc:
                    locations.append(loc)
                try:
                    prices.append(float(price_val))
                except (ValueError, TypeError):
                    pass

                sample_items.append({
                    "id": pid,
                    "name": name,
                    "category": cat,
                    "suggested_price": float(price_val) if price_val is not None else 0.0,
                })

            cat_counts = Counter(categories).most_common(3)
            mat_counts = Counter(materials).most_common(3)
            loc_counts = Counter(locations).most_common(3)

            avg_price = round(float(np.mean(prices)), 2) if prices else 0.0
            min_price = round(float(np.min(prices)), 2) if prices else 0.0
            max_price = round(float(np.max(prices)), 2) if prices else 0.0

            # Derive representative craft keywords
            top_words = []
            if feature_names and self.kmeans_model is not None and cluster_id != -1:
                # Top coordinates in cluster centroid
                centroid = self.kmeans_model.cluster_centers_[cluster_id]
                top_indices = np.argsort(centroid)[::-1][:6]
                top_words = [feature_names[idx] for idx in top_indices if idx < len(feature_names)]

            clusters[int(cluster_id)] = {
                "cluster_id": int(cluster_id),
                "product_count": len(cluster_products),
                "top_categories": [{"category": c, "count": cnt} for c, cnt in cat_counts],
                "top_materials": [{"material": m, "count": cnt} for m, cnt in mat_counts],
                "top_locations": [{"location": l, "count": cnt} for l, cnt in loc_counts],
                "top_terms": top_words,
                "price_statistics": {
                    "average": avg_price,
                    "min": min_price,
                    "max": max_price,
                },
                "representative_samples": sample_items[:5],  # top 5 sample products
            }

        return clusters

    def run_exploratory_dbscan(
        self, X: np.ndarray, eps: float = 0.45, min_samples: int = 4
    ) -> Dict[str, Any]:
        """
        Optional exploratory density-based clustering using DBSCAN.
        Correctly detects clusters and marks sparse points as noise (-1).
        """
        dbscan = DBSCAN(eps=eps, min_samples=min_samples, metric="euclidean")
        labels = dbscan.fit_predict(X)

        n_clusters = len(set(labels)) - (1 if -1 in labels else 0)
        n_noise = int(np.sum(labels == -1))

        cluster_counts = {}
        for lbl in set(labels):
            key = "noise" if lbl == -1 else f"cluster_{lbl}"
            cluster_counts[key] = int(np.sum(labels == lbl))

        return {
            "algorithm": "DBSCAN",
            "parameters": {"eps": eps, "min_samples": min_samples},
            "clusters_discovered": n_clusters,
            "noise_points": n_noise,
            "distribution": cluster_counts,
            "notes": (
                "DBSCAN is an exploratory density-based technique. Points marked as 'noise' "
                "do not belong to sufficiently dense artisanal clusters under the selected epsilon."
            ),
        }

"""
Unsupervised clustering algorithms (K-Means and exploratory DBSCAN)
with candidate k search, model evaluation, and data-derived cluster summaries.
"""

from collections import Counter
from typing import List, Dict, Any, Tuple, Optional
import numpy as np
from sklearn.cluster import KMeans, DBSCAN
from sklearn.metrics import silhouette_score, davies_bouldin_score

from backend.app.ml.evaluation import evaluate_clustering


class  ClusterManager:
    """
    Manages training of K-Means clustering, candidate k evaluation,
    cluster summary generation, and optional exploratory DBSCAN.
    """

    def __init__(self, random_state: int = 42):
        self.random_state = random_state
        self.best_k: Optional[int] = None
        self.kmeans_model: Optional[KMeans] = None
        self.candidate_scores: List[Dict[str, Any]] = []
        self.evaluation_results: Dict[str, Any] = {}
        self.cluster_summaries: Dict[int, Dict[str, Any]] = {}
        self.is_trained: bool = False

    def select_best_k(
        self, X: np.ndarray, candidate_k_values: Optional[List[int]] = None
    ) -> Tuple[int, List[Dict[str, Any]]]:
        """
        Evaluates candidate cluster counts using Silhouette Score and Davies-Bouldin index.
        Returns the chosen k and the candidate evaluation metrics.
        """
        n_samples = len(X)
        if candidate_k_values is None:
            # Candidate values suitable for diverse craft categories
            candidate_k_values = [3, 4, 5, 6, 7, 8, 9, 10, 12]

        # Filter candidate k to ensure 2 <= k < distinct samples
        n_distinct = len(np.unique(X, axis=0))
        valid_candidates = [k for k in candidate_k_values if 2 <= k < n_distinct]
        if not valid_candidates:
            # Fallback for small or repetitive datasets
            fallback_k = min(3, max(2, n_distinct - 1)) if n_distinct > 2 else 2
            valid_candidates = [fallback_k]

        candidates_metrics = []
        best_k = valid_candidates[0]
        best_score = -1.0

        for k in valid_candidates:
            km = KMeans(n_clusters=k, random_state=self.random_state, n_init=10)
            labels = km.fit_predict(X)

            sil = float(silhouette_score(X, labels))
            db = float(davies_bouldin_score(X, labels))
            inertia = float(km.inertia_)

            metric_entry = {
                "k": k,
                "silhouette_score": round(sil, 4),
                "davies_bouldin_index": round(db, 4),
                "inertia": round(inertia, 4),
            }
            candidates_metrics.append(metric_entry)

            # Maximize silhouette score
            if sil > best_score:
                best_score = sil
                best_k = k

        return best_k, candidates_metrics

    def fit(
        self,
        X: np.ndarray,
        products: List[Any],
        k: Optional[int] = None,
        candidate_k_values: Optional[List[int]] = None,
        feature_names: Optional[List[str]] = None,
    ):
        """
        Trains K-Means on the feature matrix X and generates data-derived cluster summaries.
        """
        if len(X) == 0:
            raise ValueError("Feature matrix X cannot be empty.")

        # 1. Select optimal k if not explicitly specified
        if k is None:
            self.best_k, self.candidate_scores = self.select_best_k(X, candidate_k_values)
        else:
            self.best_k = k
            self.candidate_scores = []

        # 2. Train the selected K-Means model
        self.kmeans_model = KMeans(
            n_clusters=self.best_k,
            random_state=self.random_state,
            n_init=15,
            max_iter=300,
        )
        labels = self.kmeans_model.fit_predict(X)

        # 3. Calculate full evaluation metrics
        self.evaluation_results = evaluate_clustering(
            X=X,
            labels=labels,
            inertia=self.kmeans_model.inertia_,
        )
        self.evaluation_results["selected_k"] = self.best_k
        self.evaluation_results["candidate_evaluations"] = self.candidate_scores

        # 4. Generate data-derived cluster summaries
        self.cluster_summaries = self.generate_cluster_summaries(
            labels=labels,
            products=products,
            feature_names=feature_names,
        )

        self.is_trained = True
        return self

    def generate_cluster_summaries(
        self,
        labels: np.ndarray,
        products: List[Any],
        feature_names: Optional[List[str]] = None,
    ) -> Dict[int, Dict[str, Any]]:
        """
        Derives descriptive characteristics for each cluster directly from the actual assigned products.
        """
        clusters: Dict[int, Dict[str, Any]] = {}
        unique_labels = sorted(set(labels))

        for cluster_id in unique_labels:
            indices = np.where(labels == cluster_id)[0]
            cluster_products = [products[i] for i in indices]

            # Extract fields safely whether product is dict or ORM object
            categories = []
            materials = []
            locations = []
            prices = []
            sample_items = []

            for p in cluster_products:
                cat = p.get("category") if isinstance(p, dict) else getattr(p, "category", "")
                mat = p.get("material") if isinstance(p, dict) else getattr(p, "material", "")
                loc = p.get("location") if isinstance(p, dict) else getattr(p, "location", "")
                name = p.get("name") if isinstance(p, dict) else getattr(p, "name", "")
                pid = p.get("id") if isinstance(p, dict) else getattr(p, "id", None)
                price_val = p.get("suggested_price") if isinstance(p, dict) else getattr(p, "suggested_price", 0.0)

                if cat:
                    categories.append(cat)
                if mat:
                    materials.append(mat)
                if loc:
                    locations.append(loc)
                try:
                    prices.append(float(price_val))
                except (ValueError, TypeError):
                    pass

                sample_items.append({
                    "id": pid,
                    "name": name,
                    "category": cat,
                    "suggested_price": float(price_val) if price_val is not None else 0.0,
                })

            cat_counts = Counter(categories).most_common(3)
            mat_counts = Counter(materials).most_common(3)
            loc_counts = Counter(locations).most_common(3)

            avg_price = round(float(np.mean(prices)), 2) if prices else 0.0
            min_price = round(float(np.min(prices)), 2) if prices else 0.0
            max_price = round(float(np.max(prices)), 2) if prices else 0.0

            # Derive representative craft keywords
            top_words = []
            if feature_names and self.kmeans_model is not None and cluster_id != -1:
                # Top coordinates in cluster centroid
                centroid = self.kmeans_model.cluster_centers_[cluster_id]
                top_indices = np.argsort(centroid)[::-1][:6]
                top_words = [feature_names[idx] for idx in top_indices if idx < len(feature_names)]

            clusters[int(cluster_id)] = {
                "cluster_id": int(cluster_id),
                "product_count": len(cluster_products),
                "top_categories": [{"category": c, "count": cnt} for c, cnt in cat_counts],
                "top_materials": [{"material": m, "count": cnt} for m, cnt in mat_counts],
                "top_locations": [{"location": l, "count": cnt} for l, cnt in loc_counts],
                "top_terms": top_words,
                "price_statistics": {
                    "average": avg_price,
                    "min": min_price,
                    "max": max_price,
                },
                "representative_samples": sample_items[:5],  # top 5 sample products
            }

        return clusters

    def run_exploratory_dbscan(
        self, X: np.ndarray, eps: float = 0.45, min_samples: int = 4
    ) -> Dict[str, Any]:
        """
        Optional exploratory density-based clustering using DBSCAN.
        Correctly detects clusters and marks sparse points as noise (-1).
        """
        dbscan = DBSCAN(eps=eps, min_samples=min_samples, metric="euclidean")
        labels = dbscan.fit_predict(X)

        n_clusters = len(set(labels)) - (1 if -1 in labels else 0)
        n_noise = int(np.sum(labels == -1))

        cluster_counts = {}
        for lbl in set(labels):
            key = "noise" if lbl == -1 else f"cluster_{lbl}"
            cluster_counts[key] = int(np.sum(labels == lbl))

        return {
            "algorithm": "DBSCAN",
            "parameters": {"eps": eps, "min_samples": min_samples},
            "clusters_discovered": n_clusters,
            "noise_points": n_noise,
            "distribution": cluster_counts,
            "notes": (
                "DBSCAN is an exploratory density-based technique. Points marked as 'noise' "
                "do not belong to sufficiently dense artisanal clusters under the selected epsilon."
            ),
        }

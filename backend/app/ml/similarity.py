"""
Content-based product similarity engine using TF-IDF vectorization and Cosine Similarity.
Provides personalized recommendations for similar artisan handicrafts.
"""

from typing import List, Dict, Any, Optional
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class ProductSimilarityEngine:
    """
    Computes pairwise content similarity among artisanal products based on
    rich craft taxonomy, materials, techniques, and tags.
    """

    def __init__(self, max_features: int = 500):
        self.vectorizer = TfidfVectorizer(
            max_features=max_features,
            stop_words="english",
            ngram_range=(1, 2),
            sublinear_tf=True,
        )
        self.product_ids: List[int] = []
        self.product_catalog: Dict[int, Dict[str, Any]] = {}
        self.tfidf_matrix: Optional[np.ndarray] = None
        self.is_fitted: bool = False

    @staticmethod
    def _create_similarity_text(product: Any) -> str:
        """
        Builds informative text representation specifically tuned for semantic craft matching.
        """
        def get_val(key, default=""):
            if isinstance(product, dict):
                val = product.get(key, default)
            else:
                val = getattr(product, key, default)
            return "" if val is None else str(val).strip()

        name = get_val("name")
        category = get_val("category")
        material = get_val("material")
        description = get_val("description")
        location = get_val("location")

        if isinstance(product, dict):
            tags_val = product.get("tags", [])
        else:
            tags_val = getattr(product, "tags", [])

        if isinstance(tags_val, list):
            tags_str = " ".join(str(t).strip() for t in tags_val if t)
        elif isinstance(tags_val, str):
            tags_str = tags_val.replace("[", "").replace("]", "").replace('"', "").replace("'", "")
        else:
            tags_str = ""

        # Weight category and material to prioritize authentic craft technique matches
        return f"{category} {category} {material} {material} {tags_str} {name} {description} {location}"

    def fit(self, products: List[Any]):
        """
        Fits the TF-IDF matrix over all products in the catalog.
        """
        if not products:
            self.product_ids = []
            self.product_catalog = {}
            self.tfidf_matrix = None
            self.is_fitted = False
            return self

        self.product_ids = []
        self.product_catalog = {}
        corpus = []

        for p in products:
            pid = p.get("id") if isinstance(p, dict) else getattr(p, "id", None)
            if pid is None:
                continue

            self.product_ids.append(pid)
            # Store concise metadata for fast retrieval
            self.product_catalog[pid] = {
                "id": pid,
                "name": p.get("name") if isinstance(p, dict) else getattr(p, "name", ""),
                "category": p.get("category") if isinstance(p, dict) else getattr(p, "category", ""),
                "material": p.get("material") if isinstance(p, dict) else getattr(p, "material", ""),
                "suggested_price": float(p.get("suggested_price") if isinstance(p, dict) else getattr(p, "suggested_price", 0.0)),
                "location": p.get("location") if isinstance(p, dict) else getattr(p, "location", ""),
                "image_path": p.get("image_path") if isinstance(p, dict) else getattr(p, "image_path", None),
            }
            corpus.append(self._create_similarity_text(p))

        if corpus:
            self.tfidf_matrix = self.vectorizer.fit_transform(corpus)
            self.is_fitted = True
        else:
            self.tfidf_matrix = None
            self.is_fitted = False

        return self

    def get_similar_products(
        self, product_id: int, limit: int = 5
    ) -> List[Dict[str, Any]]:
        """
        Retrieves the top-N most similar products for a given product ID.
        Excludes the query product itself and returns sorted matches by descending similarity score.
        """
        if not self.is_fitted or self.tfidf_matrix is None:
            raise RuntimeError("Similarity engine is not fitted or catalog is empty.")

        if product_id not in self.product_catalog:
            raise KeyError(f"Product with ID {product_id} not found in similarity catalog.")

        # Find the index of the queried product in the matrix
        query_idx = self.product_ids.index(product_id)

        # Compute cosine similarity between the query product and all products
        query_vector = self.tfidf_matrix[query_idx]
        sim_scores = cosine_similarity(query_vector, self.tfidf_matrix).flatten()

        # Sort indices in descending order of similarity
        sorted_indices = np.argsort(sim_scores)[::-1]

        recommendations = []
        for idx in sorted_indices:
            candidate_id = self.product_ids[idx]
            # Exclude the original product from its own recommendations
            if candidate_id == product_id:
                continue

            score = float(sim_scores[idx])
            prod_info = dict(self.product_catalog[candidate_id])
            prod_info["similarity_score"] = round(score, 4)
            recommendations.append(prod_info)

            if len(recommendations) >= limit:
                break

        return recommendations

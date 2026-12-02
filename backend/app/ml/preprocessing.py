"""
Feature extraction and preprocessing pipeline for handicraft products.
Combines TF-IDF text representation with scaled numeric cost and price features,
ensuring balanced feature weighting and robust handling of missing values.
"""

from typing import List, Dict, Any, Tuple
import numpy as np
from scipy import sparse
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import StandardScaler, normalize


class HandicraftFeaturePipeline:
    """
    Modular preprocessing pipeline converting handicraft database records into
    a normalized, multi-modal feature matrix suitable for unsupervised clustering.
    """

    def __init__(self, max_text_features: int = 350):
        self.max_text_features = max_text_features
        self.tfidf = TfidfVectorizer(
            max_features=self.max_text_features,
            stop_words="english",
            ngram_range=(1, 2),
            sublinear_tf=True,
            norm="l2",
        )
        self.scaler = StandardScaler()
        self.is_fitted = False

    @staticmethod
    def extract_composite_text(product: Any) -> str:
        """
        Extracts and cleans all informative textual craft attributes into a unified text document.
        Emphasizes category, material, and tags for rich semantic clustering.
        Safely handles None or empty values.
        """
        # Safely extract attributes whether product is a dict, Pydantic model, or SQLAlchemy instance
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

        # Handle tags (can be list or JSON string)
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

        # Weight key taxonomic identifiers slightly by including them alongside description
        composite_text = f"{category} {category} {material} {material} {tags_str} {name} {description} {location}"
        return " ".join(composite_text.split())

    @staticmethod
    def extract_numeric_features(product: Any) -> List[float]:
        """
        Safely extracts monetary and volume attributes:
        [material_cost, labour_cost, packaging_cost, suggested_price]
        """
        def get_float(key):
            if isinstance(product, dict):
                v = product.get(key, 0.0)
            else:
                v = getattr(product, key, 0.0)
            try:
                val = float(v)
                return max(0.0, val)
            except (ValueError, TypeError):
                return 0.0

        return [
            get_float("material_cost"),
            get_float("labour_cost"),
            get_float("packaging_cost"),
            get_float("suggested_price"),
        ]

    def fit(self, products: List[Any]):
        """
        Fits the TF-IDF vectorizer and numerical scaler on the provided product collection.
        """
        if not products:
            raise ValueError("Cannot fit feature pipeline on an empty product list.")

        corpus = [self.extract_composite_text(p) for p in products]
        numeric_matrix = np.array([self.extract_numeric_features(p) for p in products])

        self.tfidf.fit(corpus)
        self.scaler.fit(numeric_matrix)
        self.is_fitted = True
        return self

    def transform(self, products: List[Any]) -> np.ndarray:
        """
        Transforms products into a balanced, L2-normalized feature representation.
        Returns a dense numpy array suitable for K-Means and distance metrics.
        """
        if not self.is_fitted:
            raise RuntimeError("HandicraftFeaturePipeline must be fitted before calling transform().")

        if not products:
            return np.empty((0, self.max_text_features + 4))

        corpus = [self.extract_composite_text(p) for p in products]
        text_sparse = self.tfidf.transform(corpus)

        numeric_matrix = np.array([self.extract_numeric_features(p) for p in products])
        numeric_scaled = self.scaler.transform(numeric_matrix)

        # Weight numerical features appropriately so they contribute balanced variance alongside text
        # (Weight factor of 0.5 prevents a few scaled numeric columns from distorting text semantic patterns)
        numeric_weighted = numeric_scaled * 0.5
        numeric_sparse = sparse.csr_matrix(numeric_weighted)

        combined_sparse = sparse.hstack([text_sparse, numeric_sparse], format="csr")

        # L2 normalize each product vector so all products lie on the unit hypersphere
        # This makes Euclidean distance in K-Means proportional to Cosine distance
        normalized_features = normalize(combined_sparse, norm="l2", axis=1)

        return normalized_features.toarray()

    def fit_transform(self, products: List[Any]) -> np.ndarray:
        """
        Fits and transforms in a single efficient step.
        """
        self.fit(products)
        return self.transform(products)

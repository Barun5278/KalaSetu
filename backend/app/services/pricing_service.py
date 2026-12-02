"""
Pricing suggestion service for artisan product cataloging.
Provides transparent, decimal-safe cost-plus price suggestions.

IMPORTANT ACADEMIC NOTICE:
This is an economic cost-plus fair return calculation computed from artisan-provided inputs.
It is NOT a machine-learned market clearing price prediction.
"""

from decimal import Decimal, ROUND_HALF_UP
from typing import Dict, Any


class PricingService:
    @staticmethod
    def calculate_suggested_price(
        material_cost: Decimal,
        labour_cost: Decimal,
        packaging_cost: Decimal = Decimal("0.0"),
        margin_percentage: Decimal = Decimal("35.0"),
    ) -> Dict[str, Any]:
        """
        Calculate suggested selling price using transparent formula:
        Base Cost = material_cost + labour_cost + packaging_cost
        Suggested Price = Base Cost * (1 + margin_percentage / 100)
        """
        if material_cost < 0:
            raise ValueError("Material cost cannot be negative.")
        if labour_cost < 0:
            raise ValueError("Labour cost cannot be negative.")
        if packaging_cost < 0:
            raise ValueError("Packaging cost cannot be negative.")
        if margin_percentage < 0 or margin_percentage > Decimal("500.0"):
            raise ValueError("Margin percentage must be between 0% and 500%.")

        base_cost = material_cost + labour_cost + packaging_cost

        multiplier = Decimal("1.0") + (margin_percentage / Decimal("100.0"))
        suggested_raw = base_cost * multiplier

        # Quantize monetary amounts to 2 decimal places with standard ROUND_HALF_UP
        two_decimals = Decimal("0.01")
        base_cost_quant = base_cost.quantize(two_decimals, rounding=ROUND_HALF_UP)
        suggested_quant = suggested_raw.quantize(two_decimals, rounding=ROUND_HALF_UP)
        margin_amount = (suggested_quant - base_cost_quant).quantize(two_decimals, rounding=ROUND_HALF_UP)

        explanation = (
            f"Formula: (Material ₹{material_cost} + Labour ₹{labour_cost} + Packaging ₹{packaging_cost}) "
            f"× (1 + {margin_percentage}% margin) = "
            f"Base Cost ₹{base_cost_quant} + Artisan Surplus ₹{margin_amount} = ₹{suggested_quant}"
        )

        return {
            "material_cost": float(material_cost),
            "labour_cost": float(labour_cost),
            "packaging_cost": float(packaging_cost),
            "base_cost": float(base_cost_quant),
            "margin_percentage": float(margin_percentage),
            "margin_amount": float(margin_amount),
            "suggested_price": float(suggested_quant),
            "calculation_explanation": explanation,
            "disclaimer": (
                "Transparent cost-based suggested price computed from artisan-provided inputs. "
                "This is an economic cost-plus reference, not a machine-learned market clearing price."
            ),
        }


pricing_service = PricingService()

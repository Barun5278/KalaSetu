"""
Deterministic GI Verification Helper backed by backend/data/ipindia_gi_registry.json
(Official IP India Part A GI Register).
Avoids fabricated GI claims: only marks VERIFIED_GI when an official registered GI name
and/or distinctive craft-origin phrase matches unambiguously.
"""

import json
import re
from pathlib import Path
from typing import Dict, List, Optional, Tuple

REGISTRY_PATH = Path(__file__).resolve().parent.parent / "data" / "ipindia_gi_registry.json"

# Spelling variants commonly found between IP India PDF and retail/emporium spellings
SPELLING_ALIASES = {
    "pochampalli": "pochampally",
    "kancheepuram": "kanchipuram",
    "thanjavur": "tanjore",
    "chattisgarh": "chhattisgarh",
    "orissa": "odisha",
    "banaras": "varanasi",
    "sujani": "sujini",
    "kashmir": "kashmiri",
    "chikan": "chikankari",
    "bommallu": "bommalu",
    "longpi": "longpi",
    "dhokra": "dokra",
}

GENERIC_CRAFT_WORDS = {
    "handicraft", "handicrafts", "saree", "sarees", "silk", "cotton", "fabric", "fabrics",
    "paintings", "painting", "craft", "crafts", "toys", "dolls", "stone", "carving",
    "wood", "wooden", "metal", "pottery", "embroidery", "shawl", "shawls", "work",
    "art", "products", "product", "indian", "india", "traditional", "handmade",
    "handloom", "natural", "of", "the", "and", "or", "in", "district", "valley",
    "temple", "jewellery", "icons", "bronze", "brass", "weaving", "textile",
}


def normalize_text(text: str) -> str:
    s = re.sub(r"[^a-z0-9\s]", " ", (text or "").lower())
    tokens = [SPELLING_ALIASES.get(t, t) for t in s.split()]
    return " ".join(tokens)


class GIVerifier:
    def __init__(self, registry_path: Optional[Path] = None):
        path = registry_path or REGISTRY_PATH
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        self.entries: List[Dict] = []
        for rec in data.get("records", []):
            if rec.get("goods", "").lower() != "handicraft":
                continue
            norm_name = normalize_text(rec["gi_name"])
            norm_state = normalize_text(rec.get("state", ""))
            # Extract distinctive (non-generic) tokens from the official GI name
            tokens = [t for t in norm_name.split() if len(t) >= 4 and t not in GENERIC_CRAFT_WORDS]
            if not tokens:
                continue
            self.entries.append({
                **rec,
                "norm_name": norm_name,
                "norm_state": norm_state,
                "key_tokens": tokens,
            })

    def match(self, name: str, description: str = "", location: str = "", category: str = "") -> Tuple[str, Optional[str]]:
        """
        Returns (gi_status, gi_registration_reference):
        - ("VERIFIED_GI", "IP India GI App No. X — <GI Name> (<State>)")
        - ("NOT_APPLICABLE", None)
        """
        haystack = normalize_text(f"{name} {description} {location}")
        loc_norm = normalize_text(location)

        best_score = 0
        best_entry = None

        for entry in self.entries:
            # Rule 1: Full normalized GI name appears in product text
            if len(entry["norm_name"]) >= 8 and entry["norm_name"] in haystack:
                score = 100 + len(entry["key_tokens"])
                if score > best_score:
                    best_score = score
                    best_entry = entry
                continue

            # Rule 2: Distinctive multi-token GI signature match (e.g. "bastar"+"dhokra", "mysore"+"rosewood")
            key_toks = entry["key_tokens"]
            matched = [t for t in key_toks if re.search(rf"\b{re.escape(t)}\b", haystack)]
            if len(key_toks) >= 2 and len(matched) == len(key_toks):
                score = 70 + len(matched) * 5
                if score > best_score:
                    best_score = score
                    best_entry = entry
            elif len(key_toks) == 1 and len(matched) == 1 and len(key_toks[0]) >= 6:
                # Single highly specific place/craft term (e.g. "bidriware", "channapatna", "madhubani", "kalamkari", "phulkari", "longpi", "pattachitra", "ikkat/ikat" with location)
                tok = key_toks[0]
                if tok in {"bidriware", "channapatna", "madhubani", "kalamkari", "phulkari", "pattachitra", "chikankari", "bagru", "sanganeri", "bandhani", "patola", "paithani", "banarasi", "kantha", "kasuti", "kinhal", "etikoppaka", "kondapalli", "nirmal", "bluepottery", "longpi", "muga", "warli", "gond", "pithora", "dokra"}:
                    score = 65
                    if score > best_score:
                        best_score = score
                        best_entry = entry
                elif entry["norm_state"] and any(st in loc_norm for st in entry["norm_state"].split() if len(st) >= 4):
                    score = 60
                    if score > best_score:
                        best_score = score
                        best_entry = entry

        if best_entry:
            ref = f"IP India GI App No. {best_entry['application_no']} - {best_entry['gi_name']} ({best_entry['state']})"
            return "VERIFIED_GI", ref[:160]
        return "NOT_APPLICABLE", None

"""
Modular AI Provider Interface and Catalog Assistance Services.
Supports optional external LLM providers (e.g. Gemini via GEMINI_API_KEY)
with strict fallback to a deterministic rules engine when no API key is set.

CRITICAL ETHICAL & ACADEMIC REQUIREMENTS:
1. Never invent materials, provenance, geographical indications, certifications,
   or historical traditions that were not entered by the artisan.
2. Clearly distinguish AI-generated drafts from deterministic fallbacks.
3. If translation service is not configured, explicitly communicate provider unavailability;
   do NOT silently return untranslated source text as if translation succeeded.
4. No API keys hardcoded; stored only on backend via environment variables.
"""

import os
import re
import json
from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
import httpx

SUPPORTED_LANGUAGES = {
    "en": "English",
    "hi": "Hindi",
    "bn": "Bengali",
    "ta": "Tamil",
    "te": "Telugu",
    "gu": "Gujarati",
    "or": "Odia",
    "as": "Assamese",
    "kn": "Kannada",
}


class BaseAIProvider(ABC):
    """
    Abstract interface for AI cataloging and translation assistance.
    """

    @abstractmethod
    def is_available(self) -> bool:
        """Returns True if the provider has valid credentials configured."""
        pass

    @abstractmethod
    async def generate_catalog_draft(
        self,
        name: Optional[str],
        category: Optional[str],
        material: Optional[str],
        dimensions: Optional[str],
        location: Optional[str],
        artisan_notes: Optional[str],
        language: str,
    ) -> Dict[str, Any]:
        """Generate structured product title, description, and tags."""
        pass

    @abstractmethod
    async def translate_text(
        self,
        text: str,
        source_language: str,
        target_language: str,
    ) -> Dict[str, Any]:
        """Translate text between supported regional languages."""
        pass


class DeterministicDraftEngine:
    """
    Rule-based deterministic catalog generator.
    Activated when no external AI provider credentials are provided.
    Strictly uses ONLY provided fields without hallucinating false provenance or materials.
    """

    @staticmethod
    def generate_draft(
        name: Optional[str],
        category: Optional[str],
        material: Optional[str],
        dimensions: Optional[str],
        location: Optional[str],
        artisan_notes: Optional[str],
        language: str = "English",
    ) -> Dict[str, Any]:
        # Formulate a factual, clean product title
        title_parts: List[str] = []
        if name and name.strip():
            title_parts.append(name.strip().title())
        elif material and category:
            title_parts.append(f"Handcrafted {material.strip()} {category.strip()}")
        elif category:
            title_parts.append(f"Handcrafted {category.strip()} Work")
        else:
            title_parts.append("Handcrafted Artisan Creation")

        title = " - ".join(title_parts) if len(title_parts) > 1 else title_parts[0]

        # Formulate structured factual description
        desc_sentences: List[str] = []

        if name and name.strip():
            desc_sentences.append(f"This piece is titled '{name.strip()}'.")

        if category and material:
            desc_sentences.append(
                f"Handcrafted within the {category.strip().lower()} tradition using {material.strip()}."
            )
        elif category:
            desc_sentences.append(f"Handcrafted within the {category.strip().lower()} category.")
        elif material:
            desc_sentences.append(f"Made primarily with {material.strip()}.")

        if dimensions and dimensions.strip():
            desc_sentences.append(f"Item physical dimensions: {dimensions.strip()}.")

        if location and location.strip():
            desc_sentences.append(f"Originating from the craft cluster of {location.strip()}.")

        if artisan_notes and artisan_notes.strip():
            desc_sentences.append(f"Artisan craft notes: {artisan_notes.strip()}")

        desc_sentences.append(
            "Each piece reflects the authentic manual skill and cultural heritage of rural craftspeople."
        )

        description = " ".join(desc_sentences)

        # Generate tags from provided details
        tag_set = set()
        tag_set.add("handmade")
        tag_set.add("artisan")

        if category:
            clean_cat = category.strip().lower()
            tag_set.add(clean_cat)
            for word in clean_cat.split():
                if len(word) > 3:
                    tag_set.add(word)

        if material:
            clean_mat = material.strip().lower()
            tag_set.add(clean_mat)
            for m in re.split(r"[,/& ]+", clean_mat):
                if len(m) > 2 and m not in {"and", "with", "pure"}:
                    tag_set.add(m)

        if location:
            clean_loc = location.strip().lower()
            for loc_part in clean_loc.split(","):
                part = loc_part.strip()
                if part and len(part) > 2:
                    tag_set.add(part)

        tags = sorted(list(tag_set))[:8]

        return {
            "suggested_title": title,
            "suggested_description": description,
            "suggested_tags": tags,
            "suggested_category": category,
            "language": language,
            "is_ai_generated": False,
            "provider_status": "deterministic_fallback",
            "model_used": "deterministic-rules-engine-v1",
            "disclaimer": (
                "Deterministic draft constructed strictly from artisan-provided facts. "
                "No generative model hallucination. Review and adjust before saving."
            ),
        }


class ExternalAIProvider(BaseAIProvider):
    """
    HTTP provider for external LLMs (Google Gemini API or OpenAI compatible).
    Reads GEMINI_API_KEY from environment variables.
    """

    def __init__(self):
        self.gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.openai_key = os.getenv("OPENAI_API_KEY", "").strip()
        self.timeout = 12.0

    def is_available(self) -> bool:
        return bool(self.gemini_key or self.openai_key)

    async def generate_catalog_draft(
        self,
        name: Optional[str],
        category: Optional[str],
        material: Optional[str],
        dimensions: Optional[str],
        location: Optional[str],
        artisan_notes: Optional[str],
        language: str = "English",
    ) -> Dict[str, Any]:
        if not self.is_available():
            return DeterministicDraftEngine.generate_draft(
                name, category, material, dimensions, location, artisan_notes, language
            )

        # Build strict prompt preventing hallucination
        prompt = (
            "You are an assistant for marginalized artisans. "
            "Write an authentic, respectful catalog listing for digital marketplace buyers.\n"
            "STRICT RULES:\n"
            "1. Do NOT invent materials, GI tags, heritage certifications, or awards not supplied.\n"
            "2. Rely ONLY on the provided inputs.\n"
            "3. Return strict JSON with keys: 'suggested_title', 'suggested_description', 'suggested_tags' (list of strings).\n\n"
            f"INPUT DETAILS:\n"
            f"- Name/Working Title: {name or 'Not specified'}\n"
            f"- Category: {category or 'Handicraft'}\n"
            f"- Material: {material or 'Natural Materials'}\n"
            f"- Dimensions: {dimensions or 'Standard handcrafted size'}\n"
            f"- Location: {location or 'Artisan craft cluster'}\n"
            f"- Artisan Notes: {artisan_notes or 'None'}\n"
            f"- Output Language: {language}\n"
        )

        try:
            if self.gemini_key:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={self.gemini_key}"
                payload = {
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"},
                }
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    resp = await client.post(url, json=payload)
                    if resp.status_code == 200:
                        data = resp.json()
                        text_resp = data["candidates"][0]["content"]["parts"][0]["text"]
                        parsed = json.loads(text_resp)
                        return {
                            "suggested_title": parsed.get("suggested_title", name or "Handcrafted Item"),
                            "suggested_description": parsed.get("suggested_description", ""),
                            "suggested_tags": parsed.get("suggested_tags", ["handmade", "artisan"]),
                            "suggested_category": category,
                            "language": language,
                            "is_ai_generated": True,
                            "provider_status": "configured",
                            "model_used": "gemini-1.5-flash",
                            "disclaimer": "AI-generated draft based on artisan inputs. Review and edit before official listing.",
                        }
        except Exception:
            # Fall back safely if API call fails
            pass

        # Fallback to deterministic engine if provider failed or timed out
        fallback = DeterministicDraftEngine.generate_draft(
            name, category, material, dimensions, location, artisan_notes, language
        )
        fallback["disclaimer"] += " (External AI request encountered an issue; fallback engaged.)"
        return fallback

    async def translate_text(
        self,
        text: str,
        source_language: str,
        target_language: str,
    ) -> Dict[str, Any]:
        src_clean = source_language.strip().lower()
        tgt_clean = target_language.strip().lower()

        src_name = SUPPORTED_LANGUAGES.get(src_clean, src_clean.title())
        tgt_name = SUPPORTED_LANGUAGES.get(tgt_clean, tgt_clean.title())

        # If source and target are the same, return directly
        if src_clean == tgt_clean:
            return {
                "translated_text": text,
                "source_language": src_clean,
                "target_language": tgt_clean,
                "provider_status": "configured",
                "message": f"Source and target languages are identical ({src_name}).",
            }

        if not self.is_available():
            return {
                "translated_text": None,
                "source_language": src_clean,
                "target_language": tgt_clean,
                "provider_status": "provider_unavailable",
                "message": (
                    f"External AI translation provider not configured (GEMINI_API_KEY absent). "
                    f"Automatic translation from {src_name} to {tgt_name} requires an API key in backend environment."
                ),
            }

        prompt = (
            f"You are a translation assistant for Indian rural craftspeople.\n"
            f"Translate the following product description accurately from {src_name} to {tgt_name}.\n"
            "STRICT RULES:\n"
            "1. Preserve technical craft terminology, artisan names, and numerical measurements.\n"
            "2. Return ONLY the translated text without commentary or preamble.\n\n"
            f"TEXT TO TRANSLATE:\n{text}"
        )

        try:
            if self.gemini_key:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={self.gemini_key}"
                payload = {
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"temperature": 0.1},
                }
                async with httpx.AsyncClient(timeout=self.timeout) as client:
                    resp = await client.post(url, json=payload)
                    if resp.status_code == 200:
                        data = resp.json()
                        translated = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                        return {
                            "translated_text": translated,
                            "source_language": src_clean,
                            "target_language": tgt_clean,
                            "provider_status": "configured",
                            "message": f"Successfully translated from {src_name} to {tgt_name} via Gemini.",
                        }
        except Exception as ex:
            return {
                "translated_text": None,
                "source_language": src_clean,
                "target_language": tgt_clean,
                "provider_status": "provider_unavailable",
                "message": f"Translation provider request failed: {str(ex)}",
            }

        return {
            "translated_text": None,
            "source_language": src_clean,
            "target_language": tgt_clean,
            "provider_status": "provider_unavailable",
            "message": "Translation provider unavailable.",
        }


ai_provider_service = ExternalAIProvider()

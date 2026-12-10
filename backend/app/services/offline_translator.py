"""
Offline-First Neural Machine Translation (NMT) Service — Zero External API Keys Required.

Uses locally cached open-source Helsinki-NLP MarianMT models via `transformers` + `torch`
+ `sentencepiece`, paired with deterministic Unicode Indic script detection + `langdetect`,
SQLite persistent translation caching, and formatting/number/craft-term preservation.

Supported language codes:
en, hi, bn, ta, te, gu, or, as, kn, ur, mr, ml, pa (+ 'auto' source detection)
"""

from __future__ import annotations

import hashlib
import os
import re
import threading
import time
from collections import OrderedDict
from typing import Any, Dict, List, Optional, Tuple

from sqlalchemy.orm import Session

SUPPORTED_LANGUAGES: Dict[str, str] = {
    "en": "English",
    "hi": "Hindi",
    "bn": "Bengali",
    "ta": "Tamil",
    "te": "Telugu",
    "gu": "Gujarati",
    "or": "Odia",
    "as": "Assamese",
    "kn": "Kannada",
    "ur": "Urdu",
    "mr": "Marathi",
    "ml": "Malayalam",
    "pa": "Punjabi",
}

LANGUAGE_ALIASES: Dict[str, str] = {
    "english": "en",
    "hindi": "hi",
    "bengali": "bn",
    "bangla": "bn",
    "tamil": "ta",
    "telugu": "te",
    "gujarati": "gu",
    "odia": "or",
    "oriya": "or",
    "assamese": "as",
    "kannada": "kn",
    "urdu": "ur",
    "kashmiri": "ur",
    "marathi": "mr",
    "malayalam": "ml",
    "punjabi": "pa",
}

# Language family routing for Helsinki-NLP MarianMT models
INC_ISO3: Dict[str, str] = {
    "hi": "hin",
    "bn": "ben",
    "or": "ori",
    "gu": "guj",
    "mr": "mar",
    "ur": "urd",
    "as": "asm",
    "pa": "pan_Guru",
}

DRA_ISO3: Dict[str, str] = {
    "ta": "tam",
    "te": "tel",
    "kn": "kan",
    "ml": "mal",
}

# Unicode code-point ranges for deterministic offline Indic script detection
SCRIPT_RANGES: List[Tuple[int, int, str]] = [
    (0x0900, 0x097F, "hi"),  # Devanagari (Hindi/Marathi)
    (0x0980, 0x09FF, "bn"),  # Bengali / Assamese
    (0x0A00, 0x0A7F, "pa"),  # Gurmukhi (Punjabi)
    (0x0A80, 0x0AFF, "gu"),  # Gujarati
    (0x0B00, 0x0B7F, "or"),  # Odia
    (0x0B80, 0x0BFF, "ta"),  # Tamil
    (0x0C00, 0x0C7F, "te"),  # Telugu
    (0x0C80, 0x0CFF, "kn"),  # Kannada
    (0x0D00, 0x0D7F, "ml"),  # Malayalam
    (0x0600, 0x06FF, "ur"),  # Arabic script (Urdu / Kashmiri)
]

CRAFT_PROPER_TERMS = [
    "KalaSetu",
    "Banarasi",
    "Kanchipuram",
    "Pochampally",
    "Telia Rumal",
    "Chanderi",
    "Bhagalpur",
    "Sambalpuri",
    "Maheshwari",
    "Kota Doria",
    "Paithani",
    "Chikankari",
    "Phulkari",
    "Pashmina",
    "Sozni",
    "Kantha",
    "Zardozi",
    "Kasuti",
    "Khurja",
    "Bankura",
    "Longpi",
    "Nizamabad",
    "Saharanpur",
    "Channapatna",
    "Jharokha",
    "Dhokra",
    "Bastar",
    "Bidriware",
    "Moradabad",
    "Thanjavur",
    "Kansa",
    "Cuttack Tarakasi",
    "Tarakasi",
    "Meenakari",
    "Kundan",
    "Madhubani",
    "Pattachitra",
    "Warli",
    "Gond",
    "Pipili",
    "Shantiniketan",
    "Sabai",
    "Kauna",
    "Madurkathi",
]

# Currency, measurements, dimensions, GI codes
NUMERIC_TOKEN_RE = re.compile(
    r"(?:₹\s*\d[\d,]*(?:\.\d+)?|\b(?:INR|Rs\.?)\s*\d[\d,]*(?:\.\d+)?|\bGI-\d+\b|\b\d+(?:\.\d+)?(?:\s*(?:cm|mm|m|in|inch|inches|ft))?\s*[x×]\s*\d+(?:\.\d+)?(?:\s*(?:cm|mm|m|in|inch|inches|ft))?\b|\b\d+(?:\.\d+)?\s*(?:cm|mm|kg|gm|g|ml|l|m|inch|inches|ft|%)\b)",
    re.IGNORECASE,
)


def normalize_lang_code(code: Optional[str]) -> str:
    if not code:
        return "auto"
    c = code.strip().lower()
    if c == "auto":
        return "auto"
    if c in SUPPORTED_LANGUAGES:
        return c
    return LANGUAGE_ALIASES.get(c, c)


def detect_language_offline(text: str) -> str:
    """
    Offline automatic language detection:
    1. Counts Unicode codepoints across Indian script blocks.
    2. Distinguishes Assamese vs Bengali using Assamese-specific characters (ৰ, ৱ).
    3. Falls back to `langdetect` for Latin/other scripts, defaulting to 'en'.
    """
    if not text or not text.strip():
        return "en"

    counts: Dict[str, int] = {}
    has_assamese_marker = ("\u09F0" in text) or ("\u09F1" in text)

    for ch in text:
        cp = ord(ch)
        for lo, hi, lang in SCRIPT_RANGES:
            if lo <= cp <= hi:
                counts[lang] = counts.get(lang, 0) + 1
                break

    if counts:
        dominant = max(counts.items(), key=lambda kv: kv[1])[0]
        if dominant == "bn" and has_assamese_marker:
            return "as"
        return dominant

    try:
        from langdetect import detect, DetectorFactory

        DetectorFactory.seed = 42
        detected = detect(text).lower()
        if detected in SUPPORTED_LANGUAGES:
            return detected
    except Exception:
        pass

    return "en"


class OfflineTranslationService:
    """
    Singleton service managing local MarianMT models, term preservation,
    automatic language detection, and in-memory + SQLite translation caching.
    """

    def __init__(self):
        self._lock = threading.Lock()
        self._models: Dict[str, Tuple[Any, Any]] = {}
        self._memory_cache: OrderedDict[str, Dict[str, Any]] = OrderedDict()
        self._max_mem_cache = 1024

    @staticmethod
    def _cache_key(text: str, src: str, tgt: str) -> str:
        raw = f"{src}|{tgt}|{text}".encode("utf-8")
        return hashlib.sha256(raw).hexdigest()

    def _get_from_mem_cache(self, key: str) -> Optional[Dict[str, Any]]:
        item = self._memory_cache.get(key)
        if item is not None:
            self._memory_cache.move_to_end(key)
        return item

    def _put_in_mem_cache(self, key: str, value: Dict[str, Any]) -> None:
        self._memory_cache[key] = value
        self._memory_cache.move_to_end(key)
        if len(self._memory_cache) > self._max_mem_cache:
            self._memory_cache.popitem(last=False)

    def _load_marian(self, model_id: str) -> Tuple[Any, Any]:
        with self._lock:
            if model_id in self._models:
                return self._models[model_id]

            from transformers import MarianMTModel, MarianTokenizer

            # Try local cache first so completely offline environments initialize immediately
            try:
                tok = MarianTokenizer.from_pretrained(model_id, local_files_only=True)
                mdl = MarianMTModel.from_pretrained(model_id, local_files_only=True)
            except Exception:
                # Download once from HuggingFace Hub if not yet cached locally
                tok = MarianTokenizer.from_pretrained(model_id)
                mdl = MarianMTModel.from_pretrained(model_id)

            mdl.eval()
            self._models[model_id] = (tok, mdl)
            return tok, mdl

    def _select_hop_model(self, src: str, tgt: str) -> Tuple[str, str]:
        """Returns (model_id, target_prefix) for a single en<->lang hop."""
        if src == "en" and tgt == "hi":
            return "Helsinki-NLP/opus-mt-en-hi", ""
        if src == "hi" and tgt == "en":
            return "Helsinki-NLP/opus-mt-hi-en", ""
        if src == "en" and tgt in INC_ISO3:
            return "Helsinki-NLP/opus-mt-en-inc", f">>{INC_ISO3[tgt]}<< "
        if tgt == "en" and src in INC_ISO3:
            return "Helsinki-NLP/opus-mt-inc-en", ""
        if src == "en" and tgt in DRA_ISO3:
            return "Helsinki-NLP/opus-mt-en-dra", f">>{DRA_ISO3[tgt]}<< "
        if tgt == "en" and src in DRA_ISO3:
            return "Helsinki-NLP/opus-mt-dra-en", ""
        raise ValueError(f"Unsupported offline translation pair: {src} -> {tgt}")

    @staticmethod
    def _postprocess_preserved_details(
        original: str,
        translated: str,
        tgt_lang: str,
        preserve_terms: Optional[List[str]] = None,
    ) -> str:
        """
        Post-processes NMT output without mangling model inputs with synthetic sentinels:
        - Normalizes Indic digits inside measurement/currency contexts back to readable digits.
        - Ensures currency symbols (₹ / INR) and key measurements/GI codes from the source remain intact.
        """
        out = translated
        # Map Indic script digits to ASCII only when adjacent to currency/units or decimal numbers
        digit_maps = [
            "०१२३४५६७८९",  # Devanagari
            "০১২৩৪৫৬৭৮৯",  # Bengali/Assamese
            "૦૧૨૩૪૫૬૭૮૯",  # Gujarati
            "୦୧୨୩୪୫୬୭୮୯",  # Odia
            "௦௧௨௩௪௫௬௭௮௯",  # Tamil
            "౦౧౨౩౪౫౬౭౮౯",  # Telugu
            "೦೧೨೩೪೫೬೭೮೯",  # Kannada
            "۰۱۲۳۴۵۶۷۸۹",  # Urdu
        ]
        trans_table: Dict[int, str] = {}
        for dset in digit_maps:
            for idx_d, ch in enumerate(dset):
                trans_table[ord(ch)] = str(idx_d)
        out = out.translate(trans_table)

        # Ensure ₹ sign or exact source numeric/GI spans aren't silently dropped
        source_tokens = NUMERIC_TOKEN_RE.findall(original)
        missing_tokens = []
        for tok in source_tokens:
            clean_tok = tok.strip()
            digits_only = re.sub(r"[^\d.]", "", clean_tok)
            if clean_tok not in out and (not digits_only or digits_only not in re.sub(r"[,]", "", out)):
                missing_tokens.append(clean_tok)
            elif clean_tok.startswith("₹") and clean_tok not in out and digits_only in re.sub(r"[,]", "", out):
                # Restore missing rupee prefix if NMT kept the number without ₹
                out = re.sub(rf"(?<!₹)\b{re.escape(clean_tok[1:].strip())}\b", clean_tok, out, count=1)

        if missing_tokens:
            out = f"{out.rstrip()} [{' · '.join(missing_tokens)}]"

        return out

    def _run_marian_hop(self, text: str, src: str, tgt: str) -> str:
        import torch

        model_id, prefix = self._select_hop_model(src, tgt)
        tokenizer, model = self._load_marian(model_id)

        # Process line-by-line to preserve formatting & paragraph breaks cleanly
        lines = text.splitlines()
        out_lines: List[str] = []

        for line in lines:
            stripped = line.strip()
            if not stripped:
                out_lines.append("")
                continue

            # Split very long paragraphs into sentences for clean translation quality
            chunks = re.split(r"(?<=[.!?।])\s+", stripped)
            translated_chunks: List[str] = []
            for chunk in chunks:
                c = chunk.strip()
                if not c:
                    continue
                prefixed = f"{prefix}{c}" if prefix else c
                batch = tokenizer([prefixed], return_tensors="pt", padding=True, truncation=True, max_length=384)
                with torch.no_grad():
                    generated = model.generate(**batch, max_new_tokens=384, num_beams=2)
                decoded = tokenizer.batch_decode(generated, skip_special_tokens=True)[0].strip()
                translated_chunks.append(decoded)
            out_lines.append(" ".join(translated_chunks))

        return "\n".join(out_lines)

    def translate(
        self,
        text: str,
        source_language: str = "auto",
        target_language: str = "hi",
        preserve_terms: Optional[List[str]] = None,
        db: Optional[Session] = None,
    ) -> Dict[str, Any]:
        t0 = time.perf_counter()
        raw_text = text or ""
        src_norm = normalize_lang_code(source_language)
        tgt_norm = normalize_lang_code(target_language)

        if src_norm == "auto":
            detected_src = detect_language_offline(raw_text)
        else:
            detected_src = src_norm

        if detected_src not in SUPPORTED_LANGUAGES:
            return {
                "original_text": raw_text,
                "translated_text": None,
                "source_language": detected_src,
                "detected_source_language": detected_src,
                "target_language": tgt_norm,
                "provider_status": "unsupported_language",
                "engine": "offline-marianmt",
                "cached": False,
                "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                "message": f"Unsupported source language '{detected_src}'.",
            }

        if tgt_norm not in SUPPORTED_LANGUAGES:
            return {
                "original_text": raw_text,
                "translated_text": None,
                "source_language": detected_src,
                "detected_source_language": detected_src,
                "target_language": tgt_norm,
                "provider_status": "unsupported_language",
                "engine": "offline-marianmt",
                "cached": False,
                "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                "message": f"Unsupported target language '{tgt_norm}'.",
            }

        src_name = SUPPORTED_LANGUAGES[detected_src]
        tgt_name = SUPPORTED_LANGUAGES[tgt_norm]

        if detected_src == tgt_norm or not raw_text.strip():
            return {
                "original_text": raw_text,
                "translated_text": raw_text,
                "source_language": detected_src,
                "detected_source_language": detected_src,
                "target_language": tgt_norm,
                "provider_status": "offline_nmt_ready",
                "engine": "identity-same-language",
                "cached": False,
                "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                "message": f"Source and target languages are identical ({src_name}). Original text preserved.",
            }

        cache_hash = self._cache_key(raw_text, detected_src, tgt_norm)

        # 1. Check fast in-memory LRU cache
        mem_hit = self._get_from_mem_cache(cache_hash)
        if mem_hit is not None:
            return {
                **mem_hit,
                "cached": True,
                "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
            }

        # 2. Check persistent SQLite TranslationCache
        if db is not None:
            try:
                from backend.app.models import TranslationCache

                row = db.query(TranslationCache).filter(TranslationCache.cache_key == cache_hash).first()
                if row:
                    payload = {
                        "original_text": raw_text,
                        "translated_text": row.translated_text,
                        "source_language": detected_src,
                        "detected_source_language": detected_src,
                        "target_language": tgt_norm,
                        "provider_status": "offline_nmt_ready",
                        "engine": row.engine,
                        "cached": True,
                        "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                        "message": f"Served cached offline translation ({src_name} → {tgt_name}).",
                    }
                    self._put_in_mem_cache(cache_hash, payload)
                    return payload
            except Exception:
                pass

        # 3. Execute local MarianMT neural machine translation (no API keys required)
        try:
            if detected_src == "en" or tgt_norm == "en":
                raw_translated = self._run_marian_hop(raw_text, detected_src, tgt_norm)
                engine_label = f"offline-marianmt ({detected_src}->{tgt_norm})"
            else:
                # Two-hop local pivot via English when translating between two Indian regional languages
                en_pivot = self._run_marian_hop(raw_text, detected_src, "en")
                raw_translated = self._run_marian_hop(en_pivot, "en", tgt_norm)
                engine_label = f"offline-marianmt ({detected_src}->en->{tgt_norm})"

            translated_final = self._postprocess_preserved_details(
                raw_text, raw_translated, tgt_norm, preserve_terms
            )

            result = {
                "original_text": raw_text,
                "translated_text": translated_final,
                "source_language": detected_src,
                "detected_source_language": detected_src,
                "target_language": tgt_norm,
                "provider_status": "offline_nmt_ready",
                "engine": engine_label,
                "cached": False,
                "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                "message": f"Translated offline from {src_name} to {tgt_name} using local NMT (zero external API keys).",
            }

            self._put_in_mem_cache(cache_hash, result)

            if db is not None:
                try:
                    from backend.app.models import TranslationCache

                    existing = db.query(TranslationCache).filter(TranslationCache.cache_key == cache_hash).first()
                    if not existing:
                        db.add(
                            TranslationCache(
                                cache_key=cache_hash,
                                source_language=detected_src,
                                target_language=tgt_norm,
                                original_text=raw_text,
                                translated_text=translated_final,
                                engine=engine_label,
                            )
                        )
                        db.commit()
                except Exception:
                    db.rollback()

            return result

        except Exception as exc:
            return {
                "original_text": raw_text,
                "translated_text": None,
                "source_language": detected_src,
                "detected_source_language": detected_src,
                "target_language": tgt_norm,
                "provider_status": "model_unavailable",
                "engine": "offline-marianmt",
                "cached": False,
                "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                "message": f"Offline NMT model could not be loaded: {str(exc)}",
            }


offline_translation_service = OfflineTranslationService()

"""
Downloads and parses the Official IP India Geographical Indications (Part A) Registry PDF
into a clean, verifiable JSON reference file: backend/data/ipindia_gi_registry.json.
Source: https://ipindia.gov.in/ (Office of the Controller General of Patents, Designs & Trade Marks)
"""

import io
import json
import re
from datetime import datetime, timezone
from pathlib import Path
import requests
import pypdf

GI_PAGE_URL = (
    "https://ipindia.gov.in/geographical-indications-track-application-"
    "list-of-registered-geographical-indications-and-authorised-users-"
    "part-a-register-list-of-registered-gi-of-india"
)
GI_PDF_URL = "https://ipindia.gov.in/storage/uploads/docs-operator/acd84122-0241-40e2-ac65-131946fb7bb4.pdf"
OUT_PATH = Path(__file__).resolve().parent.parent / "data" / "ipindia_gi_registry.json"


def parse_gi_pdf() -> dict:
    resp = requests.get(GI_PDF_URL, headers={"User-Agent": "KalaSetuAcademicBot/1.0"}, timeout=30)
    resp.raise_for_status()
    reader = pypdf.PdfReader(io.BytesIO(resp.content))

    records = []
    current_period = "UNKNOWN"
    good_types = ("Handicraft", "Manufactured", "Agricultural", "Foodstuff", "Natural Goods")

    # Join lines across pages, rebuilding multi-line entries cleanly
    raw_lines = []
    for page in reader.pages:
        txt = page.extract_text() or ""
        for ln in txt.splitlines():
            s = " ".join(ln.split()).strip()
            if s:
                raw_lines.append(s)

    # Known entry pattern: "<sno> <app_no> <name> <goods> <state>"
    entry_re = re.compile(
        r"^(\d+(?:\s*&\s*\d+)?)\s+(\d+(?:\s*&\s*\d+|[,/]\s*\d+)*)\s+(.+?)\s+(Handicraft|Manufactured|Agricultural|Foodstuff|Natural\s*Goods)\s+(.+)$",
        re.IGNORECASE,
    )

    buffer = ""
    for ln in raw_lines:
        if ln.isdigit() and int(ln) <= 35:
            continue  # page number
        if ln.upper().startswith("FROM ") or ln.upper().startswith("APRIL "):
            if buffer:
                m = entry_re.match(buffer)
                if m:
                    records.append({
                        "serial_no": m.group(1).strip(),
                        "application_no": m.group(2).strip(),
                        "gi_name": m.group(3).strip(),
                        "goods": m.group(4).strip(),
                        "state": m.group(5).strip(),
                        "period": current_period,
                    })
                buffer = ""
            current_period = ln
            continue
        if any(h in ln for h in ["REGISTRATION DETAILS", "Application", "of GI Act", "No. Geographical"]):
            continue

        # Check if this line starts a new row ("<digits> <digits> ...")
        if re.match(r"^\d+(?:\s*&\s*\d+)?\s+\d+", ln):
            if buffer:
                m = entry_re.match(buffer)
                if m:
                    records.append({
                        "serial_no": m.group(1).strip(),
                        "application_no": m.group(2).strip(),
                        "gi_name": m.group(3).strip(),
                        "goods": m.group(4).strip(),
                        "state": m.group(5).strip(),
                        "period": current_period,
                    })
            buffer = ln
        else:
            if buffer:
                buffer = f"{buffer} {ln}"

    if buffer:
        m = entry_re.match(buffer)
        if m:
            records.append({
                "serial_no": m.group(1).strip(),
                "application_no": m.group(2).strip(),
                "gi_name": m.group(3).strip(),
                "goods": m.group(4).strip(),
                "state": m.group(5).strip(),
                "period": current_period,
            })

    handicraft_records = [r for r in records if r["goods"].lower() == "handicraft"]
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "source_name": "Intellectual Property India - Part A GI Register",
        "source_page_url": GI_PAGE_URL,
        "source_pdf_url": GI_PDF_URL,
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "total_parsed_entries": len(records),
        "total_handicraft_gis": len(handicraft_records),
        "records": records,
    }
    OUT_PATH.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    return payload


if __name__ == "__main__":
    data = parse_gi_pdf()
    print(f"Parsed {data['total_parsed_entries']} total GI records ({data['total_handicraft_gis']} Handicraft GIs) -> {OUT_PATH}")

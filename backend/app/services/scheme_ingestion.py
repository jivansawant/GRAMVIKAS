import json
import logging
from pathlib import Path
from datetime import datetime, timezone
from typing import List, Dict, Any, Tuple
import httpx
from sqlalchemy.orm import Session

from app.models.scheme import Scheme
from app.core.config import settings

logger = logging.getLogger("gramvikas.schemes")
SEED_FILE_PATH = Path(__file__).resolve().parent.parent.parent / "data" / "seeds" / "schemes_seed.json"

class SchemeIngestionService:
    @staticmethod
    def normalize_eligibility(raw_record: Dict[str, Any]) -> Dict[str, Any]:
        """
        Normalize raw scheme eligibility metrics into a strict rule dictionary.
        Extracts min/max age, target occupations, income threshold, and land boundaries.
        """
        existing_json = raw_record.get("eligibility_json") or {}
        
        # Default criteria
        normalized = {
            "min_age": existing_json.get("min_age", 18),
            "max_age": existing_json.get("max_age", 80),
            "target_occupations": [o.lower() for o in existing_json.get("target_occupations", ["farmer"])],
            "max_income": existing_json.get("max_income", 300000),
            "min_land_acres": float(existing_json.get("min_land_acres", 0.0)),
            "max_land_acres": float(existing_json["max_land_acres"]) if existing_json.get("max_land_acres") is not None else None,
            "gender": existing_json.get("gender", "all").lower(),
        }

        # If raw text is available, enhance normalization with regex/heuristic parsing
        raw_text = raw_record.get("raw_eligibility_text", "").lower()
        if raw_text:
            if "artisan" in raw_text and "artisan" not in normalized["target_occupations"]:
                normalized["target_occupations"].append("artisan")
            if "laborer" in raw_text and "laborer" not in normalized["target_occupations"]:
                normalized["target_occupations"].append("laborer")
            if "unemployed" in raw_text and "unemployed" not in normalized["target_occupations"]:
                normalized["target_occupations"].append("unemployed")
            if "female" in raw_text or "women" in raw_text:
                normalized["gender"] = "female"

        return normalized

    @classmethod
    async def fetch_remote_schemes(cls) -> Tuple[List[Dict[str, Any]], str]:
        """
        Fetch schemes from remote public API (data.gov.in / myScheme) if reachable,
        or gracefully fall back to official seed JSON repository.
        """
        api_url = getattr(settings, "MYSCHEME_API_URL", None)
        if api_url:
            try:
                async with httpx.AsyncClient(timeout=6.0) as client:
                    response = await client.get(api_url)
                    if response.status_code == 200:
                        data = response.json()
                        records = data.get("records") or data.get("schemes") or data
                        if isinstance(records, list) and len(records) > 0:
                            return records, f"Public API ({api_url})"
            except Exception as e:
                logger.warning(f"Public API fetch failed ({str(e)}), using seed dataset fallback.")

        # Fallback to local official seeds
        if SEED_FILE_PATH.exists():
            with open(SEED_FILE_PATH, "r", encoding="utf-8") as f:
                seed_data = json.load(f)
                return seed_data, "Local Official Schemes Seed Repository"

        return [], "No data source available"

    @classmethod
    async def sync_schemes(cls, db: Session) -> Dict[str, Any]:
        """
        Ingest, normalize, and upsert government schemes into local SQLite.
        """
        records, source_name = await cls.fetch_remote_schemes()
        synced_count = 0

        for item in records:
            ext_id = item.get("external_api_id") or f"SCH-{item.get('id')}"
            normalized_eligibility = cls.normalize_eligibility(item)
            
            existing = db.query(Scheme).filter(Scheme.external_api_id == ext_id).first()
            if existing:
                existing.name = item.get("name", existing.name)
                existing.category = item.get("category", existing.category)
                existing.department = item.get("department", existing.department)
                existing.description = item.get("description", existing.description)
                existing.benefits = item.get("benefits", existing.benefits)
                existing.required_documents = item.get("required_documents", existing.required_documents)
                existing.source_url = item.get("source_url", existing.source_url)
                existing.eligibility_json = normalized_eligibility
                existing.last_synced_at = datetime.now(timezone.utc)
            else:
                new_scheme = Scheme(
                    external_api_id=ext_id,
                    name=item.get("name", "Untitled Scheme"),
                    category=item.get("category", "General Welfare"),
                    department=item.get("department", "Ministry of Rural Development"),
                    description=item.get("description", ""),
                    benefits=item.get("benefits", ""),
                    required_documents=item.get("required_documents", []),
                    source_url=item.get("source_url", ""),
                    eligibility_json=normalized_eligibility,
                    last_synced_at=datetime.now(timezone.utc),
                )
                db.add(new_scheme)
            synced_count += 1

        db.commit()
        return {
            "status": "success",
            "synced_count": synced_count,
            "source": source_name,
            "message": f"Successfully ingested {synced_count} schemes into local SQLite database."
        }

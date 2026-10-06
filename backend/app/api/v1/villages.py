from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.village import Village
from app.schemas.profile import VillageResponse, VillageCreate

router = APIRouter(prefix="/villages", tags=["Villages"])

DEFAULT_VILLAGES = [
    {"name": "Rampur", "district": "Pune", "state": "Maharashtra", "latitude": 18.5204, "longitude": 73.8567},
    {"name": "Shivpur", "district": "Satara", "state": "Maharashtra", "latitude": 17.6805, "longitude": 74.0183},
    {"name": "Anandpur", "district": "Kolhapur", "state": "Maharashtra", "latitude": 16.7050, "longitude": 74.2433},
    {"name": "Kalyanpur", "district": "Nashik", "state": "Maharashtra", "latitude": 19.9975, "longitude": 73.7898},
    {"name": "Sundarpur", "district": "Ahmednagar", "state": "Maharashtra", "latitude": 19.0952, "longitude": 74.7480},
]

@router.get("", response_model=List[VillageResponse])
def list_villages(db: Session = Depends(get_db)):
    """Retrieve list of all villages. Seeds default villages if table is empty."""
    villages = db.query(Village).order_by(Village.name.asc()).all()
    if not villages:
        # Seed initial villages
        for v in DEFAULT_VILLAGES:
            new_v = Village(
                name=v["name"],
                district=v["district"],
                state=v["state"],
                latitude=v["latitude"],
                longitude=v["longitude"]
            )
            db.add(new_v)
        db.commit()
        villages = db.query(Village).order_by(Village.name.asc()).all()
    return villages

@router.post("", response_model=VillageResponse, status_code=status.HTTP_201_CREATED)
def create_village(village_in: VillageCreate, db: Session = Depends(get_db)):
    """Add a new village to the system."""
    existing = db.query(Village).filter(Village.name.ilike(village_in.name)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Village with name '{village_in.name}' already exists"
        )
    village = Village(**village_in.model_dump())
    db.add(village)
    db.commit()
    db.refresh(village)
    return village

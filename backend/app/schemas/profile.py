from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator

class VillageBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    district: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class VillageCreate(VillageBase):
    pass

class VillageResponse(VillageBase):
    id: int

    class Config:
        from_attributes = True

class ProfileBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150, description="Citizen's full name")
    age: int = Field(..., ge=18, le=120, description="Age in years (18-120)")
    occupation: str = Field(..., min_length=2, max_length=50, description="e.g. farmer, artisan, laborer, small_business, unemployed")
    income_range: int = Field(..., ge=0, description="Annual household income in INR")
    land_ownership: float = Field(default=0.0, ge=0.0, le=1000.0, description="Land holding in acres")
    village_id: Optional[int] = Field(default=None, description="Associated village ID")

    @field_validator("occupation")
    @classmethod
    def normalize_occupation(cls, v: str) -> str:
        return v.strip().lower()

class ProfileCreate(ProfileBase):
    pass

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=150)
    age: Optional[int] = Field(None, ge=18, le=120)
    occupation: Optional[str] = Field(None, min_length=2, max_length=50)
    income_range: Optional[int] = Field(None, ge=0)
    land_ownership: Optional[float] = Field(None, ge=0.0, le=1000.0)
    village_id: Optional[int] = None

    @field_validator("occupation")
    @classmethod
    def normalize_occupation(cls, v: Optional[str]) -> Optional[str]:
        return v.strip().lower() if v else None

class ProfileResponse(ProfileBase):
    id: int
    user_id: int
    village: Optional[VillageResponse] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

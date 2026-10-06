from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class EligibilityCriteria(BaseModel):
    min_age: Optional[int] = Field(default=18, description="Minimum eligible age")
    max_age: Optional[int] = Field(default=100, description="Maximum eligible age")
    target_occupations: List[str] = Field(default_factory=list, description="List of target occupations, e.g. ['farmer', 'laborer']")
    max_income: Optional[int] = Field(default=None, description="Maximum eligible annual income in INR (None = no cap)")
    min_land_acres: Optional[float] = Field(default=0.0, description="Minimum land holding requirement")
    max_land_acres: Optional[float] = Field(default=None, description="Maximum land holding requirement (None = no cap)")
    gender: Optional[str] = Field(default="all", description="'all', 'female', 'male'")

class SchemeBase(BaseModel):
    external_api_id: str = Field(..., description="Unique scheme code / ID")
    name: str = Field(..., description="Full official title of scheme")
    category: str = Field(..., description="Domain category, e.g. Agriculture, Housing, Healthcare")
    department: str = Field(..., description="Nodal Ministry or Department")
    description: str = Field(..., description="Detailed description of the scheme")
    eligibility_json: Dict[str, Any] = Field(default_factory=dict, description="Normalized criteria dictionary")
    benefits: str = Field(..., description="Financial / in-kind benefits")
    required_documents: List[str] = Field(default_factory=list, description="List of required application documents")
    source_url: Optional[str] = Field(default=None, description="Official portal URL")

class SchemeCreate(SchemeBase):
    pass

class SchemeResponse(SchemeBase):
    id: int
    last_synced_at: datetime

    class Config:
        from_attributes = True

class SchemeListResponse(BaseModel):
    items: List[SchemeResponse]
    total: int
    limit: int
    offset: int

class SchemeSyncResponse(BaseModel):
    status: str
    synced_count: int
    source: str
    message: str

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator
from app.models.user import UserRole

class UserRegister(BaseModel):
    phone_number: str = Field(..., min_length=10, max_length=15, description="Citizen or official phone number")
    password: str = Field(..., min_length=6, description="Password (at least 6 characters)")
    role: UserRole = Field(default=UserRole.CITIZEN, description="CITIZEN or PANCHAYAT_OFFICIAL")

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        cleaned = v.strip().replace(" ", "").replace("-", "")
        if not cleaned.isdigit() and not (cleaned.startswith("+") and cleaned[1:].isdigit()):
            raise ValueError("Phone number must contain only digits and optional leading +")
        return cleaned

class UserLogin(BaseModel):
    phone_number: str = Field(..., description="Phone number")
    password: str = Field(..., description="Password")

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: UserRole
    phone_number: str
    user_id: int

class TokenPayload(BaseModel):
    sub: Optional[str] = None
    role: Optional[str] = None
    user_id: Optional[int] = None
    exp: Optional[int] = None

class UserResponse(BaseModel):
    id: int
    phone_number: str
    role: UserRole
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

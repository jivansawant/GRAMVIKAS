from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.db.session import Base

class CitizenProfile(Base):
    __tablename__ = "citizen_profiles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    village_id = Column(Integer, ForeignKey("villages.id", ondelete="SET NULL"), nullable=True, index=True)
    
    full_name = Column(String(150), nullable=False)
    age = Column(Integer, nullable=False)
    occupation = Column(String(50), nullable=False)  # 'farmer', 'artisan', 'laborer', 'small_business', 'unemployed'
    income_range = Column(Integer, nullable=False)   # Annual income in INR (e.g. 120000)
    land_ownership = Column(Float, default=0.0, nullable=False)  # Land area in acres (e.g. 2.5)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    user = relationship("User", back_populates="profile")
    village = relationship("Village", back_populates="citizen_profiles")

    def __repr__(self):
        return f"<CitizenProfile id={self.id} user_id={self.user_id} full_name={self.full_name}>"

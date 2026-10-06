from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, JSON, DateTime
from app.db.session import Base

class Scheme(Base):
    __tablename__ = "schemes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    external_api_id = Column(String(100), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False, index=True)
    category = Column(String(100), nullable=False, index=True)
    department = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    eligibility_json = Column(JSON, nullable=False, default=dict)
    benefits = Column(Text, nullable=False)
    required_documents = Column(JSON, nullable=False, default=list)
    source_url = Column(String(500), nullable=True)
    last_synced_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    def __repr__(self):
        return f"<Scheme id={self.id} name={self.name} category={self.category}>"

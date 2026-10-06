from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app.db.session import get_db
from app.models.scheme import Scheme
from app.schemas.scheme import SchemeResponse, SchemeListResponse, SchemeSyncResponse
from app.services.scheme_ingestion import SchemeIngestionService

router = APIRouter(prefix="/schemes", tags=["Schemes"])

@router.post("/sync", response_model=SchemeSyncResponse)
async def sync_schemes_endpoint(db: Session = Depends(get_db)):
    """
    Sync government schemes from public API (or fallback official seed repository)
    and update local SQLite scheme store.
    """
    result = await SchemeIngestionService.sync_schemes(db)
    return SchemeSyncResponse(**result)

@router.get("", response_model=SchemeListResponse)
async def list_schemes(
    category: Optional[str] = Query(None, description="Filter schemes by category"),
    search_query: Optional[str] = Query(None, description="Search by scheme name or keywords"),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """
    Retrieve paginated list of government schemes with search and category filtering.
    Automatically initializes default scheme dataset if empty.
    """
    query = db.query(Scheme)
    
    # Auto-seed if database has 0 schemes
    if query.count() == 0:
        await SchemeIngestionService.sync_schemes(db)
        query = db.query(Scheme)

    if category and category.lower() != "all":
        query = query.filter(func.lower(Scheme.category) == category.lower())

    if search_query:
        search_pattern = f"%{search_query.strip()}%"
        query = query.filter(
            or_(
                Scheme.name.ilike(search_pattern),
                Scheme.description.ilike(search_pattern),
                Scheme.department.ilike(search_pattern),
                Scheme.benefits.ilike(search_pattern)
            )
        )

    total = query.count()
    items = query.order_by(Scheme.id.asc()).offset(offset).limit(limit).all()

    return SchemeListResponse(
        items=items,
        total=total,
        limit=limit,
        offset=offset
    )

@router.get("/meta/categories", response_model=List[str])
def get_scheme_categories(db: Session = Depends(get_db)):
    """Get list of all distinct scheme categories."""
    categories = db.query(Scheme.category).distinct().all()
    return [c[0] for c in categories if c[0]]

@router.get("/{scheme_id}", response_model=SchemeResponse)
def get_scheme_detail(scheme_id: int, db: Session = Depends(get_db)):
    """Retrieve complete metadata and eligibility rules for a specific scheme."""
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Scheme with ID {scheme_id} not found"
        )
    return scheme

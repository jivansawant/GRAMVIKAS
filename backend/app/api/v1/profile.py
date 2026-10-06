from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.models.profile import CitizenProfile
from app.models.village import Village
from app.schemas.profile import ProfileCreate, ProfileUpdate, ProfileResponse
from app.api.deps import get_current_user

router = APIRouter(prefix="/profile", tags=["Citizen Profile"])

@router.get("", response_model=ProfileResponse)
def get_user_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieve the CitizenProfile for the currently authenticated user."""
    profile = db.query(CitizenProfile).filter(CitizenProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Citizen profile has not been created yet. Please complete your profile onboarding."
        )
    return profile

@router.put("", response_model=ProfileResponse)
def create_or_update_profile(
    profile_in: ProfileCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create or update the CitizenProfile for the currently authenticated user."""
    if profile_in.village_id:
        village = db.query(Village).filter(Village.id == profile_in.village_id).first()
        if not village:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Village with ID {profile_in.village_id} does not exist"
            )

    profile = db.query(CitizenProfile).filter(CitizenProfile.user_id == current_user.id).first()
    if profile:
        # Update existing
        profile.full_name = profile_in.full_name
        profile.age = profile_in.age
        profile.occupation = profile_in.occupation
        profile.income_range = profile_in.income_range
        profile.land_ownership = profile_in.land_ownership
        profile.village_id = profile_in.village_id
    else:
        # Create new
        profile = CitizenProfile(
            user_id=current_user.id,
            village_id=profile_in.village_id,
            full_name=profile_in.full_name,
            age=profile_in.age,
            occupation=profile_in.occupation,
            income_range=profile_in.income_range,
            land_ownership=profile_in.land_ownership,
        )
        db.add(profile)

    db.commit()
    db.refresh(profile)
    return profile

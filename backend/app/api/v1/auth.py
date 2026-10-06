from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.security import verify_password, get_password_hash, create_access_token
from app.models.user import User, UserRole
from app.schemas.user import UserRegister, UserLogin, Token, UserResponse
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register_user(
    user_in: UserRegister,
    db: Session = Depends(get_db)
):
    """Register a new user (CITIZEN or PANCHAYAT_OFFICIAL)."""
    existing_user = db.query(User).filter(User.phone_number == user_in.phone_number).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this phone number already exists"
        )
    
    hashed_password = get_password_hash(user_in.password)
    new_user = User(
        phone_number=user_in.phone_number,
        password_hash=hashed_password,
        role=user_in.role,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token = create_access_token(
        subject=new_user.phone_number,
        role=new_user.role.value if isinstance(new_user.role, UserRole) else str(new_user.role),
        user_id=new_user.id
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        role=new_user.role,
        phone_number=new_user.phone_number,
        user_id=new_user.id
    )

@router.post("/login", response_model=Token)
def login_user(
    credentials: UserLogin,
    db: Session = Depends(get_db)
):
    """Authenticate a user using JSON credentials and return JWT token."""
    user = db.query(User).filter(User.phone_number == credentials.phone_number).first()
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect phone number or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user account"
        )
    
    access_token = create_access_token(
        subject=user.phone_number,
        role=user.role.value if isinstance(user.role, UserRole) else str(user.role),
        user_id=user.id
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        phone_number=user.phone_number,
        user_id=user.id
    )

@router.post("/oauth2-login", response_model=Token, include_in_schema=True)
def oauth2_login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """OAuth2 compatible token login for Swagger UI."""
    user = db.query(User).filter(User.phone_number == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect phone number or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(
        subject=user.phone_number,
        role=user.role.value if isinstance(user.role, UserRole) else str(user.role),
        user_id=user.id
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        phone_number=user.phone_number,
        user_id=user.id
    )

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(
    current_user: User = Depends(get_current_user)
):
    """Retrieve profile data for the authenticated user."""
    return current_user

from typing import Generator, List, Callable
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.security import decode_access_token
from app.models.user import User, UserRole

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/v1/auth/login",
    auto_error=False
)

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """Validate JWT token and return current active user."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    if not token:
        raise credentials_exception
    
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
    
    phone_number: str = payload.get("sub")
    if phone_number is None:
        raise credentials_exception
    
    user = db.query(User).filter(User.phone_number == phone_number).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_0404_NOT_FOUND,
            detail="User not found"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_0400_BAD_REQUEST,
            detail="Inactive user account"
        )
    
    return user

def require_role(allowed_roles: List[UserRole]) -> Callable:
    """Dependency factory to enforce Role-Based Access Control (RBAC)."""
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_0403_FORBIDDEN,
                detail=f"Access denied: Requires one of {', '.join([r.value for r in allowed_roles])} roles"
            )
        return current_user
    return role_checker

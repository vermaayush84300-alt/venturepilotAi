from typing import Optional
from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.core.config import settings
from backend.app.models.user import User
from backend.app.schemas.user import UserResponse, UserUpdate

router = APIRouter(prefix="/profile", tags=["Profile"])

def get_current_user_id(x_user_id: Optional[str] = Header(None)) -> str:
    return x_user_id or settings.DEFAULT_USER_ID

@router.get("", response_model=UserResponse)
def get_user_profile(
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        # Auto-create default user if not exists
        user = User(
            id=user_id,
            full_name=settings.DEFAULT_USER_NAME,
            email=settings.DEFAULT_USER_EMAIL
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user

@router.put("", response_model=UserResponse)
def update_user_profile(
    profile_in: UserUpdate,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        user = User(
            id=user_id,
            full_name=settings.DEFAULT_USER_NAME,
            email=settings.DEFAULT_USER_EMAIL
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
    if profile_in.full_name is not None:
        user.full_name = profile_in.full_name.strip()
    if profile_in.email is not None:
        user.email = profile_in.email
        
    db.commit()
    db.refresh(user)
    return user

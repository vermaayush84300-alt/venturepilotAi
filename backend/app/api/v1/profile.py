from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.api.v1.auth import get_current_user
from backend.app.database.session import get_db
from backend.app.models.user import User
from backend.app.schemas.user import UserResponse, UserUpdate

router = APIRouter(prefix="/profile", tags=["Profile"])

def get_current_user_id(current_user: User = Depends(get_current_user)) -> str:
    return str(current_user.id)

@router.get("", response_model=UserResponse)
def get_user_profile(
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User profile not found.")
    return user

@router.put("", response_model=UserResponse)
def update_user_profile(
    profile_in: UserUpdate,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User profile not found.")
        
    if profile_in.full_name is not None:
        user.full_name = profile_in.full_name.strip()
    if profile_in.email is not None:
        user.email = profile_in.email
        
    db.commit()
    db.refresh(user)
    return user

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.models.user import User
from backend.app.models.notification import Notification
from backend.app.schemas.auth import UserRegister, UserLogin, TokenResponse, ForgotPasswordRequest, ResetPasswordRequest
from backend.app.core.security import get_password_hash, verify_password, create_access_token, decode_access_token
from backend.app.core.config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

def get_current_user(
    authorization: Optional[str] = Header(None),
    x_user_id: Optional[str] = Header(None),
    db: Session = Depends(get_db)
) -> User:
    # 1. Check Bearer Token
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        payload = decode_access_token(token)
        if payload and "sub" in payload:
            user = db.query(User).filter(User.id == payload["sub"]).first()
            if user:
                return user
                
    # Development-only compatibility for the prototype frontend. Never trust
    # a caller-supplied user ID in production.
    if settings.APP_ENV != "production" and x_user_id:
        user = db.query(User).filter(User.id == x_user_id).first()
        if user:
            return user
            
    # Preserve the original demo mode only for local development. In
    # production, every protected route requires a valid bearer token.
    if settings.APP_ENV != "production":
        default_user = db.query(User).filter(User.id == settings.DEFAULT_USER_ID).first()
        if default_user:
            return default_user
        
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication required. Please sign in."
    )

@router.post("/register", response_model=TokenResponse)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )
        
    hashed = get_password_hash(user_in.password)
    new_user = User(
        full_name=user_in.full_name.strip(),
        email=user_in.email.lower().strip(),
        hashed_password=hashed
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Add welcome notification
    welcome_notif = Notification(
        user_id=new_user.id,
        title="Welcome to StartupPilot AI! 🚀",
        message=f"Welcome {new_user.full_name}! Create your first startup project or explore the AI Intelligence engine.",
        type="success",
        link="/dashboard/startups/new"
    )
    db.add(welcome_notif)
    db.commit()
    
    token = create_access_token({"sub": new_user.id, "email": new_user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "full_name": new_user.full_name,
            "email": new_user.email,
            "theme": new_user.theme,
            "default_currency": new_user.default_currency,
            "default_country": new_user.default_country,
        }
    }

@router.post("/login", response_model=TokenResponse)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email.lower().strip()).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )
        
    if not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )
        
    token = create_access_token({"sub": user.id, "email": user.email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "theme": user.theme,
            "default_currency": user.default_currency,
            "default_country": user.default_country,
        }
    }

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "theme": current_user.theme,
        "default_currency": current_user.default_currency,
        "default_country": current_user.default_country,
        "notifications_enabled": current_user.notifications_enabled,
    }

@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    if settings.APP_ENV == "production":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Password recovery is not configured for this deployment.",
        )
    user = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if not user:
        # Don't reveal account existence for security, return mock code for dev
        return {"message": "If an account exists, a reset code has been generated.", "dev_reset_code": "RESET-2026"}
    return {
        "message": "Reset instructions generated.",
        "dev_reset_code": "RESET-2026"  # Prototype development reset code
    }

@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    if settings.APP_ENV == "production":
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Password recovery is not configured for this deployment.",
        )
    user = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if not user:
        raise HTTPException(status_code=400, detail="User account not found.")
    if req.reset_code != "RESET-2026":
        raise HTTPException(status_code=400, detail="Invalid or expired reset code.")
    user.hashed_password = get_password_hash(req.new_password)
    db.commit()
    return {"message": "Password reset successfully. You can now sign in with your new password."}

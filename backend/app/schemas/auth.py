from typing import Optional
from pydantic import BaseModel, Field

class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=150)
    password: str = Field(..., min_length=6, max_length=100)

class UserLogin(BaseModel):
    email: str = Field(..., min_length=5, max_length=150)
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class ForgotPasswordRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=150)

class ResetPasswordRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=150)
    reset_code: str
    new_password: str = Field(..., min_length=6)

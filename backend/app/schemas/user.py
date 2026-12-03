from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class UserBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=255)
    email: str = Field(..., pattern=r"^[^@]+@[^@]+\.[^@]+$")

class UserCreate(UserBase):
    pass

class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=255)
    email: Optional[str] = Field(None, pattern=r"^[^@]+@[^@]+\.[^@]+$")

class UserResponse(UserBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

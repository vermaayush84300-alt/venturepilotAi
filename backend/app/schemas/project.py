from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List

class ProjectActivityResponse(BaseModel):
    id: str
    project_id: str
    action: str
    description: str
    created_at: datetime

    class Config:
        from_attributes = True

class ProjectBase(BaseModel):
    startup_name: str = Field(..., min_length=2, max_length=255, description="Name of the startup")
    startup_idea: str = Field(..., min_length=10, description="Description of the startup idea")
    industry: str = Field(..., min_length=2, max_length=100)
    target_audience: str = Field(..., min_length=2)
    country: str = Field(..., min_length=2, max_length=100)
    available_budget: float = Field(default=0.0, ge=0.0)
    currency: str = Field(default="USD", max_length=10)
    startup_stage: str = Field(default="Idea", max_length=50)
    business_type: str = Field(default="B2B", max_length=50)

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    startup_name: Optional[str] = Field(None, min_length=2, max_length=255)
    startup_idea: Optional[str] = Field(None, min_length=10)
    industry: Optional[str] = None
    target_audience: Optional[str] = None
    country: Optional[str] = None
    available_budget: Optional[float] = Field(None, ge=0.0)
    currency: Optional[str] = None
    startup_stage: Optional[str] = None
    business_type: Optional[str] = None
    status: Optional[str] = None
    progress: Optional[int] = Field(None, ge=0, le=100)

class ProjectResponse(ProjectBase):
    id: str
    user_id: str
    status: str
    progress: int
    created_at: datetime
    updated_at: datetime
    activities: List[ProjectActivityResponse] = []

    class Config:
        from_attributes = True

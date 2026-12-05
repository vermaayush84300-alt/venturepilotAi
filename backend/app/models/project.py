import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Float, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.database.session import Base

class Project(Base):
    __tablename__ = "projects"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    startup_name = Column(String(255), nullable=False)
    startup_idea = Column(Text, nullable=False)
    industry = Column(String(100), nullable=False)
    target_audience = Column(Text, nullable=False)
    country = Column(String(100), nullable=False)
    available_budget = Column(Float, default=0.0)
    currency = Column(String(10), default="INR")
    startup_stage = Column(String(50), nullable=False, default="Idea")
    business_type = Column(String(50), nullable=False, default="B2B")
    status = Column(String(50), default="Active")
    progress = Column(Integer, default=10)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="projects")
    activities = relationship("ProjectActivity", back_populates="project", cascade="all, delete-orphan", order_by="desc(ProjectActivity.created_at)")

class ProjectActivity(Base):
    __tablename__ = "project_activity"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    action = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", back_populates="activities")

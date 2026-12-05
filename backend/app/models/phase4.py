import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Float, Integer, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from backend.app.database.session import Base

# 1. Health Assessments
class StartupHealthAssessment(Base):
    __tablename__ = "startup_health_assessments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    overall_score = Column(Integer, default=0)
    category_scores = Column(Text, nullable=False) # JSON encoded
    strengths = Column(Text, nullable=False) # JSON encoded list
    weaknesses = Column(Text, nullable=False) # JSON encoded list
    missing_info = Column(Text, nullable=False) # JSON encoded list
    recommendations = Column(Text, nullable=False) # JSON encoded list
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", backref="health_assessments")

# 2. Competitor Watchtower
class Competitor(Base):
    __tablename__ = "competitors"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    website = Column(String(255), nullable=True)
    comp_type = Column(String(50), default="Direct") # Direct, Indirect, Emerging
    pricing_model = Column(String(100), default="Subscription")
    observed_price = Column(String(100), default="Contact Sales")
    strengths = Column(Text, nullable=True)
    weaknesses = Column(Text, nullable=True)
    differentiation = Column(Text, nullable=True)
    position_x = Column(Float, default=50.0) # 0-100 on price/complexity
    position_y = Column(Float, default=50.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    project = relationship("Project", backref="competitor_records")

class CompetitorAnnouncement(Base):
    __tablename__ = "competitor_announcements"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    competitor_name = Column(String(255), nullable=False)
    title = Column(String(255), nullable=False)
    summary = Column(Text, nullable=False)
    category = Column(String(50), default="Product Launch") # Product Launch, Pricing Change, Partnership
    source_url = Column(String(500), nullable=True)
    published_date = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", backref="competitor_announcements")

# 3. SWOT & TOWS
class SWOTAssessment(Base):
    __tablename__ = "swot_assessments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    quadrant = Column(String(20), nullable=False) # Strengths, Weaknesses, Opportunities, Threats
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    impact = Column(String(20), default="High")
    category = Column(String(50), default="Market")
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", backref="swot_items")

class TOWSStrategy(Base):
    __tablename__ = "tows_strategies"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    strategy_type = Column(String(10), nullable=False) # SO, WO, ST, WT
    title = Column(String(255), nullable=False)
    explanation = Column(Text, nullable=False)
    recommended_action = Column(Text, nullable=False)
    priority = Column(String(20), default="High")
    is_converted = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", backref="tows_strategies")

# 4. Smart Roadmap Tasks & Milestones
class RoadmapTask(Base):
    __tablename__ = "roadmap_tasks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(30), default="To Do") # Backlog, To Do, In Progress, Blocked, Completed
    priority = Column(String(20), default="Medium") # Critical, High, Medium, Low
    owner = Column(String(100), default="Founder")
    due_date = Column(String(50), nullable=True)
    milestone = Column(String(100), default="Phase 1: Discovery")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    project = relationship("Project", backref="roadmap_tasks")

# 5. Investor Pitch Practice
class PitchPracticeSession(Base):
    __tablename__ = "pitch_practice_sessions"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    mode = Column(String(50), default="Critical Investor") # Beginner Investor, Critical Investor, Technical Investor
    score = Column(Integer, default=78)
    summary_report = Column(Text, nullable=True) # JSON encoded
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", backref="pitch_sessions")

class PitchPracticeQA(Base):
    __tablename__ = "pitch_practice_qa"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String(36), ForeignKey("pitch_practice_sessions.id"), nullable=False, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=True)
    feedback = Column(Text, nullable=True) # JSON evaluation
    score = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

# 6. Knowledge Vault Documents
class KnowledgeDocument(Base):
    __tablename__ = "knowledge_documents"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    category = Column(String(50), default="Market Research")
    extracted_text = Column(Text, nullable=True)
    file_size_bytes = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", backref="knowledge_docs")

class KnowledgeChunk(Base):
    __tablename__ = "knowledge_chunks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String(36), ForeignKey("knowledge_documents.id", ondelete="CASCADE"), nullable=False, index=True)
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    chunk_index = Column(Integer, nullable=False)
    page_number = Column(Integer, nullable=True)
    content = Column(Text, nullable=False)
    embedding = Column(Text, nullable=False)  # JSON float vector; stored in the existing SQL database.
    created_at = Column(DateTime, default=datetime.utcnow)
    document = relationship("KnowledgeDocument")

class ResearchRun(Base):
    __tablename__ = "research_runs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    query = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    citations = Column(Text, nullable=False, default="[]")
    created_at = Column(DateTime, default=datetime.utcnow)

class MLRun(Base):
    __tablename__ = "ml_runs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    task_type = Column(String(40), nullable=False)
    dataset_name = Column(String(255), nullable=False)
    feature_columns = Column(Text, nullable=False)
    metrics = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

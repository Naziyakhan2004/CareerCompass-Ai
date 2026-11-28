from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Integer, JSON, String
from database import Base


class UserProfileDB(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False, default="")
    email = Column(String(160), nullable=True, default="")
    college = Column(String(200), nullable=True, default="")
    degree = Column(String(200), nullable=True, default="")
    graduation_year = Column(String(20), nullable=True, default="")
    target_role = Column(String(160), nullable=True, default="")
    github_url = Column(String(255), nullable=True, default="")
    linkedin_url = Column(String(255), nullable=True, default="")
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))


class ResumeAnalysisDB(Base):
    __tablename__ = "resume_analyses"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    extracted_skills = Column(JSON, nullable=False, default=list)
    matched_skills = Column(JSON, nullable=False, default=list)
    missing_skills = Column(JSON, nullable=False, default=list)
    match_score = Column(Integer, nullable=False, default=0)
    education = Column(JSON, nullable=False, default=list)
    strengths = Column(JSON, nullable=False, default=list)
    suggestions = Column(JSON, nullable=False, default=list)
    analyzed_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
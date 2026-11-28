from typing import List
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from docx import Document
import io

from analyzer import analyze_resume, extract_skills
from database import Base, engine, get_db
from models import ResumeAnalysisDB, UserProfileDB
from recommender import recommend_careers
from roadmap_generator import generate_roadmap

# Create PostgreSQL tables automatically if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="CareerCompass AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CareerRecommendationRequest(BaseModel):
    skills: List[str] = []


class RoadmapRequest(BaseModel):
    target_role: str = ""
    missing_skills: List[str] = []
    current_skills: List[str] = []


class JobMatchRequest(BaseModel):
    resume_skills: List[str] = []
    job_description: str = ""


class UserProfilePayload(BaseModel):
    fullName: str
    email: str = ""
    college: str = ""
    degree: str = ""
    graduationYear: str = ""
    targetRole: str = ""
    githubUrl: str = ""
    linkedinUrl: str = ""


@app.get("/")
def home():
    return {"message": "CareerCompass AI Backend is actively running with PostgreSQL."}


@app.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    job_description: str = Form(""),
    db: Session = Depends(get_db),
):
    filename = file.filename or ""
    extension = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""

    if extension not in ["pdf", "docx"]:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Please upload a PDF or DOCX document.",
        )

    content = await file.read()
    if not content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded document is empty. Please provide a valid file.",
        )

    try:
        if extension == "pdf":
            from pymupdf import open as open_pdf

            pdf = open_pdf(stream=content, filetype="pdf")
            text = "\n".join(page.get_text() for page in pdf)
            pdf.close()
        else:
            document = Document(io.BytesIO(content))
            text = "\n".join(paragraph.text for paragraph in document.paragraphs)
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Document processing failed. Ensure the file is a valid, uncorrupted PDF or DOCX.",
        )

    if not text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text detected. If this is a scanned document, OCR processing is required.",
        )

    analysis = analyze_resume(text=text, job_description=job_description)

    # Save analysis record to PostgreSQL
    db_record = ResumeAnalysisDB(
        filename=filename,
        extracted_skills=analysis.get("extracted_skills", []),
        matched_skills=analysis.get("matched_skills", []),
        missing_skills=analysis.get("missing_skills", []),
        match_score=analysis.get("match_score", 0),
        education=analysis.get("education", []),
        strengths=analysis.get("strengths", []),
        suggestions=analysis.get("suggestions", []),
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)

    return {
        "id": db_record.id,
        "filename": filename,
        "message": "Resume analyzed and saved to database successfully.",
        "extracted_text": text,
        "character_count": len(text),
        **analysis,
    }


@app.get("/latest-analysis")
def get_latest_analysis(db: Session = Depends(get_db)):
    record = db.query(ResumeAnalysisDB).order_by(ResumeAnalysisDB.id.desc()).first()
    if not record:
        return {"analysis": None}
    return {
        "analysis": {
            "filename": record.filename,
            "extracted_skills": record.extracted_skills or [],
            "matched_skills": record.matched_skills or [],
            "missing_skills": record.missing_skills or [],
            "match_score": record.match_score or 0,
            "education": record.education or [],
            "strengths": record.strengths or [],
            "suggestions": record.suggestions or [],
            "analyzed_at": record.analyzed_at.isoformat() if record.analyzed_at else "",
        }
    }


@app.post("/match-job")
def match_job_description(payload: JobMatchRequest, db: Session = Depends(get_db)):
    jd_text = payload.job_description.strip()
    if len(jd_text) < 30:
        raise HTTPException(
            status_code=400,
            detail="The job description is too short. Please paste at least 30 characters.",
        )

    required_skills = extract_skills(jd_text)
    if not required_skills:
        raise HTTPException(
            status_code=400,
            detail="No recognized technical skills were found in this job description. Try including skills like Python, React, or SQL.",
        )

    resume_skills_lower = {s.strip().lower() for s in payload.resume_skills if s and s.strip()}
    matched_skills = [s for s in required_skills if s.lower() in resume_skills_lower]
    missing_skills = [s for s in required_skills if s.lower() not in resume_skills_lower]
    match_score = round((len(matched_skills) / len(required_skills)) * 100)

    # Update latest resume analysis record in PostgreSQL with new job match
    latest = db.query(ResumeAnalysisDB).order_by(ResumeAnalysisDB.id.desc()).first()
    if latest:
        latest.matched_skills = matched_skills
        latest.missing_skills = missing_skills
        latest.match_score = match_score
        db.commit()

    return {
        "required_skills": required_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_score": match_score,
    }


@app.post("/recommend-careers")
def get_career_recommendations(payload: CareerRecommendationRequest):
    recommendations = recommend_careers(payload.skills)
    return {
        "skills_count": len(payload.skills),
        "recommendations": recommendations,
    }


@app.post("/generate-roadmap")
def get_learning_roadmap(payload: RoadmapRequest):
    target_role = payload.target_role.strip()
    missing_skills = list(payload.missing_skills)

    if not target_role and not missing_skills and payload.current_skills:
        top_careers = recommend_careers(payload.current_skills, top_n=1)
        if top_careers:
            target_role = top_careers[0]["title"]
            missing_skills = top_careers[0]["gaps"]

    return generate_roadmap(
        target_role=target_role,
        missing_skills=missing_skills,
        current_skills=payload.current_skills,
    )


@app.get("/profile")
def get_profile(db: Session = Depends(get_db)):
    profile = db.query(UserProfileDB).order_by(UserProfileDB.id.asc()).first()
    if not profile:
        return {"profile": None}
    return {
        "profile": {
            "fullName": profile.full_name or "",
            "email": profile.email or "",
            "college": profile.college or "",
            "degree": profile.degree or "",
            "graduationYear": profile.graduation_year or "",
            "targetRole": profile.target_role or "",
            "githubUrl": profile.github_url or "",
            "linkedinUrl": profile.linkedin_url or "",
        }
    }


@app.put("/profile")
def save_profile(payload: UserProfilePayload, db: Session = Depends(get_db)):
    profile = db.query(UserProfileDB).order_by(UserProfileDB.id.asc()).first()
    if not profile:
        profile = UserProfileDB()
        db.add(profile)

    profile.full_name = payload.fullName.strip()
    profile.email = payload.email.strip()
    profile.college = payload.college.strip()
    profile.degree = payload.degree.strip()
    profile.graduation_year = payload.graduationYear.strip()
    profile.target_role = payload.targetRole.strip()
    profile.github_url = payload.githubUrl.strip()
    profile.linkedin_url = payload.linkedinUrl.strip()

    db.commit()
    db.refresh(profile)

    return {"message": "Profile saved to PostgreSQL successfully.", "id": profile.id}
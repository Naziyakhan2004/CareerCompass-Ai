import re
from typing import Dict, List, Set, Tuple
import spacy

# Load spaCy NLP model once at startup
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    raise RuntimeError(
        "SpaCy model 'en_core_web_sm' not found. Run: python -m spacy download en_core_web_sm"
    )

# Canonical skill name -> list of lowercase aliases for boundary-safe matching
SKILL_ALIASES: Dict[str, List[str]] = {
    "Python": ["python"],
    "Java": ["java"],
    "C++": ["c++"],
    "C#": ["c#"],
    "JavaScript": ["javascript"],
    "TypeScript": ["typescript"],
    "HTML": ["html", "html5"],
    "CSS": ["css", "css3"],
    "Tailwind CSS": ["tailwind", "tailwind css", "tailwindcss"],
    "Bootstrap": ["bootstrap"],
    "React": ["react", "reactjs", "react.js"],
    "Next.js": ["next.js", "nextjs"],
    "Angular": ["angular", "angularjs"],
    "Vue.js": ["vue", "vue.js", "vuejs"],
    "Node.js": ["node.js", "nodejs"],
    "Express": ["express", "express.js", "expressjs"],
    "FastAPI": ["fastapi"],
    "Django": ["django"],
    "Flask": ["flask"],
    "Spring Boot": ["spring boot", "springboot"],
    "PHP": ["php"],
    "Ruby": ["ruby"],
    "REST APIs": ["rest api", "rest apis", "restful api", "restful apis"],
    "GraphQL": ["graphql"],
    "SQL": ["sql"],
    "MySQL": ["mysql"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MongoDB": ["mongodb"],
    "Firebase": ["firebase"],
    "Redis": ["redis"],
    "Git": ["git"],
    "GitHub": ["github"],
    "Docker": ["docker"],
    "Kubernetes": ["kubernetes"],
    "AWS": ["aws", "amazon web services"],
    "Azure": ["azure", "microsoft azure"],
    "GCP": ["gcp", "google cloud"],
    "Linux": ["linux"],
    "CI/CD": ["ci/cd", "github actions", "jenkins"],
    "Machine Learning": ["machine learning"],
    "Deep Learning": ["deep learning"],
    "NLP": ["nlp", "natural language processing"],
    "Computer Vision": ["computer vision"],
    "Data Analysis": ["data analysis", "data analytics"],
    "Data Science": ["data science"],
    "Pandas": ["pandas"],
    "NumPy": ["numpy"],
    "Scikit-learn": ["scikit-learn", "sklearn"],
    "TensorFlow": ["tensorflow"],
    "PyTorch": ["pytorch"],
    "spaCy": ["spacy"],
    "OpenCV": ["opencv"],
    "Power BI": ["power bi"],
    "Tableau": ["tableau"],
    "Excel": ["excel", "ms excel", "microsoft excel"],
    "Data Structures": ["data structures", "dsa"],
    "Algorithms": ["algorithms", "dsa"],
    "OOP": ["oop", "oops", "object oriented programming", "object-oriented programming"],
    "DBMS": ["dbms", "database management"],
    "Operating Systems": ["operating systems", "operating system"],
    "Computer Networks": ["computer networks", "networking"],
    "System Design": ["system design"],
    "Figma": ["figma"],
    "Agile": ["agile", "scrum"],
    "Communication": ["communication"],
    "Teamwork": ["teamwork", "collaboration"],
    "Leadership": ["leadership"],
    "Problem Solving": ["problem solving", "problem-solving"],
}

FRONTEND_SKILLS = {"HTML", "CSS", "Tailwind CSS", "Bootstrap", "JavaScript", "TypeScript", "React", "Next.js", "Angular", "Vue.js"}
BACKEND_SKILLS = {"Node.js", "Express", "FastAPI", "Django", "Flask", "Spring Boot", "PHP", "Ruby", "REST APIs", "GraphQL"}
DATABASE_SKILLS = {"SQL", "MySQL", "PostgreSQL", "MongoDB", "Firebase", "Redis", "DBMS"}
DATA_ML_SKILLS = {"Machine Learning", "Deep Learning", "NLP", "Computer Vision", "Data Analysis", "Data Science", "Pandas", "NumPy", "Scikit-learn", "TensorFlow", "PyTorch", "spaCy", "OpenCV", "Power BI", "Tableau"}
CLOUD_DEVOPS_SKILLS = {"Docker", "Kubernetes", "AWS", "Azure", "GCP", "Linux", "CI/CD"}

# Pre-compile boundary-safe regex patterns (prevents "java" matching "javascript" or "git" matching "digital")
COMPILED_SKILL_PATTERNS: Dict[str, List[re.Pattern]] = {
    canonical: [
        re.compile(rf"(?<![a-zA-Z0-9+#.]){re.escape(alias)}(?![a-zA-Z0-9+#])", re.IGNORECASE)
        for alias in aliases
    ]
    for canonical, aliases in SKILL_ALIASES.items()
}

# Strict pattern for standalone "C" programming language
C_LANG_PATTERN = re.compile(
    r"(?:(?<![a-zA-Z0-9+#.])C(?=[,\s/|•;)]|$)|(?:\bc\s+(?:programming|language)\b))",
    re.MULTILINE,
)

EDUCATION_HEADING_RE = re.compile(
    r"^(?:education|educational\s+qualifications?|academic\s+background|academic\s+qualifications?|qualifications?)\s*:?$",
    re.IGNORECASE,
)

OTHER_SECTION_HEADING_RE = re.compile(
    r"^(?:experience|work\s+experience|professional\s+experience|internships?|projects?|academic\s+projects?|personal\s+projects?|skills?|technical\s+skills?|core\s+competencies|certifications?|certificates?|achievements?|awards?|honors?|summary|professional\s+summary|objective|career\s+objective|profile|extracurriculars?|activities|positions?\s+of\s+responsibility|languages?|interests?|hobbies|publications?|references?)\s*:?$",
    re.IGNORECASE,
)

DEGREE_RE = re.compile(
    r"\b("
    r"b\.?\s*tech|bachelor(?:'s)?\s+of\s+technology|b\.?\s*e\.?(?=\s|$|,|\()|bachelor(?:'s)?\s+of\s+engineering|"
    r"b\.?\s*sc|bachelor(?:'s)?\s+of\s+science|b\.?\s*c\.?\s*a|bachelor(?:'s)?\s+of\s+computer|"
    r"b\.?\s*b\.?\s*a|b\.?\s*com|bachelor(?:'s)?\s+(?:of|in)\s+[a-z][a-z\s&]+|"
    r"m\.?\s*tech|master(?:'s)?\s+of\s+technology|m\.?\s*e\.?(?=\s|$|,|\()|m\.?\s*sc|m\.?\s*c\.?\s*a|m\.?\s*b\.?\s*a|"
    r"master(?:'s)?\s+(?:of|in)\s+[a-z][a-z\s&]+|ph\.?\s*d|diploma\s+in\s+[a-z][a-z\s&]+|"
    r"higher\s+secondary|senior\s+secondary|secondary\s+school|class\s*(?:xii|12th|12|x|10th|10)|"
    r"12th\s*(?:grade|board|standard|cbse|icse)?|10th\s*(?:grade|board|standard|cbse|icse)?|"
    r"hsc|ssc|intermediate|matriculation"
    r")\b",
    re.IGNORECASE,
)

INSTITUTION_RE = re.compile(
    r"\b(university|institute|college|school|academy|polytechnic|vidyalaya|iit|nit|iiit|bits|cbse|icse|rbse|board)\b",
    re.IGNORECASE,
)

YEAR_RANGE_RE = re.compile(
    r"\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?"
    r"((?:19|20)\d{2})\s*(?:[-–—/]|to)\s*"
    r"(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?"
    r"((?:19|20)\d{2}|Present|Current|Ongoing|Expected)\b"
    r"|\bExpected\s+((?:19|20)\d{2})\b"
    r"|\b((?:19|20)\d{2})\b",
    re.IGNORECASE,
)

SCORE_RE = re.compile(
    r"(?:"
    r"(?:CGPA|SGPA|GPA)\s*[:\-–]?\s*\d+(?:\.\d+)?(?:\s*/\s*\d+(?:\.\d+)?)?|"
    r"\d+(?:\.\d+)?\s*/\s*(?:10(?:\.0)?|4(?:\.0)?)\s*(?:CGPA|GPA)?|"
    r"(?:Percentage|Aggregate|Score|Marks)?\s*[:\-–]?\s*\d{2,3}(?:\.\d+)?\s*%"
    r")",
    re.IGNORECASE,
)


def extract_skills(text: str) -> List[str]:
    """Extracts technical and core skills using boundary-safe regex matching."""
    found: Set[str] = set()
    for canonical, patterns in COMPILED_SKILL_PATTERNS.items():
        if any(pattern.search(text) for pattern in patterns):
            found.add(canonical)

    if C_LANG_PATTERN.search(text):
        found.add("C")

    return sorted(found)


def _clean_line(line: str) -> str:
    return re.sub(r"\s+", " ", line.replace("•", " ").replace("▪", " ")).strip(" |-–—•,:")


def _extract_education_section_lines(lines: List[str]) -> List[str]:
    """Returns lines inside the Education section if an explicit heading exists."""
    start_idx = -1
    for i, line in enumerate(lines):
        cleaned = re.sub(r"[^a-zA-Z\s:]", "", line).strip()
        if len(cleaned) <= 40 and EDUCATION_HEADING_RE.match(cleaned):
            start_idx = i + 1
            break

    if start_idx == -1:
        return []

    section_lines: List[str] = []
    for line in lines[start_idx:]:
        cleaned = re.sub(r"[^a-zA-Z\s:]", "", line).strip()
        if len(cleaned) <= 40 and OTHER_SECTION_HEADING_RE.match(cleaned):
            break
        section_lines.append(line)

    return section_lines


def _extract_years_and_score(block_text: str) -> Tuple[str, str]:
    years = ""
    year_match = YEAR_RANGE_RE.search(block_text)
    if year_match:
        years = year_match.group(0).strip()

    score = ""
    score_match = SCORE_RE.search(block_text)
    if score_match:
        score = re.sub(r"\s+", " ", score_match.group(0)).strip(" :-–")

    return years, score


def _find_school_in_block(block_lines: List[str], degree_line: str) -> str:
    # 1. Check inline split on pipe/tab/double-space in degree line
    if "|" in degree_line:
        parts = [p.strip() for p in degree_line.split("|") if p.strip()]
        for part in parts:
            if not DEGREE_RE.search(part) and INSTITUTION_RE.search(part):
                cleaned = SCORE_RE.sub("", YEAR_RANGE_RE.sub("", part))
                return _clean_line(cleaned)

    # 2. Check other lines in the cluster for institution keywords
    for line in block_lines:
        if line == degree_line:
            continue
        if INSTITUTION_RE.search(line):
            cleaned = SCORE_RE.sub("", YEAR_RANGE_RE.sub("", line))
            candidate = _clean_line(cleaned)
            if candidate and not DEGREE_RE.fullmatch(candidate):
                return candidate

    # 3. Fallback: use spaCy NER (ORG entities) across other lines in the cluster
    other_text = "\n".join(line for line in block_lines if line != degree_line)
    if other_text.strip():
        doc = nlp(other_text)
        for ent in doc.ents:
            if ent.label_ == "ORG" and len(ent.text.strip()) > 3:
                return _clean_line(ent.text)

    return "Institution not specified"


def extract_education(text: str) -> List[Dict[str, str]]:
    """Extracts structured education entries {degree, school, years, score} from resume text."""
    raw_lines = [line.strip() for line in text.splitlines() if line.strip()]
    section_lines = _extract_education_section_lines(raw_lines)
    target_lines = section_lines if section_lines else raw_lines

    degree_indices = [i for i, line in enumerate(target_lines) if DEGREE_RE.search(line)]
    entries: List[Dict[str, str]] = []
    seen_degrees: Set[str] = set()
    used_indices: Set[int] = set()

    for pos, idx in enumerate(degree_indices):
        next_deg_idx = degree_indices[pos + 1] if pos + 1 < len(degree_indices) else len(target_lines)
        block_indices: List[int] = []

        # Include previous line if it looks like an institution name (school-above-degree format)
        if idx - 1 >= 0 and (idx - 1) not in used_indices and INSTITUTION_RE.search(target_lines[idx - 1]):
            block_indices.append(idx - 1)

        block_indices.append(idx)

        # Include up to 2 following lines before the next degree entry
        for follow_idx in range(idx + 1, min(idx + 3, next_deg_idx)):
            block_indices.append(follow_idx)

        used_indices.update(block_indices)
        block_lines = [target_lines[i] for i in block_indices]
        block_text = " | ".join(block_lines)

        years, score = _extract_years_and_score(block_text)
        degree_line = target_lines[idx]
        school = _find_school_in_block(block_lines, degree_line)

        # Clean degree string by removing inline school, year, and score fragments
        degree_clean = degree_line
        if "|" in degree_clean:
            for part in degree_clean.split("|"):
                if DEGREE_RE.search(part):
                    degree_clean = part
                    break
        if school != "Institution not specified":
            degree_clean = degree_clean.replace(school, "")
        degree_clean = SCORE_RE.sub("", degree_clean)
        degree_clean = YEAR_RANGE_RE.sub("", degree_clean)
        degree_clean = _clean_line(degree_clean)

        if not degree_clean or degree_clean.lower() in seen_degrees:
            continue

        seen_degrees.add(degree_clean.lower())
        entries.append(
            {
                "degree": degree_clean,
                "school": school,
                "years": years,
                "score": score,
            }
        )

        if len(entries) >= 5:
            break

    # Graceful fallback: explicit Education section exists but uses non-standard degree phrasing
    if not entries and section_lines:
        combined = " | ".join(section_lines[:4])
        years, score = _extract_years_and_score(combined)
        school = _find_school_in_block(section_lines[:4], "")
        first_line = _clean_line(SCORE_RE.sub("", YEAR_RANGE_RE.sub("", section_lines[0])))
        if first_line:
            entries.append(
                {
                    "degree": first_line,
                    "school": school if school != first_line else "Institution not specified",
                    "years": years,
                    "score": score,
                }
            )

    return entries


def _has_strong_academic_score(education: List[Dict[str, str]]) -> str:
    for item in education:
        score = item.get("score", "")
        cgpa_match = re.search(r"(\d+(?:\.\d+)?)\s*(?:/\s*10)?", score)
        pct_match = re.search(r"(\d{2,3}(?:\.\d+)?)\s*%", score)
        if pct_match and float(pct_match.group(1)) >= 75:
            return f"{pct_match.group(1)}%"
        if cgpa_match and ("cgpa" in score.lower() or "/10" in score.replace(" ", "")):
            val = float(cgpa_match.group(1))
            if 7.5 <= val <= 10.0:
                return f"CGPA {val}"
    return ""


def generate_strengths_and_suggestions(
    text: str,
    skills: List[str],
    education: List[Dict[str, str]],
    matched_skills: List[str],
    missing_skills: List[str],
    match_score: int,
    has_jd: bool,
) -> Tuple[List[str], List[str]]:
    """Generates evidence-based strengths and actionable suggestions from actual resume content."""
    text_lower = text.lower()
    skill_set = set(skills)
    words = re.findall(r"\b\w+\b", text)
    word_count = len(words)

    strengths: List[str] = []
    suggestions: List[str] = []

    # --- Detect structural signals ---
    has_projects = bool(re.search(r"\b(projects?|built|developed|implemented|created)\b", text_lower))
    has_experience = bool(re.search(r"\b(internship|intern|work experience|professional experience|employment|worked at)\b", text_lower))
    has_summary = bool(re.search(r"\b(summary|objective|about me|profile)\b", text_lower))
    has_certifications = bool(re.search(r"\b(certifications?|certified|coursera|udemy|nptel|hackathon|award|winner)\b", text_lower))
    has_github = bool(re.search(r"github\.com|gitlab\.com|portfolio", text_lower))
    has_linkedin = bool(re.search(r"linkedin\.com", text_lower))
    has_metrics = bool(
        re.search(
            r"\b(?:reduced|improved|increased|achieved|boosted|saved|optimized|handled|served|accuracy|precision|faster)\b.{0,40}\d+%?|\b\d+\s*%\s*(?:improvement|reduction|increase|accuracy|faster|growth)\b",
            text_lower,
        )
    )

    # --- Build Strengths ---
    fe_found = sorted(skill_set & FRONTEND_SKILLS)
    be_found = sorted(skill_set & BACKEND_SKILLS)
    db_found = sorted(skill_set & DATABASE_SKILLS)
    ml_found = sorted(skill_set & DATA_ML_SKILLS)
    cloud_found = sorted(skill_set & CLOUD_DEVOPS_SKILLS)

    if fe_found and (be_found or db_found):
        sample = ", ".join((fe_found[:2] + be_found[:2] + db_found[:1])[:5])
        strengths.append(f"Balanced full-stack technical foundation across {sample}.")
    elif fe_found:
        strengths.append(f"Solid frontend development toolkit including {', '.join(fe_found[:4])}.")
    elif be_found:
        strengths.append(f"Strong backend engineering skills covering {', '.join(be_found[:4])}.")

    if ml_found:
        strengths.append(f"Relevant data and AI/ML capabilities with {', '.join(ml_found[:4])}.")

    if cloud_found:
        strengths.append(f"Exposure to modern cloud and DevOps tools ({', '.join(cloud_found[:3])}).")

    if has_jd and match_score >= 60 and matched_skills:
        strengths.append(
            f"Strong alignment ({match_score}% match) with the target job description across {len(matched_skills)} required skills."
        )

    if has_experience:
        strengths.append("Includes practical internship or industry work experience.")

    if has_projects:
        strengths.append("Demonstrates applied technical work through hands-on projects.")

    strong_score = _has_strong_academic_score(education)
    if strong_score:
        strengths.append(f"Strong academic performance highlighted ({strong_score}).")
    elif education:
        strengths.append(f"Clear academic background identified ({education[0]['degree']}).")

    if has_metrics:
        strengths.append("Uses quantified metrics to demonstrate measurable project or work impact.")

    if has_certifications:
        strengths.append("Shows continuous learning through certifications, competitions, or achievements.")

    if has_github and has_linkedin:
        strengths.append("Provides verifiable online profiles (GitHub and LinkedIn) for recruiters.")

    if not strengths:
        if skills:
            strengths.append(f"Clearly lists {len(skills)} recognizable technical skills ({', '.join(skills[:4])}).")
        else:
            strengths.append("Resume text is cleanly readable by ATS parsers without image-lock issues.")

    # --- Build Improvement Suggestions ---
    if has_jd and missing_skills:
        top_missing = ", ".join(missing_skills[:5])
        suggestions.append(
            f"Close the target role skill gap by building projects or coursework with: {top_missing}."
        )
    elif not has_jd:
        suggestions.append(
            "Paste a target Job Description above to identify role-specific missing skills and get an accurate match score."
        )

    if not has_metrics:
        suggestions.append(
            "Add quantified results to your projects and experience (e.g., 'reduced load time by 35%' or 'achieved 92% model accuracy')."
        )

    if not has_github:
        suggestions.append(
            "Include direct GitHub repository or live deployment links so recruiters can verify your code."
        )

    if not has_linkedin:
        suggestions.append(
            "Add a clickable LinkedIn profile URL in the contact header."
        )

    if not has_summary:
        suggestions.append(
            "Add a concise 2–3 line professional summary tailored to your target software or data role."
        )

    if not has_projects:
        suggestions.append(
            "Add a dedicated Projects section detailing 2–3 practical builds with tech stack and outcomes."
        )

    if not has_experience:
        suggestions.append(
            "Highlight internships, open-source contributions, or collaborative academic projects to strengthen practical credibility."
        )

    if not education:
        suggestions.append(
            "Format your Education section clearly with degree title, institution name, graduation years, and CGPA/percentage."
        )

    if "Git" not in skill_set and "GitHub" not in skill_set:
        suggestions.append(
            "List version control tools such as Git and GitHub, which are expected in almost all software roles."
        )

    if word_count < 160:
        suggestions.append(
            "Your resume appears brief; expand project descriptions with concrete technical responsibilities and tools used."
        )
    elif word_count > 1000:
        suggestions.append(
            "Your resume is quite lengthy; tighten bullet points to keep it concise and ATS-friendly (1 page for freshers)."
        )

    return strengths[:6], suggestions[:6]


def analyze_resume(text: str, job_description: str = "") -> Dict:
    """Runs complete Module 3 + Module 4 offline NLP analysis."""
    # Run spaCy pipeline to verify token/entity parsing on resume text
    _ = nlp(text[:4000])

    resume_skills = extract_skills(text)
    education = extract_education(text)

    matched_skills: List[str] = []
    missing_skills: List[str] = []
    match_score = 0
    has_jd = bool(job_description.strip())

    if has_jd:
        jd_skills = extract_skills(job_description)
        if jd_skills:
            resume_skills_lower = {s.lower() for s in resume_skills}
            for skill in jd_skills:
                if skill.lower() in resume_skills_lower:
                    matched_skills.append(skill)
                else:
                    missing_skills.append(skill)
            match_score = round((len(matched_skills) / len(jd_skills)) * 100)

    strengths, suggestions = generate_strengths_and_suggestions(
        text=text,
        skills=resume_skills,
        education=education,
        matched_skills=matched_skills,
        missing_skills=missing_skills,
        match_score=match_score,
        has_jd=has_jd,
    )

    return {
        "extracted_skills": resume_skills,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "match_score": match_score,
        "education": education,
        "strengths": strengths,
        "suggestions": suggestions,
    }
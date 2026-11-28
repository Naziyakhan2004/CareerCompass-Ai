from typing import Dict, List, Set

# Curated entry-level tech career profiles aligned with analyzer.py canonical skill names
CAREER_PROFILES: List[Dict] = [
    {
        "id": "fullstack",
        "title": "Full-Stack Developer",
        "salary": "₹5 – 10 LPA (entry level)",
        "domain_focus": "end-to-end web application development",
        "core_skills": ["JavaScript", "React", "Node.js", "SQL", "REST APIs", "Git"],
        "secondary_skills": ["HTML", "CSS", "TypeScript", "Express", "MongoDB", "PostgreSQL", "Docker", "Tailwind CSS"],
    },
    {
        "id": "frontend",
        "title": "Frontend Developer",
        "salary": "₹4.5 – 8.5 LPA (entry level)",
        "domain_focus": "modern responsive user interfaces",
        "core_skills": ["HTML", "CSS", "JavaScript", "React", "Git"],
        "secondary_skills": ["TypeScript", "Tailwind CSS", "Next.js", "REST APIs", "Figma", "Bootstrap"],
    },
    {
        "id": "backend",
        "title": "Backend Developer",
        "salary": "₹5.5 – 11 LPA (entry level)",
        "domain_focus": "server-side APIs, databases, and scalable services",
        "core_skills": ["Python", "SQL", "REST APIs", "Git", "DBMS"],
        "secondary_skills": ["FastAPI", "Django", "Flask", "Node.js", "PostgreSQL", "MySQL", "MongoDB", "Docker", "System Design"],
    },
    {
        "id": "sde",
        "title": "Software Development Engineer (SDE)",
        "salary": "₹6 – 14 LPA (entry level)",
        "domain_focus": "core software engineering and problem solving",
        "core_skills": ["Data Structures", "Algorithms", "OOP", "Git", "SQL"],
        "secondary_skills": ["C++", "Java", "Python", "DBMS", "Operating Systems", "Computer Networks", "System Design", "Linux"],
    },
    {
        "id": "data-analyst",
        "title": "Data Analyst",
        "salary": "₹4 – 7.5 LPA (entry level)",
        "domain_focus": "business reporting, querying, and data visualization",
        "core_skills": ["SQL", "Python", "Excel", "Data Analysis", "Pandas"],
        "secondary_skills": ["Power BI", "Tableau", "NumPy", "MySQL", "PostgreSQL", "Communication"],
    },
    {
        "id": "ml-engineer",
        "title": "Machine Learning Engineer (Junior)",
        "salary": "₹6 – 12 LPA (entry level)",
        "domain_focus": "predictive modeling and applied AI systems",
        "core_skills": ["Python", "Machine Learning", "Pandas", "NumPy", "Scikit-learn"],
        "secondary_skills": ["Deep Learning", "NLP", "TensorFlow", "PyTorch", "spaCy", "Computer Vision", "SQL", "Git"],
    },
    {
        "id": "python-ai-dev",
        "title": "Python & AI Application Developer",
        "salary": "₹5.5 – 11 LPA (entry level)",
        "domain_focus": "Python backend APIs integrated with NLP and ML workflows",
        "core_skills": ["Python", "FastAPI", "REST APIs", "NLP", "Git"],
        "secondary_skills": ["spaCy", "Machine Learning", "Scikit-learn", "SQL", "PostgreSQL", "Docker", "React"],
    },
    {
        "id": "cloud-devops",
        "title": "Cloud & DevOps Engineer (Junior)",
        "salary": "₹5 – 10 LPA (entry level)",
        "domain_focus": "cloud infrastructure, containerization, and CI/CD pipelines",
        "core_skills": ["Linux", "Docker", "AWS", "Git", "CI/CD"],
        "secondary_skills": ["Kubernetes", "Azure", "GCP", "Python", "Computer Networks", "GitHub"],
    },
]

# Practical skill implications (e.g., PostgreSQL/MySQL demonstrates SQL familiarity)
IMPLIED_SKILLS: Dict[str, List[str]] = {
    "PostgreSQL": ["SQL", "DBMS"],
    "MySQL": ["SQL", "DBMS"],
    "Next.js": ["React", "JavaScript"],
    "Express": ["Node.js", "REST APIs"],
    "FastAPI": ["Python", "REST APIs"],
    "Django": ["Python"],
    "Flask": ["Python"],
    "Spring Boot": ["Java", "REST APIs"],
    "spaCy": ["NLP", "Python"],
    "Scikit-learn": ["Machine Learning", "Python"],
    "TensorFlow": ["Deep Learning", "Python"],
    "PyTorch": ["Deep Learning", "Python"],
    "Tailwind CSS": ["CSS"],
    "GitHub": ["Git"],
}


def _expand_skill_set(skills: List[str]) -> Set[str]:
    expanded: Set[str] = {s.strip().lower() for s in skills if s and s.strip()}
    for skill in list(skills):
        for canonical, implied in IMPLIED_SKILLS.items():
            if skill.strip().lower() == canonical.lower():
                for imp in implied:
                    expanded.add(imp.lower())
    return expanded


def recommend_careers(skills: List[str], top_n: int = 6) -> List[Dict]:
    """Ranks career roles based on weighted skill alignment with the user's extracted resume skills."""
    user_skills_lower = _expand_skill_set(skills)
    recommendations: List[Dict] = []

    for profile in CAREER_PROFILES:
        core = profile["core_skills"]
        secondary = profile["secondary_skills"]

        matched_core = [s for s in core if s.lower() in user_skills_lower]
        missing_core = [s for s in core if s.lower() not in user_skills_lower]

        matched_secondary = [s for s in secondary if s.lower() in user_skills_lower]
        missing_secondary = [s for s in secondary if s.lower() not in user_skills_lower]

        # Weighted score: core skills = 2 pts each, secondary skills = 1 pt each
        max_points = (len(core) * 2) + len(secondary)
        earned_points = (len(matched_core) * 2) + len(matched_secondary)
        fit_score = round((earned_points / max_points) * 100) if max_points else 0

        all_matched = matched_core + matched_secondary
        # Prioritize missing core skills first, then top secondary skills (max 4 gaps for clean UI)
        priority_gaps = (missing_core + missing_secondary)[:4]

        if all_matched and priority_gaps:
            matched_preview = ", ".join(all_matched[:4])
            gap_preview = ", ".join(priority_gaps[:3])
            why = (
                f"Your resume demonstrates {matched_preview}, which builds a solid foundation for "
                f"{profile['domain_focus']}. Strengthening {gap_preview} will significantly boost your fit."
            )
        elif all_matched and not priority_gaps:
            matched_preview = ", ".join(all_matched[:5])
            why = (
                f"Strong alignment across key skills ({matched_preview}) required for "
                f"{profile['domain_focus']}. Focus on portfolio projects and interview preparation."
            )
        else:
            starter_preview = ", ".join(priority_gaps[:3])
            why = (
                f"No core skills for {profile['title']} were detected in your current resume. "
                f"Start by building fundamentals in {starter_preview} to pursue {profile['domain_focus']}."
            )

        recommendations.append(
            {
                "id": profile["id"],
                "title": profile["title"],
                "fit": fit_score,
                "salary": profile["salary"],
                "why": why,
                "matched": all_matched,
                "gaps": priority_gaps,
            }
        )

    recommendations.sort(key=lambda item: (item["fit"], len(item["matched"])), reverse=True)
    return recommendations[:top_n]
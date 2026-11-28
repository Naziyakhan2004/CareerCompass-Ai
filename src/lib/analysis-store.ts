export interface EducationItem {
  degree: string;
  school: string;
  years: string;
  score: string;
}

export interface StoredResumeAnalysis {
  filename: string;
  extracted_skills: string[];
  matched_skills: string[];
  missing_skills: string[];
  match_score: number;
  education: EducationItem[];
  strengths: string[];
  suggestions: string[];
  analyzed_at: string;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  fit: number;
  salary: string;
  why: string;
  matched: string[];
  gaps: string[];
}

const ANALYSIS_KEY = "cc-latest-analysis";
const SELECTED_CAREER_KEY = "cc-selected-career";

export function saveLatestAnalysis(data: StoredResumeAnalysis): void {
  try {
    localStorage.setItem(ANALYSIS_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota/availability errors gracefully
  }
}

export function getLatestAnalysis(): StoredResumeAnalysis | null {
  try {
    const raw = localStorage.getItem(ANALYSIS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredResumeAnalysis;
    if (!parsed || !Array.isArray(parsed.extracted_skills)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSelectedCareer(career: CareerRecommendation): void {
  try {
    localStorage.setItem(SELECTED_CAREER_KEY, JSON.stringify(career));
  } catch {
    // Ignore storage quota/availability errors gracefully
  }
}

export function getSelectedCareer(): CareerRecommendation | null {
  try {
    const raw = localStorage.getItem(SELECTED_CAREER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CareerRecommendation;
  } catch {
    return null;
  }
}

export function updateLatestJobMatch(
  matched_skills: string[],
  missing_skills: string[],
  match_score: number
): void {
  const existing = getLatestAnalysis();
  if (!existing) return;
  saveLatestAnalysis({
    ...existing,
    matched_skills,
    missing_skills,
    match_score,
  });
}

export interface UserProfile {
  fullName: string;
  email: string;
  college: string;
  degree: string;
  graduationYear: string;
  targetRole: string;
  githubUrl: string;
  linkedinUrl: string;
}

const PROFILE_KEY = "cc-user-profile";

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function getUserProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}
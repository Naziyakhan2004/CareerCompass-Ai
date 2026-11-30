import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Upload, FileCheck2, GraduationCap, X, ThumbsUp, Wrench } from "lucide-react";
import { Button, Card, Chip, DemoBadge, ErrorText, PageHeader, ScoreRing } from "@/components/ui-kit";
import { validateResumeFile } from "@/lib/mock-data";
import { saveLatestAnalysis } from "@/lib/analysis-store";
import { API_BASE_URL } from "../lib/api";

interface EducationItem {
  degree: string;
  school: string;
  years: string;
  score: string;
}

export const Route = createFileRoute("/resume")({
  head: () => ({
    meta: [
      { title: "Resume Analyzer — CareerCompass AI" },
      { name: "description", content: "Upload a PDF or DOCX resume to analyze skills, education, strengths, and job alignment." },
    ],
  }),
  component: ResumePage,
});

function ResumePage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(false);

  // Real analysis data from backend
  const [extractedText, setExtractedText] = useState<string>("");
  const [realSkills, setRealSkills] = useState<string[]>([]);
  const [matchScore, setMatchScore] = useState<number>(0);
  const [matchedSkills, setMatchedSkills] = useState<string[]>([]);
  const [missingSkills, setMissingSkills] = useState<string[]>([]);
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [strengths, setStrengths] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const onPick = (f: File | null) => {
    setLoading(false);
    setReport(false);
    const err = f ? validateResumeFile(f) : null;
    setError(err);
    setFile(err ? null : f);
    if (inputRef.current) inputRef.current.value = "";
  };

  const analyze = async () => {
    const err = validateResumeFile(file);
    if (err) return setError(err);

    setError(null);
    setLoading(true);

    setExtractedText("");
    setRealSkills([]);
    setMatchScore(0);
    setMatchedSkills([]);
    setMissingSkills([]);
    setEducation([]);
    setStrengths([]);
    setSuggestions([]);

    const formData = new FormData();
    formData.append("file", file as File);
    formData.append("job_description", jobDescription);

    try {
      const response = await fetch(API_BASE_URL + "/upload-resume", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setExtractedText(data.extracted_text || "");
        setRealSkills(data.extracted_skills || []);
        setMatchScore(data.match_score || 0);
        setMatchedSkills(data.matched_skills || []);
        setMissingSkills(data.missing_skills || []);
        setEducation(data.education || []);
        setStrengths(data.strengths || []);
        setSuggestions(data.suggestions || []);
        saveLatestAnalysis({
          filename: data.filename || file?.name || "Uploaded Resume",
          extracted_skills: data.extracted_skills || [],
          matched_skills: data.matched_skills || [],
          missing_skills: data.missing_skills || [],
          match_score: data.match_score || 0,
          education: data.education || [],
          strengths: data.strengths || [],
          suggestions: data.suggestions || [],
          analyzed_at: new Date().toISOString(),
        });
        setReport(true);
      } else {
        setError("Analysis failed: " + (data.detail || "Unable to process the uploaded document."));
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError("Connection failed: Unable to reach the server. Please ensure the backend service is actively running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Resume Analyzer"
        subtitle="Upload your resume (PDF or DOCX) and an optional Job Description for a complete analysis report."
      />
      <Card>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onPick(e.dataTransfer.files[0] ?? null);
          }}
          className="flex flex-col items-center rounded-xl border-2 border-dashed border-input p-8 text-center"
        >
          <Upload aria-hidden className="h-8 w-8 text-primary" />
          <p className="mt-2 font-medium">Drag & drop your resume here</p>
          <p className="text-sm text-muted-foreground">PDF or DOCX, up to 5 MB</p>
          <input
            ref={inputRef}
            type="file"
            aria-label="Resume PDF or DOCX file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={(e) => onPick(e.target.files?.[0] ?? null)}
          />
          <Button variant="outline" className="mt-4" onClick={() => inputRef.current?.click()}>
            Choose file
          </Button>
        </div>

        {file && (
          <div className="mt-4 flex items-center gap-3 rounded-lg bg-success-soft px-4 py-3 text-success">
            <FileCheck2 className="h-5 w-5" />
            <span className="flex-1 truncate text-sm font-medium">{file.name}</span>
            <button aria-label="Remove file" onClick={() => onPick(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="mt-6 w-full text-left">
          <label className="mb-2 block text-sm font-semibold">
            Target Job Description (Optional but recommended)
          </label>
          <textarea
            className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Paste the job requirements here (e.g., 'Looking for a developer with Python, React, SQL, and Docker...') to calculate your match score."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </div>

        <div aria-live="polite" className="mt-4">
          {error && <ErrorText>{error}</ErrorText>}
        </div>
        <Button className="mt-4 w-full sm:w-auto" onClick={analyze} disabled={loading}>
          {loading ? "Analyzing Document…" : "Analyze Resume & Match Job"}
        </Button>
      </Card>

      {report && (
        <section
          aria-live="polite"
          aria-label="Analysis report"
          className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-2"
        >
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold">Analysis Report</h2>
            {jobDescription.trim() === "" && (
              <DemoBadge label="Add a Job Description to calculate role match score" />
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card className="flex flex-col items-center justify-center">
              <ScoreRing value={matchScore} label="Match vs. Target Job" />
              <p className="mt-2 text-center text-xs text-muted-foreground">
                {jobDescription.trim() === "" ? "Enter a Job Description to calculate score" : "Live NLP Match Score"}
              </p>
            </Card>

            <Card className="md:col-span-2">
              <h3 className="mb-3 font-semibold text-primary">
                Extracted Skills ({realSkills.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {realSkills.length > 0 ? (
                  realSkills.map((s) => (
                    <Chip key={s} tone="primary">
                      {s}
                    </Chip>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">
                    No predefined technical skills were detected in this document.
                  </span>
                )}
              </div>
            </Card>
          </div>

          <Card>
            <h3 className="mb-3 flex items-center gap-2 font-semibold">
              <GraduationCap className="h-5 w-5 text-primary" /> Education
            </h3>
            {education.length > 0 ? (
              <ul className="space-y-3">
                {education.map((e, idx) => {
                  const meta = [e.years, e.score].filter(Boolean).join(" · ");
                  return (
                    <li
                      key={`${e.degree}-${idx}`}
                      className="flex flex-col justify-between gap-1 border-b pb-3 last:border-0 sm:flex-row"
                    >
                      <div>
                        <p className="font-medium">{e.degree}</p>
                        <p className="text-sm text-muted-foreground">{e.school}</p>
                      </div>
                      {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No structured education entries were automatically detected. Ensure your resume includes a clearly labeled Education section.
              </p>
            )}
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <h3 className="mb-3 flex items-center gap-2 font-semibold">
                <ThumbsUp aria-hidden className="h-5 w-5 text-success" /> Strengths
              </h3>
              {strengths.length > 0 ? (
                <ul className="list-disc space-y-2 pl-5 text-sm">
                  {strengths.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No specific strengths identified yet.</p>
              )}
            </Card>

            <Card>
              <h3 className="mb-3 flex items-center gap-2 font-semibold">
                <Wrench aria-hidden className="h-5 w-5 text-warning" /> Improvement Suggestions
              </h3>
              {suggestions.length > 0 ? (
                <ul className="list-disc space-y-2 pl-5 text-sm">
                  {suggestions.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Your resume looks well-structured for this role.</p>
              )}
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <h3 className="mb-3 font-semibold">Matched Skills ({matchedSkills.length})</h3>
              <div className="flex flex-wrap gap-2">
                {jobDescription.trim() === "" ? (
                  <span className="text-sm text-muted-foreground">
                    Enter a Job Description above to view matched skills.
                  </span>
                ) : matchedSkills.length > 0 ? (
                  matchedSkills.map((s) => (
                    <Chip key={s} tone="success">
                      ✓ {s}
                    </Chip>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">No matching skills found for this job description.</span>
                )}
              </div>
            </Card>

            <Card>
              <h3 className="mb-3 font-semibold">Missing Skills ({missingSkills.length})</h3>
              <div className="flex flex-wrap gap-2">
                {jobDescription.trim() === "" ? (
                  <span className="text-sm text-muted-foreground">
                    Enter a Job Description above to identify missing skills.
                  </span>
                ) : missingSkills.length > 0 ? (
                  missingSkills.map((s) => (
                    <Chip key={s} tone="danger">
                      ✕ {s}
                    </Chip>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">
                    No missing skills detected — strong match for the listed requirements.
                  </span>
                )}
              </div>
            </Card>
          </div>

          {extractedText && (
            <Card>
              <details>
                <summary className="cursor-pointer text-sm font-semibold text-primary">
                  View Extracted Resume Text
                </summary>
                <pre className="mt-3 max-h-48 overflow-y-auto whitespace-pre-wrap rounded border bg-background p-3 text-xs text-muted-foreground">
                  {extractedText}
                </pre>
              </details>
            </Card>
          )}

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/jobs">Match with a job</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/roadmap">View learning roadmap</Link>
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
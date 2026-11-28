import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button, Card, Chip, ErrorText, PageHeader, ScoreRing } from "@/components/ui-kit";
import { SAMPLE_JD } from "@/lib/mock-data";
import {
  getLatestAnalysis,
  updateLatestJobMatch,
  type StoredResumeAnalysis,
} from "@/lib/analysis-store";

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title: "Job Matching — CareerCompass AI" },
      { name: "description", content: "Paste a job description and compare it with your actual extracted resume skills." },
      { property: "og:title", content: "Job Matching — CareerCompass AI" },
      { property: "og:description", content: "Live NLP-based job description matching against your uploaded resume." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JobsPage,
});

interface MatchResult {
  required_skills: string[];
  matched_skills: string[];
  missing_skills: string[];
  match_score: number;
}

function JobsPage() {
  const [analysis, setAnalysis] = useState<StoredResumeAnalysis | null>(null);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);

  useEffect(() => {
    setAnalysis(getLatestAnalysis());
  }, []);

  const run = async () => {
    if (!analysis) {
      return setError("Please upload and analyze your resume first.");
    }

    const text = jd.trim();
    if (!text) {
      setResult(null);
      return setError("Please enter a job description before matching.");
    }
    if (text.length < 30) {
      setResult(null);
      return setError("The job description is too short. Please paste at least a few sentences (30+ characters).");
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(API_BASE_URL + "/match-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume_skills: analysis.extracted_skills,
          job_description: text,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data);
        updateLatestJobMatch(data.matched_skills, data.missing_skills, data.match_score);
      } else {
        setError(data.detail || "Unable to match job description.");
      }
    } catch (err) {
      console.error("Job matching error:", err);
      setError("Connection failed: Unable to reach the server. Please ensure the backend service is actively running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Job Matching"
        subtitle="Paste any job description to compare its requirements directly against your uploaded resume skills."
      />

      {!analysis ? (
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">No resume analyzed yet</h2>
          <p className="text-sm text-muted-foreground">
            Upload and analyze your resume first so we can match job descriptions against your actual skills.
          </p>
          <div>
            <Button asChild>
              <Link to="/resume">Go to Resume Analyzer</Link>
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <Card className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm">
              <span className="font-semibold">Matching against: </span>
              <span className="text-muted-foreground">
                {analysis.filename} ({analysis.extracted_skills.length} extracted skills)
              </span>
            </div>
            <Button asChild variant="outline">
              <Link to="/resume">Upload a different resume</Link>
            </Button>
          </Card>

          <Card>
            <label htmlFor="jd" className="mb-2 block text-sm font-medium">
              Job description
            </label>
            <textarea
              id="jd"
              rows={7}
              value={jd}
              onChange={(e) => {
                setJd(e.target.value);
                setResult(null);
                setError(null);
              }}
              placeholder="e.g. We are looking for a Junior Developer with React, Python, SQL, and Docker…"
              aria-describedby="jd-count"
              className="w-full rounded-lg border border-input bg-background p-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p id="jd-count" className="mt-1 text-xs text-muted-foreground">
              {jd.trim().length} characters
            </p>
            <div aria-live="polite">{error && <ErrorText>{error}</ErrorText>}</div>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button onClick={run} disabled={loading}>
                {loading ? "Matching…" : "Match Job"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setJd(SAMPLE_JD);
                  setResult(null);
                  setError(null);
                }}
              >
                Use sample job description
              </Button>
              {jd && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setJd("");
                    setResult(null);
                    setError(null);
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
          </Card>

          {result && (
            <section aria-label="Matching result" className="mt-8 space-y-4 animate-in fade-in">
              <h2 className="text-xl font-semibold">Matching Result</h2>
              <div className="grid gap-4 lg:grid-cols-3">
                <Card className="flex flex-col items-center justify-center">
                  <ScoreRing value={result.match_score} label="Skill match" />
                  <p className="mt-2 text-center text-xs text-muted-foreground">
                    {result.matched_skills.length} of {result.required_skills.length} required skills found in your resume
                  </p>
                  <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-center text-xs leading-relaxed text-muted-foreground">
                    Score calculation:{" "}
                    <span className="font-medium text-foreground">
                      {result.matched_skills.length} matched ÷ {result.required_skills.length} required × 100 = {result.match_score}%
                    </span>
                  </p>
                </Card>

                <Card className="space-y-4 lg:col-span-2">
                  <div>
                    <h3 className="mb-2 font-semibold">
                      Skills detected in job description ({result.required_skills.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.required_skills.map((s) => (
                        <Chip key={s}>{s}</Chip>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="mb-2 font-semibold">Matched ({result.matched_skills.length})</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.matched_skills.length ? (
                        result.matched_skills.map((s) => (
                          <Chip key={s} tone="success">
                            ✓ {s}
                          </Chip>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">None</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <h3 className="mb-2 font-semibold">Missing ({result.missing_skills.length})</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.missing_skills.length ? (
                        result.missing_skills.map((s) => (
                          <Chip key={s} tone="danger">
                            ✕ {s}
                          </Chip>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">No gaps — strong match!</p>
                      )}
                    </div>
                  </div>
                </Card>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/roadmap">Build roadmap for missing skills</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/careers">Explore career recommendations</Link>
                </Button>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
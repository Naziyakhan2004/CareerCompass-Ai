import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";
import { Button, Card, Chip, ErrorText, PageHeader, Progress } from "@/components/ui-kit";
import {
  getLatestAnalysis,
  getSelectedCareer,
  type CareerRecommendation,
  type StoredResumeAnalysis,
} from "@/lib/analysis-store";

interface RoadmapTask {
  id: string;
  label: string;
  skill?: string;
}

interface RoadmapPhase {
  phase: string;
  tasks: RoadmapTask[];
}

interface RoadmapResponse {
  plan_id: string;
  target_role: string;
  missing_skills: string[];
  total_tasks: number;
  phases: RoadmapPhase[];
}

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Learning Roadmap — CareerCompass AI" },
      { name: "description", content: "A personalized 3-month learning plan built from your actual skill gaps." },
      { property: "og:title", content: "Learning Roadmap — CareerCompass AI" },
      { property: "og:description", content: "Track your step-by-step progress toward your target tech role." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoadmapPage,
});

function RoadmapPage() {
  const [analysis, setAnalysis] = useState<StoredResumeAnalysis | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<CareerRecommendation | null>(null);
  const [sourceMode, setSourceMode] = useState<"career" | "jd">("career");
  const [roadmap, setRoadmap] = useState<RoadmapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [storageError, setStorageError] = useState(false);

  // Load saved analysis & selected career once on mount
  useEffect(() => {
    const savedAnalysis = getLatestAnalysis();
    const savedCareer = getSelectedCareer();
    setAnalysis(savedAnalysis);
    setSelectedCareer(savedCareer);

    if (!savedCareer && savedAnalysis && savedAnalysis.missing_skills.length > 0) {
      setSourceMode("jd");
    } else {
      setSourceMode("career");
    }

    if (!savedAnalysis) {
      setLoading(false);
    }
  }, []);

  // Fetch personalized roadmap whenever analysis, selectedCareer, or sourceMode changes
  useEffect(() => {
    if (!analysis) return;

    const useJdGaps = sourceMode === "jd" && analysis.missing_skills.length > 0;
    const targetRole = useJdGaps
      ? "Target Job Description Role"
      : selectedCareer?.title || "";
    const missingSkills = useJdGaps
      ? analysis.missing_skills
      : selectedCareer?.gaps || [];

    const fetchRoadmap = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(API_BASE_URL + "/generate-roadmap", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            target_role: targetRole,
            missing_skills: missingSkills,
            current_skills: analysis.extracted_skills,
          }),
        });

        const data: RoadmapResponse & { detail?: string } = await response.json();
        if (response.ok) {
          setRoadmap(data);
        } else {
          setError("Unable to generate roadmap: " + (data.detail || "Server error."));
        }
      } catch (err) {
        console.error("Roadmap fetch error:", err);
        setError("Connection failed: Unable to reach the server. Please ensure the backend service is actively running.");
      } finally {
        setLoading(false);
      }
    };

    fetchRoadmap();
  }, [analysis, selectedCareer, sourceMode]);

  // Restore saved checkbox progress for the active roadmap plan
  useEffect(() => {
    if (!roadmap) return;
    const storageKey = `cc-roadmap-progress-${roadmap.plan_id}`;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || "{}");
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
        setDone({});
        return;
      }
      const entries = Object.entries(saved);
      const validTasks = roadmap.phases.flatMap((phase) => phase.tasks);
      setDone(
        Object.fromEntries(
          validTasks
            .filter((task) => entries.some(([key, value]) => key === task.id && value === true))
            .map((task) => [task.id, true])
        )
      );
    } catch {
      setDone({});
    }
  }, [roadmap]);

  const updateProgress = (next: Record<string, boolean>) => {
    setDone(next);
    if (!roadmap) return;
    const storageKey = `cc-roadmap-progress-${roadmap.plan_id}`;
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  };

  const totalTasks = roadmap ? roadmap.phases.reduce((n, p) => n + p.tasks.length, 0) : 0;
  const count = Object.values(done).filter(Boolean).length;
  const pct = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
  const hasJdGaps = Boolean(analysis && analysis.missing_skills.length > 0);

  return (
    <div>
      <PageHeader
        title="Personalized Learning Roadmap"
        subtitle={
          roadmap
            ? `A 3-month action plan toward ${roadmap.target_role}, tailored to your skill gaps.`
            : "A 3-month learning plan generated from your actual resume and skill gaps."
        }
      />

      {!loading && !analysis && (
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">No resume analyzed yet</h2>
          <p className="text-sm text-muted-foreground">
            Upload and analyze your resume first so CareerCompass AI can build a personalized 3-month learning plan for your missing skills.
          </p>
          <div>
            <Button asChild>
              <Link to="/resume">Go to Resume Analyzer</Link>
            </Button>
          </div>
        </Card>
      )}

      {error && (
        <div aria-live="polite" className="mb-4">
          <ErrorText>{error}</ErrorText>
        </div>
      )}

      {loading && (
        <Card>
          <p className="text-sm text-muted-foreground">Building your personalized learning roadmap…</p>
        </Card>
      )}

      {!loading && analysis && !error && roadmap && (
        <>
          <Card className="mb-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Active Learning Target
                </p>
                <h2 className="text-lg font-semibold">{roadmap.target_role}</h2>
                <p className="text-xs text-muted-foreground">Based on {analysis.filename}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedCareer && hasJdGaps && (
                  <Button
                    variant="outline"
                    onClick={() => setSourceMode(sourceMode === "career" ? "jd" : "career")}
                  >
                    {sourceMode === "career" ? "Switch to JD Skill Gaps" : `Switch to ${selectedCareer.title}`}
                  </Button>
                )}
                <Button asChild variant="outline">
                  <Link to="/careers">Change target role</Link>
                </Button>
              </div>
            </div>

            {roadmap.missing_skills.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">Target skills to build:</p>
                <div className="flex flex-wrap gap-2">
                  {roadmap.missing_skills.map((skill) => (
                    <Chip key={skill} tone="danger">
                      {skill}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t pt-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold" id="overall">Overall progress</span>
                <span className="text-sm text-muted-foreground">
                  {count} / {totalTasks} tasks · {pct}%
                </span>
              </div>
              <Progress value={pct} tone="success" />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  Progress is saved automatically for this learning plan.
                </span>
                {count > 0 && (
                  <Button variant="ghost" onClick={() => updateProgress({})}>
                    Reset progress
                  </Button>
                )}
              </div>
              {storageError && (
                <p role="status" className="mt-2 text-sm text-muted-foreground">
                  Progress could not be saved in this browser. Changes will last only while this page stays open.
                </p>
              )}
            </div>
          </Card>

          <ol className="space-y-4">
            {roadmap.phases.map((phase, i) => {
              const completedInPhase = phase.tasks.filter((t) => done[t.id]).length;
              return (
                <li key={phase.phase}>
                  <Card>
                    <div className="mb-3 flex items-center gap-3">
                      <span
                        aria-hidden
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-bold text-primary"
                      >
                        {i + 1}
                      </span>
                      <h2 className="min-w-0 flex-1 font-semibold">{phase.phase}</h2>
                      <span className="text-sm text-muted-foreground">
                        {completedInPhase}/{phase.tasks.length}
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {phase.tasks.map((t) => (
                        <li key={t.id}>
                          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
                            <input
                              type="checkbox"
                              className="h-4 w-4 shrink-0 accent-primary"
                              checked={!!done[t.id]}
                              onChange={(e) => updateProgress({ ...done, [t.id]: e.target.checked })}
                            />
                            <span className={`flex-1 text-sm ${done[t.id] ? "text-muted-foreground line-through" : ""}`}>
                              {t.label}
                            </span>
                            {t.skill && <Chip tone="primary">{t.skill}</Chip>}
                          </label>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}

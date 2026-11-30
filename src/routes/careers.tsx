import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";
import { Button, Card, Chip, ErrorText, PageHeader, Progress } from "@/components/ui-kit";
import {
  getLatestAnalysis,
  saveSelectedCareer,
  type CareerRecommendation,
  type StoredResumeAnalysis,
} from "@/lib/analysis-store";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Career Recommendations — CareerCompass AI" },
      { name: "description", content: "Personalized entry-level tech career recommendations based on your extracted resume skills." },
      { property: "og:title", content: "Career Recommendations — CareerCompass AI" },
      { property: "og:description", content: "Career paths matched to your uploaded resume skills with fit scores and skill gaps." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CareersPage,
});

function CareersPage() {
  const [analysis, setAnalysis] = useState<StoredResumeAnalysis | null>(null);
  const [careers, setCareers] = useState<CareerRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = getLatestAnalysis();
    setAnalysis(saved);

    if (!saved) {
      setLoading(false);
      return;
    }

    const fetchRecommendations = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(API_BASE_URL + "/recommend-careers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ skills: saved.extracted_skills }),
        });

        const data = await response.json();
        if (response.ok) {
          setCareers(data.recommendations || []);
        } else {
          setError("Unable to generate recommendations: " + (data.detail || "Server error."));
        }
      } catch (err) {
        console.error("Career recommendation error:", err);
        setError("Connection failed: Unable to reach the server. Please ensure the backend service is actively running.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  return (
    <div>
      <PageHeader
        title="Career Recommendations"
        subtitle="Personalized tech roles ranked by your extracted resume skills, with fit scores and priority skill gaps."
      />

      {!loading && !analysis && (
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">No resume analyzed yet</h2>
          <p className="text-sm text-muted-foreground">
            Upload and analyze your resume first so CareerCompass AI can recommend roles tailored to your actual skills.
          </p>
          <div>
            <Button asChild>
              <Link to="/resume">Go to Resume Analyzer</Link>
            </Button>
          </div>
        </Card>
      )}

      {analysis && (
        <Card className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            <span className="font-semibold">Based on: </span>
            <span className="text-muted-foreground">
              {analysis.filename} ({analysis.extracted_skills.length} extracted skills)
            </span>
          </div>
          <Button asChild variant="outline">
            <Link to="/resume">Analyze another resume</Link>
          </Button>
        </Card>
      )}

      {error && (
        <div aria-live="polite" className="mb-4">
          <ErrorText>{error}</ErrorText>
        </div>
      )}

      {loading && (
        <Card>
          <p className="text-sm text-muted-foreground">Calculating personalized career recommendations…</p>
        </Card>
      )}

      {!loading && analysis && !error && careers.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {careers.map((c, i) => (
            <li key={c.id} className="flex">
              <Card className="flex w-full flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-semibold">{c.title}</h2>
                  {i === 0 && <Chip tone="primary">Best fit</Chip>}
                </div>
                <p className="text-sm text-muted-foreground">{c.salary}</p>
                <div className="my-4">
                  <div className="mb-1 flex justify-between text-sm">
                    <span>Fit score</span>
                    <span className="font-semibold">{c.fit}%</span>
                  </div>
                  <Progress
                    value={c.fit}
                    tone={c.fit >= 75 ? "success" : c.fit >= 65 ? "primary" : "warning"}
                  />
                </div>
                <p className="text-sm">
                  <span className="font-semibold">Why: </span>
                  {c.why}
                </p>
                {c.gaps.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {c.gaps.map((g) => (
                      <Chip key={g} tone="danger">
                        Learn {g}
                      </Chip>
                    ))}
                  </div>
                )}
                <Link
                  to="/roadmap"
                  onClick={() => saveSelectedCareer(c)}
                  className="mt-auto inline-flex min-h-11 items-center pt-4 text-sm font-semibold text-primary hover:underline focus-visible:underline"
                >
                  See learning roadmap →
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
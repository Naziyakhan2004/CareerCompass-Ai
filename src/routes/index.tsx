import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  Map,
  Sparkles,
  User,
} from "lucide-react";
import { Button, Card, PageHeader } from "@/components/ui-kit";
import {
  getLatestAnalysis,
  getSelectedCareer,
  getUserProfile,
  saveLatestAnalysis,
  saveUserProfile,
  type CareerRecommendation,
  type StoredResumeAnalysis,
  type UserProfile,
} from "@/lib/analysis-store";
import { API_BASE_URL } from "@/lib/api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — CareerCompass AI" },
      {
        name: "description",
        content: "Track your resume score, career matches, and learning roadmap.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [analysis, setAnalysis] = useState<StoredResumeAnalysis | null>(null);
  const [topCareer, setTopCareer] = useState<CareerRecommendation | null>(null);

  useEffect(() => {
    const localProfile = getUserProfile();
    const localAnalysis = getLatestAnalysis();
    const savedCareer = getSelectedCareer();

    setProfile(localProfile);
    setAnalysis(localAnalysis);
    if (savedCareer) setTopCareer(savedCareer);

    const syncFromBackend = async () => {
      let activeAnalysis = localAnalysis;

      try {
        const [profileRes, analysisRes] = await Promise.all([
          fetch(API_BASE_URL + "/profile"),
          fetch(API_BASE_URL + "/latest-analysis"),
        ]);

        if (profileRes.ok) {
          const pData = await profileRes.json();
          if (pData.profile) {
            setProfile(pData.profile);
            saveUserProfile(pData.profile);
          }
        }

        if (analysisRes.ok) {
          const aData = await analysisRes.json();
          if (aData.analysis) {
            activeAnalysis = aData.analysis;
            setAnalysis(aData.analysis);
            saveLatestAnalysis(aData.analysis);
          }
        }
      } catch {
        // Keep localStorage state if backend is temporarily unreachable
      }

      if (!activeAnalysis) return;

      try {
        const res = await fetch(API_BASE_URL + "/recommend-careers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ skills: activeAnalysis.extracted_skills }),
        });
        if (!res.ok) return;
        const data = await res.json();
        const list: CareerRecommendation[] = Array.isArray(data.recommendations)
          ? data.recommendations
          : [];
        if (list[0] && !savedCareer) {
          setTopCareer(list[0]);
        }
      } catch {
        // Ignore if unreachable
      }
    };

    syncFromBackend();
  }, []);

  const firstName = profile?.fullName?.trim().split(" ")[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={firstName ? `Welcome back, ${firstName}` : "CareerCompass AI Dashboard"}
        subtitle={
          profile?.targetRole
            ? `Tracking your progress toward ${profile.targetRole}`
            : "Analyze your resume, discover matching tech roles, and follow a personalized roadmap."
        }
      />

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Resume Match Score</span>
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold">
            {analysis ? `${analysis.match_score}%` : "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {analysis ? analysis.filename : "No resume uploaded yet"}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Skills Detected</span>
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold">
            {analysis ? analysis.extracted_skills.length : 0}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Extracted from latest resume
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Top Career Match</span>
            <Briefcase className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 truncate text-lg font-bold">
            {topCareer ? topCareer.title : "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {topCareer ? "Best match for your skills" : "Upload resume to match"}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Profile Status</span>
            <User className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-lg font-bold">
            {profile?.fullName ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-success" /> Synced
              </>
            ) : (
              "Incomplete"
            )}
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {profile?.college || "Add your academic details"}
          </p>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="flex flex-col justify-between p-5">
          <div>
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <FileText className="h-5 w-5" />
            </div>
            <h2 className="font-semibold">Resume Analyzer</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Upload your PDF or DOCX resume to extract skills and match against job descriptions.
            </p>
          </div>
          <div className="mt-4">
            <Link to="/resume">
              <Button className="w-full justify-between">
                Analyze Resume <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-5">
          <div>
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Briefcase className="h-5 w-5" />
            </div>
            <h2 className="font-semibold">Career Recommendations</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Explore tech roles tailored to your current skills and identify key skill gaps.
            </p>
          </div>
          <div className="mt-4">
            <Link to="/careers">
              <Button className="w-full justify-between">
                View Matches <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-5">
          <div>
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
            </div>
            <h2 className="font-semibold">Learning Roadmap</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Follow a step-by-step plan to close your skill gaps for your target role.
            </p>
          </div>
          <div className="mt-4">
            <Link to="/roadmap">
              <Button className="w-full justify-between">
                Open Roadmap <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
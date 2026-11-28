import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, User } from "lucide-react";
import { Button, Card, ErrorText, PageHeader } from "@/components/ui-kit";
import {
  getUserProfile,
  saveUserProfile,
  type UserProfile,
} from "@/lib/analysis-store";
import { API_BASE_URL } from "@/lib/api";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — CareerCompass AI" },
      { name: "description", content: "Manage your student profile, academic details, and target career role." },
    ],
  }),
  component: ProfilePage,
});

const EMPTY_PROFILE: UserProfile = {
  fullName: "",
  email: "",
  college: "",
  degree: "",
  graduationYear: "",
  targetRole: "",
  githubUrl: "",
  linkedinUrl: "",
};

function ProfilePage() {
  const [form, setForm] = useState<UserProfile>(EMPTY_PROFILE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    const local = getUserProfile();
    if (local) setForm(local);

    const loadFromDb = async () => {
      try {
        const res = await fetch(API_BASE_URL + "/profile");
        if (!res.ok) return;
        const data = await res.json();
        if (data.profile) {
          setForm(data.profile);
          saveUserProfile(data.profile);
        }
      } catch {
        // Fallback to localStorage if backend is unreachable
      }
    };

    loadFromDb();
  }, []);

  const handleChange = (field: keyof UserProfile, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSavedMsg(false);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      return setError("Please enter your full name.");
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setError("Please enter a valid email address.");
    }

    const cleaned: UserProfile = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      college: form.college.trim(),
      degree: form.degree.trim(),
      graduationYear: form.graduationYear.trim(),
      targetRole: form.targetRole.trim(),
      githubUrl: form.githubUrl.trim(),
      linkedinUrl: form.linkedinUrl.trim(),
    };

    setSaving(true);
    setError(null);
    setSavedMsg(false);

    try {
      const res = await fetch(API_BASE_URL + "/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleaned),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Unable to save profile to database.");
        return;
      }

      saveUserProfile(cleaned);
      setForm(cleaned);
      setSavedMsg(true);
    } catch {
      setError("Connection failed: Unable to reach the backend server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="User Profile"
        subtitle="Save your personal and academic details to personalize your dashboard and career tracking."
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-3 border-b pb-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
              <User aria-hidden className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-semibold">
                {form.fullName.trim() || "Student Profile"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {form.targetRole.trim() || "Set your target role below"}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium">
                Full Name <span className="text-destructive">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                value={form.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                placeholder="e.g. Riya Sharma"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="e.g. riya@college.edu"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="college" className="mb-1.5 block text-sm font-medium">
                College / University
              </label>
              <input
                id="college"
                type="text"
                value={form.college}
                onChange={(e) => handleChange("college", e.target.value)}
                placeholder="e.g. JECRC University"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="degree" className="mb-1.5 block text-sm font-medium">
                Degree & Branch
              </label>
              <input
                id="degree"
                type="text"
                value={form.degree}
                onChange={(e) => handleChange("degree", e.target.value)}
                placeholder="e.g. B.Tech Computer Science (CSBS)"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="graduationYear" className="mb-1.5 block text-sm font-medium">
                Graduation Year
              </label>
              <input
                id="graduationYear"
                type="text"
                value={form.graduationYear}
                onChange={(e) => handleChange("graduationYear", e.target.value)}
                placeholder="e.g. 2028"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="targetRole" className="mb-1.5 block text-sm font-medium">
                Target Career Role
              </label>
              <input
                id="targetRole"
                type="text"
                value={form.targetRole}
                onChange={(e) => handleChange("targetRole", e.target.value)}
                placeholder="e.g. Software Development Engineer (SDE)"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="githubUrl" className="mb-1.5 block text-sm font-medium">
                GitHub Profile URL
              </label>
              <input
                id="githubUrl"
                type="url"
                value={form.githubUrl}
                onChange={(e) => handleChange("githubUrl", e.target.value)}
                placeholder="https://github.com/username"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label htmlFor="linkedinUrl" className="mb-1.5 block text-sm font-medium">
                LinkedIn Profile URL
              </label>
              <input
                id="linkedinUrl"
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => handleChange("linkedinUrl", e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div aria-live="polite">
            {error && <ErrorText>{error}</ErrorText>}
            {savedMsg && (
              <p className="flex items-center gap-2 text-sm font-medium text-success">
                <CheckCircle2 className="h-4 w-4" /> Profile saved to PostgreSQL successfully.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save Profile"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
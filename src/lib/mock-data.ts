// All data here is illustrative sample content for the prototype demo.

export const SAMPLE_RESUME = {
  name: "Aarav Sharma",
  headline: "B.Tech Computer Science (Final Year)",
  education: [
    { degree: "B.Tech in Computer Science & Engineering", school: "ABC Institute of Technology", years: "2022 – 2026", score: "CGPA 8.4 / 10" },
    { degree: "Higher Secondary (Class XII, PCM)", school: "Delhi Public School", years: "2020 – 2022", score: "91%" },
  ],
  skills: ["Python", "Java", "SQL", "HTML", "CSS", "JavaScript", "React", "Git", "Data Structures", "Pandas", "Communication", "Teamwork"],
  projects: ["Student attendance tracker (React + Firebase)", "Movie recommendation notebook (Python, Pandas)"],
  experience: ["Web Development Intern — LocalTech Solutions (2 months)"],
  strengths: [
    "Solid frontend foundation with React, JavaScript, HTML and CSS",
    "Hands-on internship experience in web development",
    "Strong academic record (CGPA 8.4)",
    "Two practical projects covering web and data work",
  ],
  suggestions: [
    "Add measurable results to projects (e.g. \"reduced manual attendance work by 40%\")",
    "Learn a backend technology such as Node.js and add an API project",
    "Include links to GitHub and a live project demo",
    "Add a short professional summary tailored to the target role",
  ],
};

export const TARGET_ROLE = {
  title: "Junior Full-Stack Developer",
  required: ["JavaScript", "React", "Node.js", "SQL", "Git", "REST APIs", "TypeScript", "Docker", "HTML", "CSS"],
};

export const KNOWN_SKILLS = [
  "Python", "Java", "C++", "JavaScript", "TypeScript", "React", "Angular", "Vue", "Node.js", "Express",
  "SQL", "MySQL", "PostgreSQL", "MongoDB", "HTML", "CSS", "Tailwind", "Git", "Docker", "Kubernetes",
  "AWS", "Azure", "Linux", "REST APIs", "GraphQL", "Pandas", "NumPy", "Machine Learning", "TensorFlow",
  "Power BI", "Tableau", "Excel", "Data Structures", "Figma", "Communication", "Teamwork", "Agile",
];

export const CAREERS = [
  {
    id: "fullstack",
    title: "Full-Stack Developer",
    fit: 82,
    salary: "₹5 – 9 LPA (entry level)",
    why: "Your resume shows React, JavaScript, HTML/CSS and SQL plus a web internship — a strong base. Adding Node.js and REST APIs would close most gaps.",
    gaps: ["Node.js", "REST APIs", "TypeScript"],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    fit: 74,
    salary: "₹4 – 7 LPA (entry level)",
    why: "Python, Pandas and SQL appear in your projects. Learning a BI tool and basic statistics would make you competitive for analyst roles.",
    gaps: ["Power BI", "Statistics", "Excel"],
  },
  {
    id: "frontend",
    title: "Frontend Developer",
    fit: 78,
    salary: "₹4.5 – 8 LPA (entry level)",
    why: "You already know React and core web skills. Strengthening TypeScript, accessibility and UI design would fit frontend-focused teams.",
    gaps: ["TypeScript", "Tailwind", "Figma"],
  },
  {
    id: "ml",
    title: "Machine Learning Engineer (Junior)",
    fit: 58,
    salary: "₹6 – 10 LPA (entry level)",
    why: "Python is a good start, but ML roles expect deeper maths, model building and frameworks. Consider this a longer-term path.",
    gaps: ["Machine Learning", "NumPy", "TensorFlow"],
  },
];

export const ROADMAP = [
  {
    phase: "Month 1 — Backend Foundations",
    tasks: [
      { id: "t1", label: "Learn Node.js basics & npm" },
      { id: "t2", label: "Build a REST API with Express" },
      { id: "t3", label: "Connect the API to a SQL database" },
    ],
  },
  {
    phase: "Month 2 — TypeScript & Quality",
    tasks: [
      { id: "t4", label: "Complete a TypeScript fundamentals course" },
      { id: "t5", label: "Convert one React project to TypeScript" },
      { id: "t6", label: "Write unit tests for a small module" },
    ],
  },
  {
    phase: "Month 3 — Deployment & Portfolio",
    tasks: [
      { id: "t7", label: "Containerise an app with Docker" },
      { id: "t8", label: "Deploy a full-stack project online" },
      { id: "t9", label: "Update resume & GitHub portfolio" },
    ],
  },
];

export const SAMPLE_JD = `We are hiring a Junior Full-Stack Developer. Requirements: JavaScript, React, Node.js, REST APIs, SQL, Git. Nice to have: TypeScript, Docker, AWS. Good communication and teamwork skills.`;

/** Simple demo logic: finds known skill keywords in text (case-insensitive). */
export function extractSkills(text: string): string[] {
  const lower = text.toLowerCase();
  return KNOWN_SKILLS.filter((s) => {
    const esc = s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9+#])${esc}($|[^a-z0-9+#])`).test(lower);
  });
}

export function compareSkills(resumeSkills: string[], required: string[]) {
  const have = new Set(resumeSkills.map((s) => s.toLowerCase()));
  const matched = required.filter((s) => have.has(s.toLowerCase()));
  const missing = required.filter((s) => !have.has(s.toLowerCase()));
  const score = required.length ? Math.round((matched.length / required.length) * 100) : 0;
  return { matched, missing, score };
}

export function validateResumeFile(file: File | null): string | null {
  if (!file) return "Please select a resume file first.";
  const lowerName = file.name.toLowerCase();
  const isPdf = file.type === "application/pdf" || lowerName.endsWith(".pdf");
  const isDocx =
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    lowerName.endsWith(".docx");
  if (!isPdf && !isDocx) {
    return `"${file.name}" is not supported. Please upload a PDF (.pdf) or Word (.docx) document.`;
  }
  if (file.size === 0) return "The selected file is empty. Please upload a valid resume document.";
  if (file.size > 5 * 1024 * 1024) return "File exceeds the 5 MB size limit. Please upload a smaller document.";
  return null;
}

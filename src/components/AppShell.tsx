import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Compass, LayoutDashboard, FileText, Briefcase, Lightbulb, Map, User, Menu, X } from "lucide-react";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/resume", label: "Resume Analyzer", icon: FileText },
  { to: "/jobs", label: "Job Matching", icon: Briefcase },
  { to: "/careers", label: "Career Recommendations", icon: Lightbulb },
  { to: "/roadmap", label: "Learning Roadmap", icon: Map },
  { to: "/profile", label: "Profile", icon: User },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const nav = (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          activeOptions={{ exact: to === "/" }}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-accent text-sidebar-muted transition hover:bg-sidebar-accent hover:text-sidebar-foreground"
          activeProps={{ className: "bg-sidebar-accent !text-sidebar-foreground font-semibold" }}
        >
          <Icon aria-hidden className="h-4 w-4 shrink-0" /> {label}
        </Link>
      ))}
    </nav>
  );
  const brand = (
    <Link to="/" className="flex min-w-0 items-center gap-2 whitespace-nowrap rounded-lg text-sidebar-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent">
      <span className="grid h-9 w-9 place-items-center shrink-0 rounded-lg bg-primary"><Compass aria-hidden className="h-5 w-5" /></span>
      <span className="truncate font-display text-base font-semibold">CareerCompass <span className="text-accent">AI</span></span>
    </Link>
  );
  return (
    <div className="min-h-dvh lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-foreground">Skip to content</a>
      <aside className="hidden w-64 shrink-0 flex-col gap-8 bg-sidebar p-5 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        {brand}
        {nav}
        <p className="mt-auto text-xs text-sidebar-muted">CareerCompass AI · Live NLP Engine</p>
      </aside>
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 bg-sidebar px-4 py-3 lg:hidden">
        {brand}
        <button aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-sidebar-foreground outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-accent">
          {open ? <X /> : <Menu />}
        </button>
      </header>
      {open && <div id="mobile-nav" className="sticky top-[68px] z-20 bg-sidebar px-4 pb-4 shadow-card lg:hidden">{nav}</div>}
      <main id="main" className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:p-10">{children}</main>
    </div>
  );
}
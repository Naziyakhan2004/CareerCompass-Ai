import type { ReactNode } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-xl border bg-card p-5 shadow-card sm:p-6", className)}>{children}</div>;
}

export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{subtitle}</p>
    </div>
  );
}

export function DemoBadge({ label = "Demo / sample data" }: { label?: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-medium text-warning">
      {label}
    </span>
  );
}

type Tone = "success" | "danger" | "neutral" | "primary";
export function Chip({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  const tones: Record<Tone, string> = {
    success: "bg-success-soft text-success",
    danger: "bg-destructive-soft text-destructive",
    neutral: "bg-secondary text-secondary-foreground",
    primary: "bg-primary-soft text-primary",
  };
  return <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-sm font-medium", tones[tone])}>{children}</span>;
}

export function Button({
  variant = "primary",
  className,
  asChild = false,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost"; asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  const v = {
    primary: "bg-primary text-primary-foreground hover:opacity-90",
    outline: "border bg-card text-foreground hover:bg-muted",
    ghost: "text-primary hover:bg-primary-soft",
  }[variant];
  return (
    <Component
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        v,
        className,
      )}
      {...props}
    />
  );
}

export function Progress({ value, tone = "primary" }: { value: number; tone?: "primary" | "success" | "warning" }) {
  const bg = { primary: "bg-primary", success: "bg-success", warning: "bg-warning" }[tone];
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full transition-all duration-500", bg)} style={{ width: `${value}%` }} />
    </div>
  );
}

export function ScoreRing({ value, label }: { value: number; label: string }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center">
      <svg role="img" width="110" height="110" viewBox="0 0 110 110" aria-label={`${label}: ${value}%`}>
        <circle cx="55" cy="55" r={r} fill="none" strokeWidth="10" className="stroke-muted" />
        <circle
          cx="55" cy="55" r={r} fill="none" strokeWidth="10" strokeLinecap="round"
          className="stroke-primary transition-all duration-700"
          strokeDasharray={c} strokeDashoffset={c - (value / 100) * c}
          transform="rotate(-90 55 55)"
        />
        <text x="55" y="61" textAnchor="middle" aria-hidden className="fill-foreground text-xl font-bold">{value}%</text>
      </svg>
      <span className="mt-2 text-center text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return <p role="alert" className="mt-2 rounded-lg bg-destructive-soft px-3 py-2 text-sm text-destructive">{children}</p>;
}

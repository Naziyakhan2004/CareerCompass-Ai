import { createElement, type ComponentType } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route as ResumeRoute } from "@/routes/resume";
import { Route as JobsRoute } from "@/routes/jobs";
import { Route as RoadmapRoute } from "@/routes/roadmap";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a>,
}));

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); localStorage.clear(); });
const mount = (route: { options: { component?: unknown } }) => render(createElement(route.options.component as ComponentType));
const choose = (file: File) => fireEvent.change(screen.getByLabelText("Resume PDF file"), { target: { files: [file] } });

describe("prototype interaction regressions", () => {
  it("does not show a report after removing a PDF during analysis", () => {
    vi.useFakeTimers(); mount(ResumeRoute);
    choose(new File(["sample"], "sample.pdf"));
    fireEvent.click(screen.getByRole("button", { name: "Analyze Resume" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove file" }));
    act(() => { vi.advanceTimersByTime(1200); });
    expect(screen.queryByRole("region", { name: "Analysis report" })).toBeNull();
    expect(screen.getByRole("button", { name: "Analyze Resume" })).toBeEnabled();
  });
  it("cancels old analysis when another file is selected", () => {
    vi.useFakeTimers(); mount(ResumeRoute);
    choose(new File(["sample"], "sample.pdf"));
    fireEvent.click(screen.getByRole("button", { name: "Analyze Resume" }));
    choose(new File(["unsupported"], "bad.docx"));
    act(() => { vi.advanceTimersByTime(1200); });
    expect(screen.queryByRole("region", { name: "Analysis report" })).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("not supported");
  });
  it("removes stale job results when the description changes or sample is selected", () => {
    mount(JobsRoute);
    fireEvent.click(screen.getByRole("button", { name: "Use sample job description" }));
    fireEvent.click(screen.getByRole("button", { name: "Match Job" }));
    expect(screen.getByRole("region", { name: "Matching result" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Job description"), { target: { value: "" } });
    expect(screen.queryByRole("region", { name: "Matching result" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Use sample job description" }));
    fireEvent.click(screen.getByRole("button", { name: "Match Job" }));
    fireEvent.click(screen.getByRole("button", { name: "Use sample job description" }));
    expect(screen.queryByRole("region", { name: "Matching result" })).toBeNull();
  });
  it.each(["null", "[]", "not JSON", '"string"'])("ignores invalid saved progress: %s", (saved) => {
    localStorage.setItem("cc-roadmap-progress", saved); mount(RoadmapRoute);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getAllByRole("checkbox")).toHaveLength(9);
  });
  it("counts only completed known tasks, not unknown keys or truthy non-booleans", () => {
    localStorage.setItem("cc-roadmap-progress", JSON.stringify({ t1: true, t2: "false", unknown: true }));
    mount(RoadmapRoute);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "11");
    expect(screen.getAllByRole("checkbox")[0]).toBeChecked();
    expect(screen.getAllByRole("checkbox")[1]).not.toBeChecked();
  });
  it("keeps checkbox and reset working when storage writes fail", () => {
    mount(RoadmapRoute);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage blocked"); });
    const checkbox = screen.getAllByRole("checkbox")[0];
    if (!checkbox) throw new Error("Expected a roadmap checkbox");
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Reset progress" }));
    expect(checkbox).not.toBeChecked();
  });
});
import { describe, expect, it } from "vitest";
import { compareSkills, extractSkills, validateResumeFile } from "@/lib/mock-data";

describe("prototype logic", () => {
  it("rejects missing and non-PDF files", () => {
    expect(validateResumeFile(null)).toMatch(/choose/);
    expect(validateResumeFile(new File(["x"], "cv.docx"))).toMatch(/not supported/);
    expect(validateResumeFile(new File(["x"], "cv.pdf", { type: "application/pdf" }))).toBeNull();
  });
  it("scores skill overlap", () => {
    expect(compareSkills(["React", "SQL"], ["React", "SQL", "Docker", "Git"]).score).toBe(50);
    expect(extractSkills("Need React and Node.js, not Java")).toEqual(["Java", "React", "Node.js"]);
  });
  it("rejects empty PDFs", () => {
    expect(validateResumeFile(new File([], "empty.pdf", { type: "application/pdf" }))).toMatch(/empty/);
  });
  it("accepts up to 5 MB and rejects larger PDFs", () => {
    expect(validateResumeFile(new File([new Uint8Array(5 * 1024 * 1024)], "limit.pdf"))).toBeNull();
    expect(validateResumeFile(new File([new Uint8Array(5 * 1024 * 1024 + 1)], "large.pdf"))).toMatch(/larger than 5 MB/);
  });
  it("scores a full match as 100 and no matches as 0", () => {
    expect(compareSkills(["React", "SQL"], ["React", "SQL"]).score).toBe(100);
    expect(compareSkills([], ["React", "SQL"]).score).toBe(0);
  });
  it("finds no skills in blank or irrelevant text (blank-input rule)", () => {
    expect(extractSkills("")).toEqual([]);
    expect(extractSkills("   ")).toEqual([]);
    expect(extractSkills("A generic sentence with no tech keywords at all")).toEqual([]);
  });
});

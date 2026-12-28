import { describe, expect, it } from "vitest";
import { SAMPLE_CONTENT, normalizeContent } from "./resume";
import { reviewResume } from "./review";

const issueIds = (content) => reviewResume(normalizeContent(content)).issues.map((i) => i.id);

describe("reviewResume", () => {
  it("scores an empty resume low and lists the most serious issues first", () => {
    const review = reviewResume(normalizeContent({}));
    expect(review.score).toBeLessThan(50);
    expect(review.issues[0].severity).toBe("error");
    expect(review.issues.map((i) => i.id)).toEqual(expect.arrayContaining(["name", "email", "experience"]));
  });

  it("scores the sample resume as strong", () => {
    expect(reviewResume(SAMPLE_CONTENT).score).toBeGreaterThanOrEqual(80);
  });

  it("flags placeholders left over from the example text", () => {
    expect(issueIds({ basic: { summary: "Developer with [X] years of experience." } })).toContain("placeholders");
    expect(issueIds(SAMPLE_CONTENT)).not.toContain("placeholders");
  });

  it("flags links that aren't real web addresses", () => {
    const flagged = (url) => issueIds({ basic: { socials: { portfolio: url } } }).includes("links");
    expect(flagged("my site")).toBe(true);
    expect(flagged("javascript:alert(1)")).toBe(true);
    expect(flagged("alex.dev")).toBe(false);
  });

  it("flags first-person summaries, including a capitalised “My”", () => {
    const flagged = (summary) => issueIds({ basic: { summary } }).includes("summary-pronouns");
    expect(flagged("My goal is to ship great products.")).toBe(true);
    expect(flagged("Engineer who ships great products.")).toBe(false);
  });

  it("flags passive phrases in bullets", () => {
    const ids = issueIds({ experience: [{ role: "Dev", description: "Responsible for the API" }] });
    expect(ids).toContain("weak-phrases");
  });
});

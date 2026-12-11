import { describe, expect, it } from "vitest";
import { analyzeJobMatch, findSkills } from "./keywords";
import { normalizeContent } from "./resume";

describe("findSkills", () => {
  it("finds skills written in different ways", () => {
    expect(findSkills("We use ReactJS, NodeJS, k8s and Postgres")).toEqual(
      expect.arrayContaining(["React", "Node.js", "Kubernetes", "PostgreSQL"])
    );
  });

  it("doesn't match a skill inside a longer one", () => {
    expect(findSkills("JavaScript and Node.js")).not.toContain("Java");
  });

  it("ignores ordinary words that are also skill names", () => {
    // Lowercase, mid-sentence: everyday words, not the skills "Excel", "Go", "React" or "Node.js".
    const text = "You will excel here. Spring 2026 start; we go fast and react quickly to graph node changes.";
    expect(findSkills(text)).toEqual([]);
  });
});

describe("analyzeJobMatch", () => {
  const resume = normalizeContent({ skills: [{ name: "React" }, { name: "Node.js" }] });

  it("waits for a real job description", () => {
    expect(analyzeJobMatch("React", resume)).toBeNull();
  });

  it("separates matched and missing skills and scores the overlap", () => {
    const jd = "We are hiring a developer with React, Node.js and Docker to build our platform.";
    const result = analyzeJobMatch(jd, resume);
    const found = Object.fromEntries(result.skills.map((s) => [s.name, s.found]));
    expect(found).toEqual({ React: true, "Node.js": true, Docker: false });
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThan(100);
  });
});

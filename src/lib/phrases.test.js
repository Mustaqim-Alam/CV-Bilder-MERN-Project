import { describe, expect, it } from "vitest";
import { PLACEHOLDER, ROLES, guessRole } from "./phrases";
import { appendLine } from "./resume";

describe("guessRole", () => {
  it("picks the most specific role for a job title", () => {
    expect(guessRole("Frontend Developer").key).toBe("frontend");
    expect(guessRole("JavaScript Developer").key).toBe("software");
    expect(guessRole("Senior Data Analyst").key).toBe("data");
    expect(guessRole("HR Executive").key).toBe("hr");
    expect(guessRole("Account Manager").key).toBe("sales");
    expect(guessRole("Product Designer").key).toBe("design");
    expect(guessRole("Customer Support Executive").key).toBe("support");
  });

  it("falls back to the first role when nothing matches", () => {
    expect(guessRole("").key).toBe(ROLES[0].key);
    expect(guessRole("Astronaut").key).toBe(ROLES[0].key);
  });

  it("gives every role a summary and several bullets with placeholders to fill in", () => {
    for (const role of ROLES) {
      expect(role.bullets.length).toBeGreaterThanOrEqual(5);
      expect(PLACEHOLDER.test(role.summary)).toBe(true);
    }
  });
});

describe("appendLine", () => {
  it("adds a line under existing text, or starts the text", () => {
    expect(appendLine("", "Built X")).toBe("Built X");
    expect(appendLine("Led Y\n\n", "Built X")).toBe("Led Y\nBuilt X");
  });
});

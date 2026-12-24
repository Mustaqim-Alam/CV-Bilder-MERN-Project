import { describe, expect, it } from "vitest";
import { toPlainText } from "./plainText";
import { SAMPLE_CONTENT, normalizeContent } from "./resume";

describe("toPlainText", () => {
  it("lists the header and every visible section as plain text", () => {
    const text = toPlainText(SAMPLE_CONTENT);
    expect(text.startsWith("Alex Morgan\nFull-Stack Developer\nalex.morgan@example.com | ")).toBe(true);
    expect(text).toContain("EXPERIENCE\nSoftware Engineer, Northwind Labs · Remote · Mar 2023 – Present\n- Led the rebuild");
    expect(text).toContain("LANGUAGES\nEnglish (Native), Spanish (Conversational)");
    expect(text).not.toMatch(/\n{3,}/);
  });

  it("leaves out hidden sections", () => {
    const content = normalizeContent({ ...SAMPLE_CONTENT, settings: { ...SAMPLE_CONTENT.settings, hiddenSections: ["skills"] } });
    expect(toPlainText(content)).not.toContain("SKILLS");
  });
});

import { describe, expect, it } from "vitest";
import { DEFAULT_SECTION_ORDER, fileNameFor, filledItems, normalizeContent, safeHref, toBullets } from "./resume";

describe("normalizeContent", () => {
  it("turns empty or broken input into a complete resume", () => {
    for (const input of [undefined, null, "oops", {}]) {
      const content = normalizeContent(input);
      expect(content.experience).toEqual([]);
      expect(content.settings.template).toBe("classic");
      expect(content.settings.sectionOrder).toEqual(DEFAULT_SECTION_ORDER);
      expect(content.target.jobDescription).toBe("");
    }
  });

  it("gives list items stable ids and keeps existing ones", () => {
    const content = normalizeContent({ experience: [{ id: "keep", role: "Dev" }, { role: "QA" }, null] });
    expect(content.experience).toHaveLength(2);
    expect(content.experience[0].id).toBe("keep");
    expect(content.experience[1].id).toEqual(expect.any(String));
  });

  it("drops unknown sections and appends missing ones to the order", () => {
    const { settings } = normalizeContent({ settings: { sectionOrder: ["skills", "bogus", "skills"] } });
    expect(settings.sectionOrder[0]).toBe("skills");
    expect(settings.sectionOrder).not.toContain("bogus");
    expect([...settings.sectionOrder].sort()).toEqual([...DEFAULT_SECTION_ORDER].sort());
  });
});

describe("safeHref", () => {
  it("allows web and mail links and adds a missing https://", () => {
    expect(safeHref("https://a.dev")).toBe("https://a.dev");
    expect(safeHref("mailto:a@b.co")).toBe("mailto:a@b.co");
    expect(safeHref("github.com/a")).toBe("https://github.com/a");
  });

  it("blocks script links", () => {
    expect(safeHref("javascript:alert(1)")).toBeUndefined();
    expect(safeHref("  ")).toBeUndefined();
  });
});

describe("text helpers", () => {
  it("splits descriptions into bullets without their markers", () => {
    expect(toBullets("- Built X\n• Led Y\n\n* Cut Z")).toEqual(["Built X", "Led Y", "Cut Z"]);
  });

  it("ignores list items the user added but never filled in", () => {
    const items = [{ id: "1", current: false, technologies: [] }, { id: "2", role: "Dev" }];
    expect(filledItems(items).map((i) => i.id)).toEqual(["2"]);
  });

  it("names the PDF after the person", () => {
    expect(fileNameFor({ basic: { name: "Zoë O'Neil" } })).toBe("Zoë_O_Neil_Resume");
    expect(fileNameFor({ basic: {} })).toBe("Resume_Resume");
  });
});

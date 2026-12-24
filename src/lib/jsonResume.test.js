import { describe, expect, it } from "vitest";
import { fromIsoDate, fromJsonResume, parseResumeFile, toIsoDate, toJsonResume } from "./jsonResume";
import { SAMPLE_CONTENT } from "./resume";

describe("dates", () => {
  it("converts between resume dates and ISO dates", () => {
    expect(toIsoDate("Jul 2023")).toBe("2023-07");
    expect(toIsoDate("2023")).toBe("2023");
    expect(fromIsoDate("2023-07-01")).toBe("Jul 2023");
    expect(fromIsoDate("Summer 2020")).toBe("Summer 2020");
  });
});

describe("JSON Resume import / export", () => {
  it("keeps the important fields through an export and re-import", () => {
    const back = fromJsonResume(toJsonResume(SAMPLE_CONTENT));
    expect(back.basic.name).toBe(SAMPLE_CONTENT.basic.name);
    expect(back.basic.socials.github).toBe(SAMPLE_CONTENT.basic.socials.github);
    expect(back.experience[0]).toMatchObject({ role: "Software Engineer", startDate: "Mar 2023", current: true });
    expect(back.skills.map((s) => s.name)).toEqual(SAMPLE_CONTENT.skills.map((s) => s.name));
    expect(back.settings.template).toBe(SAMPLE_CONTENT.settings.template);
    expect(back.languages.map((l) => [l.name, l.level])).toEqual([
      ["English", "Native"],
      ["Spanish", "Conversational"],
    ]);
  });

  it("keeps awards through an export and re-import", () => {
    const content = { ...SAMPLE_CONTENT, awards: [{ id: "a", title: "Hackathon winner", issuer: "MLH", year: "2024", description: "1st of 80 teams" }] };
    expect(fromJsonResume(toJsonResume(content)).awards[0]).toMatchObject({
      title: "Hackathon winner",
      issuer: "MLH",
      year: "2024",
      description: "1st of 80 teams",
    });
  });

  it("reads design settings from exports made before the rename to Inkfolio", () => {
    const old = { basics: { name: "A" }, meta: { careermaker: { settings: { template: "minimal" } } } };
    expect(fromJsonResume(old).settings.template).toBe("minimal");
  });

  it("accepts JSON Resume and Inkfolio files, and rejects anything else", () => {
    expect(parseResumeFile(JSON.stringify({ basics: { name: "A" } })).basic.name).toBe("A");
    expect(parseResumeFile(JSON.stringify({ basic: { name: "B" } })).basic.name).toBe("B");
    expect(() => parseResumeFile("not json")).toThrow("valid JSON");
    expect(() => parseResumeFile("[1, 2]")).toThrow("Unrecognised format");
  });
});

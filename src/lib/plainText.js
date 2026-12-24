// The resume as plain text, for job portals that ask you to paste your resume into a box.
import { SECTIONS, contactItems, dateRange, displayUrl, filledItems, toBullets, visibleSections } from "./resume";

const line = (...parts) => parts.filter(Boolean).join(" · ");
const bullets = (text) => toBullets(text).map((b) => `- ${b}`);

function sectionLines(key, content) {
  switch (key) {
    case "summary":
      return [content.basic.summary.trim()];
    case "experience":
      return filledItems(content.experience).flatMap((e) => [
        line([e.role, e.company].filter(Boolean).join(", "), e.location, dateRange(e.startDate, e.endDate, e.current)),
        ...bullets(e.description),
        e.technologies?.length ? `Tools: ${e.technologies.join(", ")}` : "",
        "",
      ]);
    case "projects":
      return filledItems(content.projects).flatMap((p) => [
        line(p.title, p.link && displayUrl(p.link)),
        ...bullets(p.description),
        p.technologies?.length ? `Tech: ${p.technologies.join(", ")}` : "",
        "",
      ]);
    case "education":
      return filledItems(content.education).map((e) =>
        line(e.degree, e.institution, dateRange(e.startYear, e.endYear), e.percentage)
      );
    case "skills":
      return [content.skills.map((s) => s.name?.trim()).filter(Boolean).join(", ")];
    case "certificates":
      return filledItems(content.certificates).map((c) => line(c.name, c.authority, c.year));
    case "languages":
      return [
        filledItems(content.languages)
          .filter((l) => l.name?.trim())
          .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
          .join(", "),
      ];
    case "awards":
      return filledItems(content.awards).flatMap((a) => [line(a.title, a.issuer, a.year), a.description?.trim() || ""]);
    default:
      return [];
  }
}

/** `content` must be normalised (see normalizeContent). */
export function toPlainText(content) {
  const { basic } = content;
  const header = [basic.name, basic.title, contactItems(basic).map((c) => c.text).join(" | ")].filter(Boolean);

  const sections = visibleSections(content).map((key) =>
    [SECTIONS[key].label.toUpperCase(), ...sectionLines(key, content).filter((l, i, all) => l || all[i - 1])].join("\n").trim()
  );

  return [header.join("\n"), ...sections].filter(Boolean).join("\n\n") + "\n";
}

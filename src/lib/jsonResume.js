// Import / export in the open JSON Resume format (https://jsonresume.org/schema),
// so users own their data and can move it between tools.
import { filledItems, normalizeContent, skillLevelLabel, toBullets } from "./resume";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Jul 2023" -> "2023-07", "2023" -> "2023"; anything else is passed through unchanged. */
export function toIsoDate(value) {
  const text = (value || "").trim();
  if (!text) return undefined;
  const monthYear = text.match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{4})$/);
  if (monthYear) {
    const month = MONTHS.findIndex((m) => m.toLowerCase() === monthYear[1].toLowerCase());
    if (month >= 0) return `${monthYear[2]}-${String(month + 1).padStart(2, "0")}`;
  }
  return text;
}

/** "2023-07-01" / "2023-07" -> "Jul 2023", "2023" -> "2023". */
export function fromIsoDate(value) {
  const text = (value || "").trim();
  const iso = text.match(/^(\d{4})-(\d{2})/);
  if (iso) return `${MONTHS[Number(iso[2]) - 1] ?? ""} ${iso[1]}`.trim();
  return text;
}

const LEVEL_VALUES = { beginner: 40, intermediate: 60, advanced: 80, expert: 95, master: 95 };

const nonEmpty = (obj) =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0))
  );

export function toJsonResume(content) {
  const c = normalizeContent(content);
  const { basic } = c;
  const profiles = [
    basic.socials.linkedin && { network: "LinkedIn", url: basic.socials.linkedin },
    basic.socials.github && { network: "GitHub", url: basic.socials.github },
  ].filter(Boolean);

  return {
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: nonEmpty({
      name: basic.name,
      label: basic.title,
      email: basic.email,
      phone: basic.phone,
      url: basic.socials.portfolio,
      summary: basic.summary,
      location: basic.city ? { city: basic.city } : undefined,
      profiles,
    }),
    work: c.experience.map((e) =>
      nonEmpty({
        name: e.company,
        position: e.role,
        location: e.location,
        startDate: toIsoDate(e.startDate),
        endDate: e.current ? undefined : toIsoDate(e.endDate),
        highlights: toBullets(e.description),
        keywords: e.technologies,
      })
    ),
    education: c.education.map((e) =>
      nonEmpty({
        institution: e.institution,
        studyType: e.degree,
        startDate: toIsoDate(e.startYear),
        endDate: toIsoDate(e.endYear),
        score: e.percentage,
      })
    ),
    projects: c.projects.map((p) =>
      nonEmpty({ name: p.title, url: p.link, description: p.description, keywords: p.technologies })
    ),
    skills: c.skills.filter((s) => s.name?.trim()).map((s) => nonEmpty({ name: s.name, level: skillLevelLabel(s.level) })),
    certificates: c.certificates.map((cert) =>
      nonEmpty({ name: cert.name, issuer: cert.authority, date: toIsoDate(cert.year), url: cert.link })
    ),
    languages: filledItems(c.languages).map((l) => nonEmpty({ language: l.name, fluency: l.level })),
    awards: filledItems(c.awards).map((a) =>
      nonEmpty({ title: a.title, awarder: a.issuer, date: toIsoDate(a.year), summary: a.description })
    ),
    meta: { canonical: "https://jsonresume.org/schema", version: "v1.0.0", inkfolio: { settings: c.settings } },
  };
}

export function fromJsonResume(json) {
  const basics = json.basics || {};
  const profile = (network) =>
    (basics.profiles || []).find((p) => p.network?.toLowerCase() === network)?.url ||
    (basics.profiles || []).find((p) => p.network?.toLowerCase() === network)?.username;
  const location = basics.location || {};

  return normalizeContent({
    basic: {
      name: basics.name,
      title: basics.label,
      email: basics.email,
      phone: basics.phone,
      city: [location.city, location.region].filter(Boolean).join(", ") || location.address,
      summary: basics.summary,
      socials: { linkedin: profile("linkedin"), github: profile("github"), portfolio: basics.url },
    },
    experience: (json.work || []).map((w) => ({
      role: w.position,
      company: w.name || w.company,
      location: w.location,
      startDate: fromIsoDate(w.startDate),
      endDate: fromIsoDate(w.endDate),
      current: !w.endDate,
      description: [w.summary, ...(w.highlights || [])].filter(Boolean).join("\n"),
      technologies: w.keywords || [],
    })),
    education: (json.education || []).map((e) => ({
      degree: [e.studyType, e.area].filter(Boolean).join(", "),
      institution: e.institution,
      startYear: fromIsoDate(e.startDate),
      endYear: fromIsoDate(e.endDate),
      percentage: e.score,
    })),
    projects: (json.projects || []).map((p) => ({
      title: p.name,
      link: p.url,
      description: [p.description, ...(p.highlights || [])].filter(Boolean).join("\n"),
      technologies: p.keywords || [],
    })),
    skills: (json.skills || []).flatMap((s) => {
      const level = LEVEL_VALUES[(s.level || "").toLowerCase()] ?? "";
      // JSON Resume groups skills ("Frontend": [React, Vue]); flatten groups into single skills.
      return s.keywords?.length ? s.keywords.map((name) => ({ name, level })) : [{ name: s.name, level }];
    }),
    certificates: (json.certificates || []).map((c) => ({
      name: c.name,
      authority: c.issuer,
      year: fromIsoDate(c.date)?.slice(-4),
      link: c.url,
    })),
    languages: (json.languages || []).map((l) => ({ name: l.language, level: l.fluency })),
    awards: (json.awards || []).map((a) => ({
      title: a.title,
      issuer: a.awarder,
      year: fromIsoDate(a.date)?.slice(-4),
      description: a.summary,
    })),
    // "careermaker" is the key older exports used, before the rename.
    settings: (json.meta?.inkfolio ?? json.meta?.careermaker)?.settings,
  });
}

/** Accepts either JSON Resume or Inkfolio's own content shape. Throws on anything else. */
export function parseResumeFile(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  if (json && typeof json === "object") {
    if (json.basics) return fromJsonResume(json);
    if (json.basic) return normalizeContent(json);
  }
  throw new Error("Unrecognised format. Use a JSON Resume file or an Inkfolio export.");
}

export function downloadJson(data, fileName) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: fileName });
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

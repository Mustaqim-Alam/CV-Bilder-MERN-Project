// Rule-based resume review: what recruiters and ATS filters commonly flag.
// Each check points at the editor step that fixes it.
import { PLACEHOLDER } from "./phrases";
import { filledItems, safeHref, toBullets } from "./resume";

const WEIGHT = { error: 12, warning: 6, tip: 3 };

const WEAK_PHRASES = [
  "responsible for",
  "duties included",
  "worked on",
  "helped with",
  "assisted with",
  "involved in",
  "tasked with",
  "in charge of",
];

const HAS_NUMBER = /\d|%|\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|double[ds]?|tripled?|halved)\b/i;
const FIRST_PERSON = /\b(I|I'm|I've|[Mm]e|[Mm]y)\b/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A link a browser can open: allowed scheme and a real-looking domain ("my site" or "localhost" fail). */
function isValidLink(url) {
  const href = safeHref(url);
  if (!href || href.startsWith("mailto:")) return Boolean(href);
  try {
    return new URL(href).hostname.includes(".");
  } catch {
    return false;
  }
}

function check(list, { id, step, severity, passed, message, detail }) {
  list.push({ id, step, severity, passed: Boolean(passed), message, detail });
}

export function reviewResume(content) {
  const checks = [];
  const { basic = {}, settings = {} } = content;
  const experience = filledItems(content.experience);
  const education = filledItems(content.education);
  const projects = filledItems(content.projects);
  const skills = content.skills.filter((s) => s.name?.trim());
  const hidden = settings.hiddenSections || [];

  // ---- Contact ----
  check(checks, { id: "name", step: "basic", severity: "error", passed: basic.name?.trim(), message: "Add your full name." });
  check(checks, {
    id: "email",
    step: "basic",
    severity: "error",
    passed: EMAIL.test(basic.email?.trim() || ""),
    message: basic.email?.trim() ? "Your email address doesn't look valid." : "Add an email address.",
  });
  check(checks, { id: "phone", step: "basic", severity: "warning", passed: basic.phone?.trim(), message: "Add a phone number so recruiters can call you." });
  check(checks, { id: "headline", step: "basic", severity: "warning", passed: basic.title?.trim(), message: "Add a headline with the role you're targeting, e.g. “Frontend Developer”." });
  check(checks, { id: "location", step: "basic", severity: "tip", passed: basic.city?.trim(), message: "Add your city — many recruiters filter by location." });
  check(checks, { id: "linkedin", step: "basic", severity: "tip", passed: basic.socials?.linkedin?.trim(), message: "Add your LinkedIn profile." });

  const badLinks = [
    ...Object.values(basic.socials || {}),
    ...projects.map((p) => p.link),
    ...filledItems(content.certificates).map((c) => c.link),
  ].filter((url) => url?.trim() && !isValidLink(url));
  check(checks, {
    id: "links",
    step: "basic",
    severity: "warning",
    passed: badLinks.length === 0,
    message: "Some links aren't valid web addresses and won't be clickable.",
    detail: badLinks.join(", "),
  });

  // ---- Summary ----
  const summary = basic.summary?.trim() || "";
  check(checks, { id: "summary", step: "basic", severity: "warning", passed: summary && !hidden.includes("summary"), message: "Add a 2–4 sentence professional summary." });
  if (summary) {
    check(checks, {
      id: "summary-length",
      step: "basic",
      severity: "tip",
      passed: summary.length >= 150 && summary.length <= 700,
      message: summary.length < 150 ? "Your summary is very short — aim for 2–4 sentences." : "Your summary is long — keep it under ~700 characters.",
    });
    check(checks, {
      id: "summary-pronouns",
      step: "basic",
      severity: "tip",
      passed: !FIRST_PERSON.test(summary),
      message: "Drop “I / my” from the summary — resumes are written in implied first person.",
    });
  }

  // ---- Experience & projects ----
  check(checks, {
    id: "experience",
    step: experience.length || !projects.length ? "experience" : "projects",
    severity: "warning",
    passed: experience.length > 0 || projects.length > 0,
    message: "Add work experience or projects — this is what recruiters read first.",
  });

  const bullets = [...experience, ...projects].flatMap((item) => toBullets(item.description));

  const undated = experience.filter((e) => !e.startDate?.trim());
  check(checks, {
    id: "experience-dates",
    step: "experience",
    severity: "warning",
    passed: undated.length === 0,
    message: "Add start dates to every job.",
    detail: undated.map((e) => e.role || e.company).filter(Boolean).join(", "),
  });

  const thin = experience.filter((e) => toBullets(e.description).length < 2);
  check(checks, {
    id: "experience-bullets",
    step: "experience",
    severity: "tip",
    passed: experience.length === 0 || thin.length === 0,
    message: "Give each job at least 2 achievement bullets.",
    detail: thin.map((e) => e.role || e.company).filter(Boolean).join(", "),
  });

  if (bullets.length >= 3) {
    const quantified = bullets.filter((b) => HAS_NUMBER.test(b)).length;
    check(checks, {
      id: "quantified",
      step: "experience",
      severity: "warning",
      passed: quantified / bullets.length >= 0.3,
      message: `Only ${quantified} of ${bullets.length} bullets include a number. Quantify impact: users, %, time saved, revenue.`,
    });
  }

  const weak = bullets.filter((b) => WEAK_PHRASES.some((p) => b.toLowerCase().includes(p)));
  check(checks, {
    id: "weak-phrases",
    step: "experience",
    severity: "warning",
    passed: weak.length === 0,
    message: "Replace passive phrases like “responsible for” with action verbs: Built, Led, Reduced, Shipped.",
    detail: weak.slice(0, 2).map((b) => `“${b.length > 70 ? `${b.slice(0, 70)}…` : b}”`).join("  "),
  });

  // Left over from the example phrases (e.g. "by [X]%").
  const unfilled = [summary, ...bullets].filter((text) => PLACEHOLDER.test(text));
  check(checks, {
    id: "placeholders",
    step: PLACEHOLDER.test(summary) ? "basic" : "experience",
    severity: "error",
    passed: unfilled.length === 0,
    message: "Replace the [placeholders] from the example text with your own details.",
    detail: unfilled.slice(0, 2).map((t) => `“${t.length > 70 ? `${t.slice(0, 70)}…` : t}”`).join("  "),
  });

  const long = bullets.filter((b) => b.length > 220);
  check(checks, {
    id: "long-bullets",
    step: "experience",
    severity: "tip",
    passed: long.length === 0,
    message: "Some bullets run over ~2 lines. Shorter bullets are easier to scan.",
  });

  // ---- Education & skills ----
  check(checks, { id: "education", step: "education", severity: "warning", passed: education.length > 0, message: "Add your education." });

  check(checks, {
    id: "skills",
    step: "skills",
    severity: skills.length === 0 ? "warning" : "tip",
    passed: skills.length >= 5 && skills.length <= 20,
    message: skills.length < 5 ? "List at least 5 relevant skills — ATS filters match on them." : "Over 20 skills dilutes the list. Keep the most relevant.",
  });

  const lower = skills.map((s) => s.name.trim().toLowerCase());
  const duplicates = [...new Set(lower.filter((name, i) => lower.indexOf(name) !== i))];
  check(checks, {
    id: "skills-duplicates",
    step: "skills",
    severity: "tip",
    passed: duplicates.length === 0,
    message: "Remove duplicate skills.",
    detail: duplicates.join(", "),
  });

  // ---- Length ----
  const words = [summary, ...bullets].join(" ").split(/\s+/).filter(Boolean).length;
  check(checks, {
    id: "length",
    step: "experience",
    severity: "tip",
    passed: words <= 750,
    message: `About ${words} words of descriptions — most strong resumes fit on 1–2 pages. Trim older or less relevant points.`,
  });

  const total = checks.reduce((sum, c) => sum + WEIGHT[c.severity], 0);
  const earned = checks.filter((c) => c.passed).reduce((sum, c) => sum + WEIGHT[c.severity], 0);

  return {
    score: Math.round((earned / total) * 100),
    issues: checks.filter((c) => !c.passed).sort((a, b) => WEIGHT[b.severity] - WEIGHT[a.severity]),
    passedCount: checks.filter((c) => c.passed).length,
    total: checks.length,
  };
}

// Resume content model: defaults, normalisation and small text helpers
// shared by the editor and every template.

export const SECTIONS = {
  summary: { label: "Summary" },
  experience: { label: "Experience" },
  projects: { label: "Projects" },
  education: { label: "Education" },
  skills: { label: "Skills" },
  certificates: { label: "Certifications" },
  languages: { label: "Languages" },
  awards: { label: "Awards" },
};

export const DEFAULT_SECTION_ORDER = Object.keys(SECTIONS);

export const DEFAULT_SETTINGS = {
  template: "classic",
  accent: "#1d3557",
  font: "sans",
  // Text size and line spacing: "compact" | "standard" | "roomy" (see DENSITIES in templates).
  density: "standard",
  sectionOrder: DEFAULT_SECTION_ORDER,
  hiddenSections: [],
  // Optional name for the resume itself ("Frontend roles"). Empty = use the person's name.
  customTitle: "",
};

export const SKILL_LEVELS = [
  { value: "", label: "No level" },
  { value: 40, label: "Beginner" },
  { value: 60, label: "Intermediate" },
  { value: 80, label: "Advanced" },
  { value: 95, label: "Expert" },
];

export const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

// Spoken languages, most fluent first.
export const LANGUAGE_LEVELS = ["Native", "Fluent", "Professional", "Conversational", "Basic"];

const LIST_KEYS = ["experience", "education", "projects", "skills", "certificates", "languages", "awards"];

function normaliseList(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      ...item,
      id: item.id || uid(),
      ...("technologies" in item && { technologies: Array.isArray(item.technologies) ? item.technologies : [] }),
    }));
}

/** Turns whatever the API returns (old or new shape, partial, empty) into a complete content object. */
export function normalizeContent(content) {
  const source = content && typeof content === "object" ? content : {};
  const settings = { ...DEFAULT_SETTINGS, ...(source.settings || {}) };

  const order = (Array.isArray(settings.sectionOrder) ? settings.sectionOrder : []).filter((key) => key in SECTIONS);
  DEFAULT_SECTION_ORDER.forEach((key) => {
    if (!order.includes(key)) order.push(key);
  });

  const normalised = {
    basic: { ...(source.basic || {}), socials: { ...(source.basic?.socials || {}) } },
    settings: {
      ...settings,
      sectionOrder: [...new Set(order)],
      hiddenSections: Array.isArray(settings.hiddenSections) ? settings.hiddenSections : [],
    },
    // The job this resume is tailored for (used by Job match).
    target: { jobDescription: "", ...(source.target || {}) },
  };
  LIST_KEYS.forEach((key) => {
    normalised[key] = normaliseList(source[key]);
  });
  return normalised;
}

export function isContentEmpty(content) {
  if (!content) return true;
  const basic = content.basic || {};
  const hasBasic = ["name", "title", "email", "phone", "city", "summary"].some((k) => basic[k]?.trim?.());
  return !hasBasic && LIST_KEYS.every((key) => !filledItems(content[key]).length);
}

// Fields that don't count as "the user wrote something".
const NON_CONTENT_KEYS = new Set(["id", "current", "level"]);

/** True for a list item the user added but hasn't filled in yet. */
export function isBlankItem(item) {
  return Object.entries(item).every(
    ([key, value]) => NON_CONTENT_KEYS.has(key) || (Array.isArray(value) ? value.length === 0 : !String(value ?? "").trim())
  );
}

export const filledItems = (list) => (list || []).filter((item) => !isBlankItem(item));

export function sectionHasData(content, key) {
  if (key === "summary") return Boolean(content.basic?.summary?.trim());
  return filledItems(content[key]).length > 0;
}

/** Section keys to render, in the user's order, skipping hidden or empty ones. */
export function visibleSections(content) {
  const { sectionOrder, hiddenSections } = content.settings;
  return sectionOrder.filter((key) => !hiddenSections.includes(key) && sectionHasData(content, key));
}

// ---------- text helpers ----------

export function toBullets(text) {
  return (text || "")
    .split("\n")
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}

/** Adds `line` as a new line at the end of `text`. */
export const appendLine = (text, line) => (text?.trim() ? `${text.replace(/\s+$/, "")}\n${line}` : line);

export function dateRange(start, end, current) {
  const finish = current ? "Present" : end;
  if (start && finish) return `${start} – ${finish}`;
  if (start) return `${start} – Present`;
  return finish || "";
}

/** Only allow http(s)/mailto links in the rendered resume; add https:// when the scheme is missing. */
export function safeHref(url) {
  const value = (url || "").trim();
  if (!value) return undefined;
  if (/^(https?:|mailto:)/i.test(value)) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return undefined;
  return `https://${value}`;
}

/** "https://www.linkedin.com/in/alex/" -> "linkedin.com/in/alex" (readable for humans and ATS parsers). */
export function displayUrl(url) {
  return (url || "").trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
}

export function skillLevelLabel(level) {
  const n = Number(level);
  if (!n) return "";
  if (n >= 90) return "Expert";
  if (n >= 75) return "Advanced";
  if (n >= 60) return "Intermediate";
  return "Beginner";
}

/** Snap old free-range levels (e.g. 50, 65) onto the select options. */
export function snapSkillLevel(level) {
  const n = Number(level);
  if (!n) return "";
  if (n >= 90) return 95;
  if (n >= 75) return 80;
  if (n >= 60) return 60;
  return 40;
}

export function resumeTitle(content, fallback = "Untitled Resume") {
  return content?.basic?.name?.trim() || fallback;
}

/** Name shown on the dashboard: the custom name if the user set one, otherwise the person's name. */
export function documentTitle(content, fallback = "Untitled Resume") {
  return content?.settings?.customTitle?.trim() || resumeTitle(content, fallback);
}

/** Title and content for a copy of a saved resume. The name is stored as the custom title so autosave keeps it. */
export function copyOf(cv) {
  const title = `${cv.title || "Untitled Resume"} (copy)`;
  const content = cv.content || {};
  return { title, content: { ...content, settings: { ...content.settings, customTitle: title } } };
}

export function fileNameFor(content) {
  const name = resumeTitle(content, "Resume").replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
  return `${name || "Resume"}_Resume`;
}

/** Contact details as display items, in a fixed order. */
export function contactItems(basic) {
  const socials = basic.socials || {};
  const link = (key, url) => safeHref(url) && { key, text: displayUrl(url), href: safeHref(url) };
  return [
    basic.email && { key: "email", text: basic.email, href: `mailto:${basic.email}` },
    basic.phone && { key: "phone", text: basic.phone },
    basic.city && { key: "city", text: basic.city },
    link("linkedin", socials.linkedin),
    link("github", socials.github),
    link("portfolio", socials.portfolio),
  ].filter(Boolean);
}

// ---------- sample data (used for template thumbnails and the landing page) ----------

export const SAMPLE_CONTENT = normalizeContent({
  basic: {
    name: "Alex Morgan",
    title: "Full-Stack Developer",
    email: "alex.morgan@example.com",
    phone: "+1 555 010 2030",
    city: "Austin, TX",
    summary:
      "Full-stack developer with 4 years of experience building React and Node.js products used by thousands of customers. Focused on fast, accessible interfaces and clean, well-tested APIs.",
    socials: {
      linkedin: "https://linkedin.com/in/alexmorgan",
      github: "https://github.com/alexmorgan",
    },
  },
  experience: [
    {
      role: "Software Engineer",
      company: "Northwind Labs",
      location: "Remote",
      startDate: "Mar 2023",
      current: true,
      description:
        "Led the rebuild of the customer dashboard in React, cutting load time by 45%\nDesigned REST APIs in Node.js and MongoDB serving 2M requests a day\nMentored 3 junior developers and introduced code review guidelines",
      technologies: ["React", "Node.js", "MongoDB", "AWS"],
    },
    {
      role: "Frontend Developer",
      company: "Brightline Studio",
      location: "Austin, TX",
      startDate: "Jun 2021",
      endDate: "Feb 2023",
      description:
        "Built 20+ responsive marketing and e-commerce sites for clients\nRaised accessibility scores from 70 to 98 across client projects",
      technologies: ["JavaScript", "Next.js", "Tailwind CSS"],
    },
  ],
  education: [
    {
      degree: "B.Sc. Computer Science",
      institution: "Lakeside University",
      startYear: "2017",
      endYear: "2021",
      percentage: "GPA 3.7 / 4.0",
    },
  ],
  projects: [
    {
      title: "TaskFlow",
      link: "github.com/alexmorgan/taskflow",
      description: "Real-time team task board with drag-and-drop and live updates over WebSockets.",
      technologies: ["React", "Socket.io", "Express"],
    },
  ],
  skills: [
    { name: "React", level: 95 },
    { name: "TypeScript", level: 80 },
    { name: "Node.js", level: 80 },
    { name: "MongoDB", level: 80 },
    { name: "AWS", level: 60 },
    { name: "Docker", level: 60 },
  ],
  certificates: [{ name: "AWS Certified Developer – Associate", authority: "Amazon Web Services", year: "2024" }],
  languages: [
    { name: "English", level: "Native" },
    { name: "Spanish", level: "Conversational" },
  ],
});

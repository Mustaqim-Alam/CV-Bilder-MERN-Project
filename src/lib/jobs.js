// The job application tracker: each job the user is going for, the stage it has reached,
// the resume they sent and when to follow up. It is kept in this browser (localStorage)
// for everyone, signed in or not, because the API has no endpoint for it yet.
import { uid } from "./resume";

const KEY = "cv_jobs";

export const STAGES = [
  { key: "wishlist", label: "Wishlist" },
  { key: "applied", label: "Applied" },
  { key: "interview", label: "Interview" },
  { key: "offer", label: "Offer" },
  { key: "rejected", label: "Rejected" },
];
const STAGE_KEYS = STAGES.map((stage) => stage.key);
export const stageLabel = (key) => STAGES.find((stage) => stage.key === key)?.label ?? "";

// Suggestions for the "Reason for rejection" field; the user can also write their own.
export const REJECTION_REASONS = [
  "No reply",
  "Position filled",
  "Not enough experience",
  "Missing a required skill",
  "Salary didn't match",
  "Didn't pass the technical round",
  "Didn't pass the interview",
  "Location or visa",
  "I withdrew",
];

// A follow-up only makes sense while the application is still open.
const OPEN_STAGES = new Set(["applied", "interview", "offer"]);

const TEXT_FIELDS = [
  "company",
  "role",
  "url",
  "location",
  "salary",
  "appliedOn",
  "followUpOn",
  "contact",
  "description",
  "notes",
  "rejectionReason",
  "resumeId",
  "resumeTitle",
];

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A day as YYYY-MM-DD in the user's time zone, the format <input type="date"> uses. */
export function today(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Whole days from one YYYY-MM-DD to another (negative when `to` is earlier). */
export function daysBetween(from, to) {
  const utc = (day) => {
    const [y, m, d] = day.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

function read() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter((job) => job?.id) : [];
  } catch {
    return [];
  }
}

function write(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

/** When the job last changed stage: the board shows the most recent first. */
const movedAt = (job) => job.history?.at(-1)?.at || job.createdAt || "";

export function listJobs() {
  return read().sort((a, b) => movedAt(b).localeCompare(movedAt(a)));
}

/** Puts `job` in `status`, records when, and fills in the applied date if it was left empty. */
function toStage(job, status) {
  if (job.status === status) return job;
  return {
    ...job,
    status,
    appliedOn: status === "applied" && !job.appliedOn ? today() : job.appliedOn,
    history: [...(job.history || []), { status, at: new Date().toISOString() }],
  };
}

/** Adds a job (no `id`) or updates one. Returns the saved job. */
export function saveJob(fields) {
  const values = Object.fromEntries(TEXT_FIELDS.map((key) => [key, String(fields[key] ?? "").trim()]));
  const status = STAGE_KEYS.includes(fields.status) ? fields.status : "wishlist";
  const now = new Date().toISOString();
  const list = read();
  const existing = fields.id && list.find((job) => job.id === fields.id);

  const job = toStage(
    existing ? { ...existing, ...values, updatedAt: now } : { id: uid(), ...values, history: [], createdAt: now, updatedAt: now },
    status
  );
  write(existing ? list.map((item) => (item.id === job.id ? job : item)) : [job, ...list]);
  return job;
}

export function moveJob(id, status) {
  const list = read();
  const job = list.find((item) => item.id === id);
  if (!job || !STAGE_KEYS.includes(status)) return null;
  const moved = toStage(job, status);
  write(list.map((item) => (item.id === id ? moved : item)));
  return moved;
}

/** Deletes a job and returns it, so the caller can offer to undo. */
export function removeJob(id) {
  const list = read();
  write(list.filter((job) => job.id !== id));
  return list.find((job) => job.id === id) ?? null;
}

export function restoreJob(job) {
  write([job, ...read().filter((item) => item.id !== job.id)]);
}

/** Points jobs at a resume's new id, e.g. when a browser resume moves into the account. */
export function relinkResume(fromId, toId) {
  const list = read();
  if (!list.some((job) => job.resumeId === fromId)) return;
  write(list.map((job) => (job.resumeId === fromId ? { ...job, resumeId: toId } : job)));
}

/** Days until the follow-up is due (0 = today, negative = late), or null when there is none. */
export function followUpIn(job, day = today()) {
  if (!DATE.test(job.followUpOn || "") || !OPEN_STAGES.has(job.status)) return null;
  return daysBetween(day, job.followUpOn);
}

const reached = (job, stage) => job.status === stage || (job.history || []).some((step) => step.status === stage);

export function jobStats(jobs, day = today()) {
  const applications = jobs.filter((job) => job.status !== "wishlist").length;
  const interviews = jobs.filter((job) => reached(job, "interview") || reached(job, "offer")).length;
  return {
    wishlist: jobs.length - applications,
    applications,
    interviews,
    offers: jobs.filter((job) => reached(job, "offer")).length,
    followUpsDue: jobs.filter((job) => (followUpIn(job, day) ?? 1) <= 0).length,
  };
}

/** Title and content for a copy of `cv` made for one job, with the posting loaded into Job match. */
export function tailoredCopy(cv, job) {
  const title = [job.role, job.company].filter(Boolean).join(" at ") || `${cv.title || "Resume"} (copy)`;
  const content = cv.content || {};
  return {
    title,
    content: {
      ...content,
      settings: { ...content.settings, customTitle: title },
      target: { ...content.target, jobDescription: job.description || content.target?.jobDescription || "" },
    },
  };
}

const CSV_COLUMNS = [
  ["Company", (job) => job.company],
  ["Role", (job) => job.role],
  ["Stage", (job) => stageLabel(job.status)],
  ["Rejection reason", (job) => (job.status === "rejected" ? job.rejectionReason : "")],
  ["Applied on", (job) => job.appliedOn],
  ["Follow up on", (job) => job.followUpOn],
  ["Location", (job) => job.location],
  ["Salary", (job) => job.salary],
  ["Job link", (job) => job.url],
  ["Contact", (job) => job.contact],
  ["Resume sent", (job) => job.resumeTitle],
  ["Notes", (job) => job.notes],
];

function csvCell(value) {
  let text = String(value ?? "");
  // Spreadsheets run cells that start with these as formulas.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function jobsToCsv(jobs) {
  const rows = [CSV_COLUMNS.map(([name]) => name), ...jobs.map((job) => CSV_COLUMNS.map(([, get]) => get(job)))];
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

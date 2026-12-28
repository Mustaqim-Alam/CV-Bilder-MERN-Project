// Resumes made without an account live in this browser (localStorage) until the user
// signs up; then they are copied to the account (see Pages/Build.jsx).
// localCvService has the same functions as cvService, so the dashboard and editor
// work the same way with or without an account.
import { copyOf, documentTitle, isContentEmpty, normalizeContent, uid } from "./resume";

const KEY = "cv_local_resumes";
// Earlier versions kept a single draft here.
const OLD_KEY = "cv_guest_draft";

const now = () => new Date().toISOString();
const makeCv = (content = {}, title) => ({
  _id: `local-${uid()}`,
  title: title || documentTitle(content),
  content,
  updatedAt: now(),
});

function write(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

function read() {
  let list;
  try {
    list = JSON.parse(localStorage.getItem(KEY));
  } catch {
    list = null;
  }
  if (!Array.isArray(list)) list = [];

  const old = localStorage.getItem(OLD_KEY);
  if (old !== null) {
    try {
      const content = JSON.parse(old);
      if (!isContentEmpty(normalizeContent(content))) list.unshift(makeCv(content));
    } catch {
      // unreadable old draft: nothing to keep
    }
    write(list);
    localStorage.removeItem(OLD_KEY);
  }
  return list;
}

export const localCvService = {
  async list() {
    return read();
  },
  async get(id) {
    return read().find((cv) => cv._id === id) ?? null;
  },
  async create({ title, content } = {}) {
    const cv = makeCv(content, title);
    write([cv, ...read()]);
    return cv;
  },
  async update(id, body) {
    let updated = null;
    const list = read().map((cv) => (cv._id === id ? (updated = { ...cv, ...body, updatedAt: now() }) : cv));
    if (!updated) throw new Error("This resume isn't in this browser any more.");
    write(list);
    return updated;
  },
  async remove(id) {
    write(read().filter((cv) => cv._id !== id));
  },
  async duplicate(id) {
    const original = await localCvService.get(id);
    if (!original) throw new Error("This resume isn't in this browser any more.");
    return localCvService.create(copyOf(original));
  },
};

export const localResumes = {
  all: read,
  /** Resumes the user actually wrote something in, not just opened. */
  withContent: () => read().filter((cv) => !isContentEmpty(normalizeContent(cv.content))),
  remove: (id) => write(read().filter((cv) => cv._id !== id)),
  clear: () => localStorage.removeItem(KEY),
};

/** Where to go after signing in: /build moves browser resumes into the account first. */
export function afterSignInPath() {
  return localResumes.withContent().length ? "/build" : "/dashboard";
}

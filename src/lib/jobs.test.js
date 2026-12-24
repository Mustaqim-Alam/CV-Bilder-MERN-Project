import { beforeEach, describe, expect, it } from "vitest";
import {
  daysBetween,
  followUpIn,
  jobStats,
  jobsToCsv,
  listJobs,
  moveJob,
  relinkResume,
  removeJob,
  restoreJob,
  saveJob,
  tailoredCopy,
  today,
} from "./jobs";

// Tests run in Node: give them a small in-memory localStorage.
const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
};

beforeEach(() => store.clear());

describe("saving jobs", () => {
  it("adds a job on the wishlist by default and trims what was typed", () => {
    const job = saveJob({ company: "  Acme ", role: "Frontend Developer", unknown: "ignored" });
    expect(job).toMatchObject({ company: "Acme", role: "Frontend Developer", status: "wishlist", appliedOn: "" });
    expect(job).not.toHaveProperty("unknown");
    expect(job.history.map((step) => step.status)).toEqual(["wishlist"]);
    expect(listJobs()).toEqual([job]);
  });

  it("records each stage change and fills in the applied date", () => {
    const job = saveJob({ company: "Acme", role: "Dev" });
    const applied = moveJob(job.id, "applied");
    expect(applied.appliedOn).toBe(today());
    expect(applied.history.map((step) => step.status)).toEqual(["wishlist", "applied"]);

    // Saving without changing the stage adds no history; a date the user chose is kept.
    const edited = saveJob({ ...applied, notes: "Spoke to Priya", appliedOn: "2026-01-05" });
    expect(edited.history).toHaveLength(2);
    expect(edited.appliedOn).toBe("2026-01-05");
    expect(moveJob(job.id, "not-a-stage")).toBeNull();
  });

  it("lists the most recently moved job first", async () => {
    const first = saveJob({ company: "A" });
    saveJob({ company: "B" });
    await new Promise((resolve) => setTimeout(resolve, 5));
    moveJob(first.id, "applied");
    expect(listJobs().map((job) => job.company)).toEqual(["A", "B"]);
  });

  it("deletes a job and puts it back on undo", () => {
    const job = saveJob({ company: "Acme" });
    expect(removeJob(job.id)).toEqual(job);
    expect(listJobs()).toEqual([]);
    restoreJob(job);
    expect(listJobs()).toEqual([job]);
  });

  it("moves resume links to the resume's new id", () => {
    saveJob({ company: "A", resumeId: "local-1", resumeTitle: "Frontend" });
    saveJob({ company: "B", resumeId: "local-2" });
    relinkResume("local-1", "abc");
    expect(listJobs().map((job) => job.resumeId).sort()).toEqual(["abc", "local-2"]);
  });

  it("survives unreadable storage", () => {
    store.set("cv_jobs", "{not json");
    expect(listJobs()).toEqual([]);
  });
});

describe("follow-ups and stats", () => {
  it("counts days between calendar dates", () => {
    expect(daysBetween("2026-12-24", "2026-12-24")).toBe(0);
    expect(daysBetween("2026-12-24", "2027-01-02")).toBe(9);
    expect(daysBetween("2026-12-24", "2026-12-20")).toBe(-4);
  });

  it("only reminds about follow-ups while the application is open", () => {
    const day = "2026-12-24";
    expect(followUpIn({ status: "applied", followUpOn: "2026-12-26" }, day)).toBe(2);
    expect(followUpIn({ status: "interview", followUpOn: "2026-12-20" }, day)).toBe(-4);
    expect(followUpIn({ status: "rejected", followUpOn: "2026-12-20" }, day)).toBeNull();
    expect(followUpIn({ status: "wishlist", followUpOn: "2026-12-20" }, day)).toBeNull();
    expect(followUpIn({ status: "applied", followUpOn: "" }, day)).toBeNull();
  });

  it("counts applications, interviews reached, offers and follow-ups due", () => {
    const step = (...statuses) => statuses.map((status) => ({ status }));
    const jobs = [
      { status: "wishlist", history: step("wishlist") },
      { status: "applied", history: step("applied"), followUpOn: "2026-12-24" },
      { status: "applied", history: step("applied"), followUpOn: "2026-12-30" },
      // Rejected after an interview still counts as an interview.
      { status: "rejected", history: step("applied", "interview", "rejected"), followUpOn: "2026-12-01" },
      { status: "offer", history: step("applied", "interview", "offer") },
    ];
    expect(jobStats(jobs, "2026-12-24")).toEqual({
      wishlist: 1,
      applications: 4,
      interviews: 2,
      offers: 1,
      followUpsDue: 1,
    });
    expect(jobStats([]).applications).toBe(0);
  });
});

describe("tailoredCopy", () => {
  const cv = { title: "Ada", content: { basic: { name: "Ada" }, settings: { template: "modern" }, target: { jobDescription: "old" } } };

  it("names the copy after the job and loads the posting into Job match", () => {
    const copy = tailoredCopy(cv, { role: "Frontend Developer", company: "Acme", description: "React and TypeScript" });
    expect(copy.title).toBe("Frontend Developer at Acme");
    expect(copy.content.settings).toEqual({ template: "modern", customTitle: "Frontend Developer at Acme" });
    expect(copy.content.target.jobDescription).toBe("React and TypeScript");
    expect(copy.content.basic).toEqual({ name: "Ada" });
  });

  it("keeps the resume's own job description when the job has none", () => {
    const copy = tailoredCopy(cv, { company: "Acme" });
    expect(copy.title).toBe("Acme");
    expect(copy.content.target.jobDescription).toBe("old");
  });
});

describe("jobsToCsv", () => {
  it("quotes commas, quotes and line breaks, and defuses formulas", () => {
    const csv = jobsToCsv([
      { company: "Acme, Inc.", role: 'The "best" role', status: "applied", notes: "line 1\nline 2", salary: "=1+1" },
    ]);
    const [header, row] = csv.split("\r\n");
    expect(header).toBe("Company,Role,Stage,Rejection reason,Applied on,Follow up on,Location,Salary,Job link,Contact,Resume sent,Notes");
    expect(row).toBe('"Acme, Inc.","The ""best"" role",Applied,,,,,\'=1+1,,,,"line 1\nline 2"');
  });

  it("exports the rejection reason only while the job is rejected", () => {
    const job = saveJob({ company: "Acme", status: "rejected", rejectionReason: " Position filled " });
    expect(job.rejectionReason).toBe("Position filled");
    expect(jobsToCsv([job]).split("\r\n")[1]).toBe("Acme,,Rejected,Position filled,,,,,,,,");
    // Moved back to Interview: the reason is kept in case it comes back, but isn't exported.
    expect(jobsToCsv([moveJob(job.id, "interview")]).split("\r\n")[1]).toBe("Acme,,Interview,,,,,,,,,");
  });
});

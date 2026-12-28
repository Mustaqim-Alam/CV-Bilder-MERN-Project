import { Router } from "express";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { findOwned } from "../lib/owned.js";
import { Job } from "../models/Job.js";

// The job tracker. The browser works out stages and history; the API checks and stores the result.
const router = Router();
router.use(requireAuth);

const MAX_JOBS = 2000;
const FIELDS = [
  "company", "role", "status", "url", "location", "salary", "appliedOn", "followUpOn",
  "contact", "description", "notes", "rejectionReason", "resumeId", "resumeTitle", "history",
];

/** Only the fields a job has, so a request can't set its owner or its id. */
const fieldsOf = (body) => Object.fromEntries(FIELDS.filter((key) => body?.[key] !== undefined).map((key) => [key, body[key]]));
const findJob = (req) => findOwned(Job, req, "That job doesn't exist, or it isn't yours.");

router.get("/", async (req, res) => {
  const jobs = await Job.find({ user: req.userId }).sort({ updatedAt: -1 });
  res.json({ jobs });
});

router.post("/", async (req, res) => {
  if ((await Job.countDocuments({ user: req.userId })) >= MAX_JOBS) {
    throw new HttpError(403, `You can track up to ${MAX_JOBS} jobs. Delete some to add more.`);
  }
  const job = await Job.create({ ...fieldsOf(req.body), user: req.userId });
  res.status(201).json({ job });
});

router.put("/:id", async (req, res) => {
  const job = await findJob(req);
  job.set(fieldsOf(req.body));
  await job.save();
  res.json({ job });
});

router.delete("/:id", async (req, res) => {
  await (await findJob(req)).deleteOne();
  res.status(204).end();
});

export default router;

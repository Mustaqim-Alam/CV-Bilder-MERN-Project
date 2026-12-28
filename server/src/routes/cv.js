import { Router } from "express";
import { requireAuth } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { findOwned, isPlainObject } from "../lib/owned.js";
import { Cv } from "../models/Cv.js";

const router = Router();
router.use(requireAuth);

const MAX_RESUMES = 100;
const findResume = (req) => findOwned(Cv, req, "That resume doesn't exist, or it isn't yours.");

function checkContent(content) {
  if (content !== undefined && !isPlainObject(content)) throw new HttpError(400, "The resume content isn't valid.");
}

router.get("/", async (req, res) => {
  const cvs = await Cv.find({ user: req.userId }).sort({ updatedAt: -1 });
  res.json({ cvs });
});

router.post("/", async (req, res) => {
  const { title, content, template } = req.body ?? {};
  checkContent(content);
  if ((await Cv.countDocuments({ user: req.userId })) >= MAX_RESUMES) {
    throw new HttpError(403, `You can keep up to ${MAX_RESUMES} resumes. Delete one to make room.`);
  }

  const cv = await Cv.create({ user: req.userId, title, content, template });
  res.status(201).json({ cv });
});

router.get("/:id", async (req, res) => {
  res.json({ cv: await findResume(req) });
});

router.put("/:id", async (req, res) => {
  const { title, content, status } = req.body ?? {};
  checkContent(content);

  const cv = await findResume(req);
  if (title !== undefined) cv.title = title;
  if (status !== undefined) cv.status = status;
  if (content !== undefined) {
    cv.content = content;
    cv.markModified("content");
  }
  await cv.save();
  res.json({ cv });
});

router.delete("/:id", async (req, res) => {
  await (await findResume(req)).deleteOne();
  res.status(204).end();
});

export default router;

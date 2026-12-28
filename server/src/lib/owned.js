import mongoose from "mongoose";
import { HttpError } from "./errors.js";

/** The signed-in user's document with the id in the URL. Someone else's answers 404, like a missing one. */
export async function findOwned(Model, req, message) {
  const doc = mongoose.isValidObjectId(req.params.id)
    ? await Model.findOne({ _id: req.params.id, user: req.userId })
    : null;
  if (!doc) throw new HttpError(404, message);
  return doc;
}

export const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

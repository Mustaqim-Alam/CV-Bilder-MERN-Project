import mongoose from "mongoose";

/** An error whose message is safe to show to the user, with the HTTP status to send. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Mongoose's own messages repeat the value that failed, which can be a whole job description.
Object.assign(mongoose.Error.messages.String, {
  maxlength: "{PATH} is too long (at most {MAXLENGTH} characters).",
  enum: "{PATH} isn't one of the allowed values.",
  match: "{PATH} isn't in the right format.",
});
mongoose.Error.messages.general.required = "{PATH} is required.";

export function notFound(req, res) {
  res.status(404).json({ message: "Not found." });
}

// Turns every error into `{ message }`, the shape the frontend shows in its toasts.
export function errorHandler(error, req, res, _next) {
  if (error instanceof HttpError) return res.status(error.status).json({ message: error.message });

  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "That's too much to save at once." });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request isn't valid JSON." });
  }
  if (error instanceof mongoose.Error.ValidationError) {
    const first = Object.values(error.errors)[0];
    const message = first instanceof mongoose.Error.ValidatorError ? first.message : `${first?.path ?? "A field"} isn't valid.`;
    return res.status(400).json({ message });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern ?? {})[0];
    return res.status(409).json({ message: field ? `That ${field} is already taken.` : "That already exists." });
  }

  console.error(error);
  res.status(500).json({ message: "Something went wrong on our side. Please try again." });
}

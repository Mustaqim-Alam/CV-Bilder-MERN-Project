import mongoose from "mongoose";

export const STAGES = ["wishlist", "applied", "interview", "offer", "rejected"];

const text = (max, extra) => ({ type: String, trim: true, maxlength: max, default: "", ...extra });
// Dates stay as the "YYYY-MM-DD" text the frontend uses, so no time zone can shift them by a day.
const day = text(10, { match: [/^(\d{4}-\d{2}-\d{2})?$/, "Dates must look like 2026-01-31."] });

const jobSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    company: text(200, { required: [true, "Add the company name."] }),
    role: text(200),
    status: { type: String, enum: STAGES, default: "wishlist" },
    url: text(2000),
    location: text(200),
    salary: text(100),
    appliedOn: day,
    followUpOn: day,
    contact: text(500),
    description: text(50000),
    notes: text(10000),
    rejectionReason: text(500),
    resumeId: text(100),
    resumeTitle: text(200),
    history: {
      type: [{ _id: false, status: { type: String, enum: STAGES, required: true }, at: { type: Date, required: true } }],
      validate: [(list) => list.length <= 200, "That job has too much history."],
    },
  },
  {
    timestamps: true,
    // The tracker in the browser calls the id `id`, so the API does too.
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, job) => {
        delete job._id;
        delete job.user;
        return job;
      },
    },
  },
);

jobSchema.index({ user: 1, updatedAt: -1 });

export const Job = mongoose.model("Job", jobSchema);

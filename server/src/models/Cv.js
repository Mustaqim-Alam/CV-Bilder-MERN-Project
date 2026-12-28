import mongoose from "mongoose";

const cvSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, trim: true, maxlength: [200, "Keep the title under 200 characters."], default: "Untitled Resume" },
    // The frontend owns this shape (sections, settings, and so on). The API stores it as it comes.
    content: { type: mongoose.Schema.Types.Mixed, default: {} },
    template: { type: String, trim: true, maxlength: 50, default: "default" },
    status: { type: String, trim: true, maxlength: 20, default: "draft" },
  },
  // minimize: false keeps empty objects in `content` instead of dropping them.
  { timestamps: true, minimize: false, toJSON: { versionKey: false } },
);

cvSchema.index({ user: 1, updatedAt: -1 });

export const Cv = mongoose.model("Cv", cvSchema);

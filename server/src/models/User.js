import mongoose from "mongoose";

// "Alex" and "alex" are the same username.
const ANY_CASE = { locale: "en", strength: 2 };

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    // Missing for accounts made with Google. Never sent to the browser.
    passwordHash: { type: String, select: false },
    googleId: { type: String },
    name: { type: String, trim: true, maxlength: 100 },
    contact: { type: String, trim: true, maxlength: 30 },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (doc, user) => {
        delete user.passwordHash;
        delete user.googleId;
        return user;
      },
    },
  },
);

userSchema.index({ username: 1 }, { unique: true, collation: ANY_CASE });
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ googleId: 1 }, { unique: true, sparse: true });

userSchema.statics.findByUsername = function (username) {
  return this.findOne({ username }).collation(ANY_CASE);
};

export const User = mongoose.model("User", userSchema);

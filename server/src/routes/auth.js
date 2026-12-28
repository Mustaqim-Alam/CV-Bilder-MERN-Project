import bcrypt from "bcryptjs";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAuth, session } from "../lib/auth.js";
import { HttpError } from "../lib/errors.js";
import { User } from "../models/User.js";
import google from "./google.js";

const router = Router();

// bcrypt's cost: OWASP's minimum, since free hosting has slow CPUs (about 0.2 s per hash on a laptop).
const ROUNDS = 10;
// Checked when no account matches, so a wrong username takes as long to answer as a wrong password.
const NO_ACCOUNT_HASH = bcrypt.hashSync("no account has this password", ROUNDS);

const USERNAME = /^[a-zA-Z0-9._-]{3,30}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+\s()-]{0,30}$/;

const text = (value) => (typeof value === "string" ? value.trim() : "");
const secret = (value) => (typeof value === "string" ? value : "");

// Slows down password guessing: 20 failed tries per 15 minutes from one address.
const attempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many tries. Please wait a few minutes and try again." },
});

router.post("/register", attempts, async (req, res) => {
  const username = text(req.body?.username);
  const email = text(req.body?.email).toLowerCase();
  const password = secret(req.body?.password);
  const contact = text(req.body?.contact);

  if (!USERNAME.test(username)) {
    throw new HttpError(400, "Usernames are 3 to 30 letters, numbers, dots, dashes or underscores.");
  }
  if (!EMAIL.test(email)) throw new HttpError(400, "Enter a valid email address.");
  if (password.length < 8) throw new HttpError(400, "Use at least 8 characters for your password.");
  // bcrypt only reads the first 72 bytes; refuse more rather than ignore the rest silently.
  if (Buffer.byteLength(password) > 72) throw new HttpError(400, "Use at most 72 characters for your password.");
  if (!PHONE.test(contact)) throw new HttpError(400, "Enter a valid phone number.");

  const user = await User.create({
    username,
    email,
    contact: contact || undefined,
    passwordHash: await bcrypt.hash(password, ROUNDS),
  });
  res.status(201).json(session(user));
});

router.post("/login", attempts, async (req, res) => {
  const identifier = text(req.body?.identifier);
  const password = secret(req.body?.password);
  if (!identifier || !password) throw new HttpError(400, "Enter your username or email, and your password.");

  const query = identifier.includes("@")
    ? User.findOne({ email: identifier.toLowerCase() })
    : User.findByUsername(identifier);
  const user = await query.select("+passwordHash");

  const matches = await bcrypt.compare(password, user?.passwordHash || NO_ACCOUNT_HASH);
  if (!user?.passwordHash || !matches) throw new HttpError(401, "That username, email or password isn't right.");
  res.json(session(user));
});

// The signed-in user. The frontend calls it to check a saved session.
router.get("/dashboard", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, "That account no longer exists.");
  res.json({ user });
});

router.use("/google", google);

export default router;

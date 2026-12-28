import crypto from "node:crypto";
import { Router } from "express";
import { config } from "../config.js";
import { signToken } from "../lib/auth.js";
import { User } from "../models/User.js";

// "Continue with Google": the browser goes to Google and comes back to /callback with a code,
// which is swapped for the person's profile. The app then gets a token like after a normal login.
const router = Router();

const STATE_COOKIE = "google_state";
const COOKIE_OPTIONS = { httpOnly: true, sameSite: "lax", secure: config.isProduction, path: "/auth/google" };
const redirectUri = `${config.apiUrl}/auth/google/callback`;

/** Back to the frontend, which reads ?token= (or shows "sign-in failed" without one). */
function backToApp(res, token) {
  const url = new URL("/auth/google/callback", config.clientUrls[0]);
  if (token) url.searchParams.set("token", token);
  res.redirect(url.href);
}

router.get("/", (req, res) => {
  if (!config.google) return backToApp(res);

  // A random value that must come back unchanged, so nobody can finish a sign-in they didn't start here.
  const state = crypto.randomBytes(16).toString("hex");
  res.cookie(STATE_COOKIE, state, { ...COOKIE_OPTIONS, maxAge: 10 * 60 * 1000 });

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: config.google.clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  res.redirect(url.href);
});

router.get("/callback", async (req, res) => {
  const expected = readCookie(req, STATE_COOKIE);
  res.clearCookie(STATE_COOKIE, COOKIE_OPTIONS);

  const { code, state } = req.query;
  if (!config.google || typeof code !== "string" || !expected || state !== expected) return backToApp(res);

  try {
    const user = await findOrCreateUser(await fetchProfile(code));
    backToApp(res, signToken(user));
  } catch (error) {
    console.error("Google sign-in failed:", error.message);
    backToApp(res);
  }
});

async function fetchProfile(code) {
  const tokens = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: config.google.clientId,
      client_secret: config.google.clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  if (!tokens.ok) throw new Error(`Google's token endpoint answered ${tokens.status}`);
  const { access_token } = await tokens.json();

  const profile = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${access_token}` },
  });
  if (!profile.ok) throw new Error(`Google's profile endpoint answered ${profile.status}`);
  return profile.json();
}

async function findOrCreateUser({ sub, email, email_verified: verified, name }) {
  const linked = await User.findOne({ googleId: sub });
  if (linked) return linked;
  if (!email || !verified) throw new Error("Google didn't share a verified email address");

  // Someone who signed up with a password and the same email: add Google to that account.
  const address = email.toLowerCase();
  const existing = await User.findOne({ email: address });
  if (existing) {
    existing.googleId = sub;
    existing.name ||= name;
    return existing.save();
  }

  return User.create({ googleId: sub, email: address, name, username: await freeUsername(address.split("@")[0]) });
}

/** "jane.doe" if it's free, otherwise "jane.doe" plus four digits. */
async function freeUsername(base) {
  const clean = base.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 25).padEnd(3, "0");
  let candidate = clean;
  while (await User.findByUsername(candidate)) candidate = `${clean}${crypto.randomInt(1000, 10000)}`;
  return candidate;
}

function readCookie(req, name) {
  for (const pair of req.get("cookie")?.split(";") ?? []) {
    const [key, ...value] = pair.trim().split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return null;
}

export default router;

import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { HttpError } from "./errors.js";

export function signToken(user) {
  return jwt.sign({}, config.jwtSecret, { subject: String(user._id), expiresIn: config.jwtExpiresIn });
}

/** What sign-up, login and Google sign-in all answer with. */
export const session = (user) => ({ token: signToken(user), user });

/** Lets a request through only with a valid token, and puts the user's id on `req.userId`. */
export function requireAuth(req, res, next) {
  const [scheme, token] = req.get("authorization")?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Please sign in.");

  try {
    req.userId = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] }).sub;
  } catch {
    throw new HttpError(401, "Your session has ended. Please sign in again.");
  }
  next();
}

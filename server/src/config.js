// Reads the settings from the environment once, so no other file touches process.env.
const env = process.env;

function required(name) {
  const value = env[name]?.trim();
  if (!value) throw new Error(`${name} is not set. Copy .env.example to .env and fill it in.`);
  return value;
}

const trimSlash = (url) => url.trim().replace(/\/+$/, "");

const isProduction = env.NODE_ENV === "production";
const port = Number(env.PORT) || 5000;

const jwtSecret = required("JWT_SECRET");
if (isProduction && jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters in production.");
}

export const config = {
  isProduction,
  port,
  mongoUri: required("MONGODB_URI"),
  jwtSecret,
  jwtExpiresIn: env.JWT_EXPIRES_IN?.trim() || "7d",
  // The frontend's address. The first one is where Google sign-in returns to; all of them may call the API.
  clientUrls: required("CLIENT_URL").split(",").map(trimSlash).filter(Boolean),
  // This API's public address. Google needs it to send people back after they sign in.
  apiUrl: trimSlash(env.API_URL || `http://localhost:${port}`),
  // Google sign-in is optional and turns on when both values are set.
  google:
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { clientId: env.GOOGLE_CLIENT_ID.trim(), clientSecret: env.GOOGLE_CLIENT_SECRET.trim() }
      : null,
};

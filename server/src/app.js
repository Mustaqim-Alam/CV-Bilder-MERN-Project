import cors from "cors";
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import { config } from "./config.js";
import { errorHandler, notFound } from "./lib/errors.js";
import auth from "./routes/auth.js";
import cv from "./routes/cv.js";
import jobs from "./routes/jobs.js";

export function createApp() {
  const app = express();

  // Hosts like Render put one proxy in front; trust it so rate limits see each visitor's own address.
  if (config.isProduction) app.set("trust proxy", 1);

  app.use(helmet());
  app.use(cors({ origin: config.clientUrls, credentials: true }));
  // Imported resumes can be large; Express's default limit is 100 kB.
  app.use(express.json({ limit: "2mb" }));
  // Answers hold people's own data: never keep them in a browser or proxy cache.
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  app.get("/health", (req, res) => {
    const up = mongoose.connection.readyState === 1;
    res.status(up ? 200 : 503).json({ ok: up });
  });
  app.use("/auth", auth);
  app.use("/cv", cv);
  app.use("/jobs", jobs);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

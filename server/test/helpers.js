import "./env.js";
import { once } from "node:events";
import { after, before } from "node:test";
import mongoose from "mongoose";
import { createApp } from "../src/app.js";
import { connectDb } from "../src/db.js";

export const CLIENT = process.env.CLIENT_URL;

/** Runs the API on a free port with an empty database while the calling test file runs. */
export function startApi() {
  let server;
  let started;
  // Other `before` hooks in the file may run while this one is still starting, so requests wait for it.
  const ready = new Promise((resolve) => (started = resolve));

  before(async () => {
    await connectDb(process.env.MONGODB_URI);
    await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
    server = createApp().listen(0);
    await once(server, "listening");
    started(`http://127.0.0.1:${server.address().port}`);
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  /** One request. `body` is sent as JSON, or as-is when it's already a string. */
  async function call(method, path, { body, token, headers = {} } = {}) {
    const response = await fetch((await ready) + path, {
      method,
      redirect: "manual",
      headers: {
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: typeof body === "string" ? body : body && JSON.stringify(body),
    });
    const isJson = response.headers.get("content-type")?.includes("application/json");
    return { status: response.status, headers: response.headers, body: isJson ? await response.json() : null };
  }

  /** Makes an account and returns its token. */
  async function signUp(username) {
    const { status, body } = await call("POST", "/auth/register", {
      body: { username, email: `${username}@example.com`, password: "password123" },
    });
    if (status !== 201) throw new Error(`Sign-up failed: ${body?.message}`);
    return body.token;
  }

  return { call, signUp };
}

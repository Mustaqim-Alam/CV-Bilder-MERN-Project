import assert from "node:assert/strict";
import { test } from "node:test";
import { CLIENT, startApi } from "./helpers.js";

const api = startApi();

test("health says the database is up", async () => {
  const { status, body } = await api.call("GET", "/health");
  assert.equal(status, 200);
  assert.deepEqual(body, { ok: true });
});

test("answers are never cached", async () => {
  const { headers } = await api.call("GET", "/health");
  assert.equal(headers.get("cache-control"), "no-store");
});

test("unknown paths answer 404 with a message", async () => {
  const { status, body } = await api.call("GET", "/nothing-here");
  assert.equal(status, 404);
  assert.equal(body.message, "Not found.");
});

test("broken JSON and oversized bodies get a clear message", async () => {
  const broken = await api.call("POST", "/auth/login", { body: "{not json" });
  assert.equal(broken.status, 400);
  assert.equal(broken.body.message, "The request isn't valid JSON.");

  const huge = await api.call("POST", "/auth/login", { body: { identifier: "x".repeat(2.1 * 1024 * 1024) } });
  assert.equal(huge.status, 413);
});

test("browsers may call the API only from the frontend's address", async () => {
  const preflight = (origin) =>
    api.call("OPTIONS", "/cv", { headers: { Origin: origin, "Access-Control-Request-Method": "PUT" } });

  const allowed = await preflight(CLIENT);
  assert.equal(allowed.headers.get("access-control-allow-origin"), CLIENT);
  assert.equal(allowed.headers.get("access-control-allow-credentials"), "true");

  const other = await preflight("https://someone-else.example");
  assert.equal(other.headers.get("access-control-allow-origin"), null);
});

test("Google sign-in that isn't set up sends people back to the app without a token", async () => {
  const start = await api.call("GET", "/auth/google");
  assert.equal(start.status, 302);
  assert.equal(start.headers.get("location"), `${CLIENT}/auth/google/callback`);

  const forged = await api.call("GET", "/auth/google/callback?code=abc&state=guess");
  assert.equal(forged.headers.get("location"), `${CLIENT}/auth/google/callback`);
});

import assert from "node:assert/strict";
import { before, test } from "node:test";
import { startApi } from "./helpers.js";

const api = startApi();
let alex;
let sam;

before(async () => {
  alex = await api.signUp("alex");
  sam = await api.signUp("sam");
});

const content = {
  personal: { fullName: "Alex Doe", title: "Frontend developer" },
  experience: [{ id: "e1", company: "Acme", bullets: "Cut load time by 45%" }],
  settings: { template: "modern", accent: "#4338ca" },
  extra: {},
};

test("a resume can be made, read, listed, changed and deleted", async () => {
  const created = await api.call("POST", "/cv", { token: alex, body: { title: "Frontend roles", content, template: "default" } });
  assert.equal(created.status, 201);
  const { _id: id } = created.body.cv;
  // Saved exactly as sent, empty objects included.
  assert.deepEqual(created.body.cv.content, content);

  const blank = await api.call("POST", "/cv", { token: alex, body: {} });
  assert.equal(blank.body.cv.title, "Untitled Resume");
  assert.deepEqual(blank.body.cv.content, {});

  const changed = { ...content, personal: { fullName: "Alex Doe", title: "Senior frontend developer" } };
  const updated = await api.call("PUT", `/cv/${id}`, { token: alex, body: { content: changed, title: "Senior roles", status: "draft" } });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.cv.title, "Senior roles");

  const read = await api.call("GET", `/cv/${id}`, { token: alex });
  assert.deepEqual(read.body.cv.content, changed);

  // The one changed last comes first.
  const list = await api.call("GET", "/cv", { token: alex });
  assert.deepEqual(list.body.cvs.map((cv) => cv.title), ["Senior roles", "Untitled Resume"]);

  assert.equal((await api.call("DELETE", `/cv/${id}`, { token: alex })).status, 204);
  assert.equal((await api.call("GET", `/cv/${id}`, { token: alex })).status, 404);
});

test("other people's resumes stay out of reach", async () => {
  const { body } = await api.call("POST", "/cv", { token: alex, body: { title: "Private", content } });
  const path = `/cv/${body.cv._id}`;

  assert.equal((await api.call("GET", path, { token: sam })).status, 404);
  assert.equal((await api.call("PUT", path, { token: sam, body: { title: "Mine now" } })).status, 404);
  assert.equal((await api.call("DELETE", path, { token: sam })).status, 404);
  assert.deepEqual((await api.call("GET", "/cv", { token: sam })).body.cvs, []);

  assert.equal((await api.call("GET", path, { token: alex })).body.cv.title, "Private");
});

test("odd ids and content that isn't an object are refused", async () => {
  assert.equal((await api.call("GET", "/cv/not-an-id", { token: alex })).status, 404);

  for (const bad of ["text", [1, 2], null]) {
    const { status, body } = await api.call("POST", "/cv", { token: alex, body: { content: bad } });
    assert.equal(status, 400, JSON.stringify(bad));
    assert.equal(body.message, "The resume content isn't valid.");
  }

  const long = await api.call("POST", "/cv", { token: alex, body: { title: "x".repeat(201) } });
  assert.equal(long.status, 400);
  assert.equal(long.body.message, "Keep the title under 200 characters.");
});

test("resumes need a signed-in user", async () => {
  assert.equal((await api.call("GET", "/cv")).status, 401);
  assert.equal((await api.call("POST", "/cv", { body: { content } })).status, 401);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import { startApi } from "./helpers.js";

const api = startApi();
const alex = { username: "Alex", email: "Alex@Example.com", password: "correct horse", contact: "+91 98765 43210" };
const login = (identifier, password) => api.call("POST", "/auth/login", { body: { identifier, password } });

test("signing up returns a token and the user, never the password", async () => {
  const { status, body } = await api.call("POST", "/auth/register", { body: alex });

  assert.equal(status, 201);
  assert.equal(typeof body.token, "string");
  assert.equal(body.user.username, "Alex");
  assert.equal(body.user.email, "alex@example.com");
  assert.equal(body.user.contact, "+91 98765 43210");
  assert.equal(body.user.passwordHash, undefined);
});

test("sign-up checks each field", async () => {
  const cases = [
    [{ username: "al" }, /Usernames are 3 to 30/],
    [{ username: "two words" }, /Usernames are 3 to 30/],
    [{ email: "not-an-email" }, /valid email/],
    [{ password: "short" }, /at least 8/],
    [{ password: "x".repeat(73) }, /at most 72/],
    [{ contact: "call me" }, /phone number/],
  ];
  for (const [change, message] of cases) {
    const { status, body } = await api.call("POST", "/auth/register", {
      body: { ...alex, username: "fresh", email: "fresh@example.com", ...change },
    });
    assert.equal(status, 400, JSON.stringify(change));
    assert.match(body.message, message);
  }
});

test("a username or email can't be used twice, whatever the case", async () => {
  const sameName = await api.call("POST", "/auth/register", { body: { ...alex, email: "other@example.com", username: "ALEX" } });
  assert.equal(sameName.status, 409);
  assert.equal(sameName.body.message, "That username is already taken.");

  const sameEmail = await api.call("POST", "/auth/register", { body: { ...alex, username: "other", email: "ALEX@example.com" } });
  assert.equal(sameEmail.status, 409);
  assert.equal(sameEmail.body.message, "That email is already taken.");
});

test("logging in works with the username or the email, in any case", async () => {
  for (const identifier of ["alex", " ALEX@example.com "]) {
    const { status, body } = await login(identifier, alex.password);
    assert.equal(status, 200, identifier);
    assert.equal(body.user.username, "Alex");
    assert.equal(typeof body.token, "string");
  }
});

test("a wrong password and an unknown account get the same answer", async () => {
  const wrong = await login("alex", "wrong password");
  const unknown = await login("nobody", alex.password);

  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(wrong.body.message, unknown.body.message);
});

test("login only accepts text, so a query object can't match an account", async () => {
  const { status } = await login({ $ne: null }, { $ne: null });
  assert.equal(status, 400);
});

test("the dashboard answers with the user only for a valid token", async () => {
  const { body } = await login("alex", alex.password);
  const expired = jwt.sign({ exp: Math.floor(Date.now() / 1000) - 60 }, process.env.JWT_SECRET, { subject: body.user._id });
  const forged = jwt.sign({}, "someone else's secret", { subject: body.user._id });

  for (const token of [undefined, `${body.token}x`, expired, forged]) {
    assert.equal((await api.call("GET", "/auth/dashboard", { token })).status, 401);
  }

  const me = await api.call("GET", "/auth/dashboard", { token: body.token });
  assert.equal(me.status, 200);
  assert.equal(me.body.user.username, "Alex");
});

test("too many failed tries are slowed down", async () => {
  let response;
  for (let i = 0; i < 25 && response?.status !== 429; i++) response = await login("alex", "wrong password");

  assert.equal(response.status, 429);
  assert.match(response.body.message, /Too many tries/);
});

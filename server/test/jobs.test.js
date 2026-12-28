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

const appliedAt = "2026-12-20T09:30:00.000Z";
const job = {
  company: "  Acme Corp ",
  role: "Frontend developer",
  status: "applied",
  url: "https://acme.example/jobs/1",
  appliedOn: "2026-12-20",
  followUpOn: "2026-12-27",
  notes: "Referred by Priya",
  resumeId: "cv-123",
  resumeTitle: "Frontend roles",
  history: [{ status: "applied", at: appliedAt }],
};

test("a job is saved with its fields and stage history", async () => {
  const { status, body } = await api.call("POST", "/jobs", { token: alex, body: { ...job, user: "someone-else", _id: "nope" } });

  assert.equal(status, 201);
  assert.equal(typeof body.job.id, "string");
  assert.equal(body.job._id, undefined);
  assert.equal(body.job.user, undefined);
  assert.equal(body.job.company, "Acme Corp");
  assert.equal(body.job.followUpOn, "2026-12-27");
  assert.equal(body.job.rejectionReason, "");
  assert.deepEqual(body.job.history, [{ status: "applied", at: appliedAt }]);
});

test("an update changes only the fields it sends", async () => {
  const { body } = await api.call("POST", "/jobs", { token: alex, body: job });
  const history = [...job.history, { status: "rejected", at: "2026-12-23T10:00:00.000Z" }];

  const moved = await api.call("PUT", `/jobs/${body.job.id}`, {
    token: alex,
    body: { status: "rejected", rejectionReason: "Position filled", history },
  });

  assert.equal(moved.status, 200);
  assert.equal(moved.body.job.status, "rejected");
  assert.equal(moved.body.job.rejectionReason, "Position filled");
  assert.equal(moved.body.job.role, "Frontend developer");
  assert.equal(moved.body.job.history.length, 2);
});

test("the company is required, and stages and dates are checked", async () => {
  const cases = [
    [{ company: "" }, "Add the company name."],
    [{ status: "hired" }, "status isn't one of the allowed values."],
    [{ appliedOn: "20/12/2026" }, "Dates must look like 2026-01-31."],
    [{ history: [{ status: "hired", at: appliedAt }] }, "status isn't one of the allowed values."],
  ];
  for (const [change, message] of cases) {
    const { status, body } = await api.call("POST", "/jobs", { token: alex, body: { ...job, ...change } });
    assert.equal(status, 400, JSON.stringify(change));
    assert.equal(body.message, message);
  }
});

test("jobs are listed newest change first, and can be deleted", async () => {
  const fresh = await api.signUp("lee");
  const first = (await api.call("POST", "/jobs", { token: fresh, body: { company: "First" } })).body.job;
  await api.call("POST", "/jobs", { token: fresh, body: { company: "Second" } });
  await api.call("PUT", `/jobs/${first.id}`, { token: fresh, body: { notes: "Called back" } });

  const list = await api.call("GET", "/jobs", { token: fresh });
  assert.deepEqual(list.body.jobs.map((item) => item.company), ["First", "Second"]);

  assert.equal((await api.call("DELETE", `/jobs/${first.id}`, { token: fresh })).status, 204);
  const after = await api.call("GET", "/jobs", { token: fresh });
  assert.deepEqual(after.body.jobs.map((item) => item.company), ["Second"]);
});

test("other people's jobs stay out of reach", async () => {
  const { body } = await api.call("POST", "/jobs", { token: alex, body: job });
  const path = `/jobs/${body.job.id}`;

  assert.equal((await api.call("PUT", path, { token: sam, body: { notes: "mine" } })).status, 404);
  assert.equal((await api.call("DELETE", path, { token: sam })).status, 404);
  assert.deepEqual((await api.call("GET", "/jobs", { token: sam })).body.jobs, []);
  assert.equal((await api.call("GET", "/jobs")).status, 401);
});

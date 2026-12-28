import { beforeEach, describe, expect, it } from "vitest";
import { afterSignInPath, localCvService, localResumes } from "./localResumes";

// Tests run in Node: give them a small in-memory localStorage.
const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
};

const withName = (name) => ({ basic: { name }, settings: { template: "classic" } });

beforeEach(() => store.clear());

describe("localCvService", () => {
  it("creates, lists, updates and removes resumes", async () => {
    const first = await localCvService.create({ content: withName("Ada Lovelace") });
    const second = await localCvService.create({ title: "Frontend roles", content: withName("Ada") });

    expect(first._id).toMatch(/^local-/);
    expect(first.title).toBe("Ada Lovelace");
    expect((await localCvService.list()).map((cv) => cv._id)).toEqual([second._id, first._id]);

    const updated = await localCvService.update(first._id, { title: "Data roles", content: withName("Ada L.") });
    expect(updated.title).toBe("Data roles");
    expect((await localCvService.get(first._id)).content.basic.name).toBe("Ada L.");

    await localCvService.remove(second._id);
    expect(await localCvService.get(second._id)).toBeNull();
    expect(await localCvService.list()).toHaveLength(1);
  });

  it("refuses to update a resume that was deleted (e.g. in another tab)", async () => {
    await expect(localCvService.update("local-gone", { title: "x" })).rejects.toThrow();
  });

  it("duplicates a resume under a new name", async () => {
    const original = await localCvService.create({ content: withName("Ada Lovelace") });
    const copy = await localCvService.duplicate(original._id);

    expect(copy._id).not.toBe(original._id);
    expect(copy.title).toBe("Ada Lovelace (copy)");
    expect(copy.content.settings.customTitle).toBe("Ada Lovelace (copy)");
    expect(copy.content.basic.name).toBe("Ada Lovelace");
    expect(await localCvService.list()).toHaveLength(2);
  });
});

describe("the single draft saved by earlier versions", () => {
  it("becomes the first resume in the list", async () => {
    store.set("cv_guest_draft", JSON.stringify(withName("Grace Hopper")));
    const list = await localCvService.list();

    expect(list).toHaveLength(1);
    expect(list[0].title).toBe("Grace Hopper");
    expect(store.has("cv_guest_draft")).toBe(false);
  });

  it("is dropped when empty", async () => {
    store.set("cv_guest_draft", JSON.stringify({ basic: {} }));
    expect(await localCvService.list()).toEqual([]);
    expect(store.has("cv_guest_draft")).toBe(false);
  });
});

describe("afterSignInPath", () => {
  it("goes to /build only when there is a resume to move to the account", async () => {
    expect(afterSignInPath()).toBe("/dashboard");

    const empty = await localCvService.create({ content: { basic: {} } });
    expect(afterSignInPath()).toBe("/dashboard");

    await localCvService.update(empty._id, { content: withName("Ada") });
    expect(afterSignInPath()).toBe("/build");

    localResumes.clear();
    expect(afterSignInPath()).toBe("/dashboard");
  });
});

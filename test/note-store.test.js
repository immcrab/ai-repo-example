/**
 * note-store.test.js — behaviour tests for the core store. 🧪
 *
 * Run with: npm test  (which is just `node --test`, no test framework needed)
 */

import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { NoteStore } from "../src/note-store.js";

describe("NoteStore", () => {
  it("derives a title from the first line of the body", () => {
    const store = new NoteStore();
    const note = store.add({ body: "Buy oat milk\nand maybe coffee" });

    assert.equal(note.title, "Buy oat milk");
    assert.equal(store.size, 1);
  });

  it("rejects empty bodies", () => {
    const store = new NoteStore();
    assert.throws(() => store.add({ body: "   " }), TypeError);
  });

  it("normalizes tags", () => {
    const store = new NoteStore();
    const note = store.add({ body: "Tag me", tags: ["#Work", " ideas ", "work"] });

    assert.deepEqual(note.tags, ["work", "ideas"]);
  });

  it("updates a note and bumps updatedAt", async () => {
    const store = new NoteStore();
    const note = store.add({ body: "Old body" });

    await new Promise((resolve) => setTimeout(resolve, 2));
    const updated = store.update(note.id, { body: "New body", tags: "revised" });

    assert.equal(updated?.body, "New body");
    assert.deepEqual(updated?.tags, ["revised"]);
    assert.ok(updated && updated.updatedAt >= note.updatedAt);
  });

  it("returns undefined when updating or reading a missing note", () => {
    const store = new NoteStore();
    assert.equal(store.get("nope"), undefined);
    assert.equal(store.update("nope", { body: "x" }), undefined);
    assert.equal(store.remove("nope"), false);
  });

  it("filters list results by tag", () => {
    const store = new NoteStore();
    store.add({ body: "First", tags: ["work"] });
    store.add({ body: "Second", tags: ["home"] });

    const work = store.list({ tag: "work" });
    assert.equal(work.length, 1);
    assert.equal(work[0].body, "First");
  });

  it("does not leak internal state through returned notes", () => {
    const store = new NoteStore();
    const note = store.add({ body: "Immutable please" });
    note.tags.push("tampered");

    assert.deepEqual(store.get(note.id)?.tags, []);
  });

  it("round-trips through disk", async () => {
    const dir = await mkdtemp(join(tmpdir(), "notebrain-"));
    const path = join(dir, "nested", "notes.json");

    try {
      const original = new NoteStore({ path });
      original.add({ body: "Persist me", tags: ["storage"] });
      await original.save();

      const restored = await NoteStore.open(path);
      assert.equal(restored.size, 1);
      assert.equal(restored.list()[0].body, "Persist me");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("treats a missing store file as an empty store", async () => {
    const store = await NoteStore.open(join(tmpdir(), "notebrain-does-not-exist", "notes.json"));
    assert.equal(store.size, 0);
  });
});

/**
 * search.test.js — ranking tests. 🔬
 *
 * These are the tests that keep us honest about the weights in `search.js`.
 * If you change a weight, change a test — that is the deal. 🤝
 */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { scoreNote, searchNotes, tokenize } from "../src/search.js";

/**
 * Builds a note with sane defaults so each test only states what matters.
 *
 * @param {Partial<{ id: string, title: string, body: string, tags: string[], updatedAt: string }>} overrides
 * @returns {any} A note-shaped object.
 */
function note(overrides) {
  return {
    id: overrides.id ?? "id",
    title: overrides.title ?? "",
    body: overrides.body ?? "",
    tags: overrides.tags ?? [],
    updatedAt: overrides.updatedAt ?? "2026-01-01T00:00:00.000Z",
  };
}

describe("tokenize", () => {
  it("lowercases, splits, and drops stop words", () => {
    assert.deepEqual(tokenize("The Quick, brown FOX!"), ["quick", "brown", "fox"]);
  });

  it("drops single character tokens", () => {
    assert.deepEqual(tokenize("a i x go"), ["go"]);
  });

  it("survives nullish input", () => {
    assert.deepEqual(tokenize(undefined), []);
  });
});

describe("scoreNote", () => {
  it("ranks a title match above a body match", () => {
    const query = tokenize("ranking");
    const titleMatch = scoreNote(note({ title: "ranking" }), query);
    const bodyMatch = scoreNote(note({ body: "ranking" }), query);

    assert.ok(titleMatch > bodyMatch);
  });

  it("weights tags between title and body", () => {
    const query = tokenize("ranking");
    const tagMatch = scoreNote(note({ tags: ["ranking"] }), query);
    const bodyMatch = scoreNote(note({ body: "ranking" }), query);

    assert.ok(tagMatch > bodyMatch);
    assert.ok(tagMatch < scoreNote(note({ title: "ranking" }), query));
  });

  it("returns zero when nothing matches", () => {
    assert.equal(scoreNote(note({ body: "unrelated" }), tokenize("ranking")), 0);
  });
});

describe("searchNotes", () => {
  const notes = [
    note({ id: "a", title: "Search ranking", body: "how relevance works", updatedAt: "2026-01-02T00:00:00.000Z" }),
    note({ id: "b", title: "Groceries", body: "milk, oats, ranking coffee", updatedAt: "2026-01-03T00:00:00.000Z" }),
    note({ id: "c", title: "Unrelated", body: "nothing to see here" }),
  ];

  it("returns only matching notes, best first", () => {
    const results = searchNotes(notes, "ranking");
    assert.deepEqual(
      results.map((result) => result.note.id),
      ["a", "b"],
    );
    assert.ok(results[0].score > results[1].score);
  });

  it("treats an empty query as a newest-first listing", () => {
    const results = searchNotes(notes, "   ");
    assert.deepEqual(
      results.map((result) => result.note.id),
      ["b", "a", "c"],
    );
  });

  it("honours the limit option", () => {
    assert.equal(searchNotes(notes, "ranking", { limit: 1 }).length, 1);
  });

  it("returns an empty array when nothing matches", () => {
    assert.deepEqual(searchNotes(notes, "quantum"), []);
  });
});

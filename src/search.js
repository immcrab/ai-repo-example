/**
 * search.js — "semantic-adjacent" search in ~90 lines. 🔎
 *
 * Let's be honest: this is NOT semantic search. There are no embeddings, no
 * vector database, and no GPU farm melting under the desk. It is a weighted
 * term-overlap ranker, and it is shockingly good for personal notes.
 *
 * Weights (tuned by ✨vibes✨ and two afternoons of manual testing):
 *   - title match .......... 3.0   (titles are the highest-signal field)
 *   - tag match ............ 2.5   (you tagged it, so you meant it)
 *   - body match ........... 1.0
 *
 * @module search
 */

import { DEFAULT_SEARCH_LIMIT, STOP_WORDS } from "./constants.js";

/** @type {Readonly<Record<string, number>>} */
export const WEIGHTS = Object.freeze({
  title: 3,
  tag: 2.5,
  body: 1,
});

/**
 * Splits text into normalized, stop-word-free tokens.
 *
 * @param {string} text - Raw text (title, body, tag, or query).
 * @returns {string[]} Lowercase alphanumeric tokens longer than one char.
 */
export function tokenize(text) {
  return String(text ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

/**
 * Counts how many times `target` appears in `tokens`.
 *
 * Deliberately a plain loop: `filter().length` allocates an array per call, and
 * this runs O(query × fields) times per search. Tiny win, zero regret. ⚡
 *
 * @param {string[]} tokens - Haystack.
 * @param {string} target - Needle.
 * @returns {number} Number of occurrences.
 */
function countOccurrences(tokens, target) {
  let count = 0;
  for (const token of tokens) {
    if (token === target) {
      count += 1;
    }
  }
  return count;
}

/**
 * Scores a single note against pre-tokenized query terms.
 *
 * @param {{ title: string, body: string, tags: string[] }} note - The note to score.
 * @param {string[]} queryTokens - Tokens from `tokenize(query)`.
 * @returns {number} A relevance score. `0` means "not a match".
 */
export function scoreNote(note, queryTokens) {
  if (queryTokens.length === 0) {
    return 0;
  }

  const titleTokens = tokenize(note.title);
  const bodyTokens = tokenize(note.body);
  const tagTokens = note.tags.flatMap((tag) => tokenize(tag));

  let score = 0;
  for (const token of queryTokens) {
    score += countOccurrences(titleTokens, token) * WEIGHTS.title;
    score += countOccurrences(tagTokens, token) * WEIGHTS.tag;
    score += countOccurrences(bodyTokens, token) * WEIGHTS.body;
  }

  return score;
}

/**
 * Newest-first comparator for notes.
 *
 * @param {{ updatedAt: string }} a - First note.
 * @param {{ updatedAt: string }} b - Second note.
 * @returns {number} Sort order.
 */
export function byUpdatedDesc(a, b) {
  return b.updatedAt.localeCompare(a.updatedAt);
}

/**
 * Ranks notes against a free-text query.
 *
 * An empty query is treated as "show me everything, newest first" — which is
 * what every user expects and what the previous implementation got wrong. 🧠
 *
 * @param {Array<{ id: string, title: string, body: string, tags: string[], updatedAt: string }>} notes
 *   - Candidate notes.
 * @param {string} query - Free-text query.
 * @param {{ limit?: number }} [options] - Search options.
 * @returns {Array<{ note: any, score: number }>} Ranked results, best first.
 */
export function searchNotes(notes, query, { limit = DEFAULT_SEARCH_LIMIT } = {}) {
  const queryTokens = tokenize(query);

  if (queryTokens.length === 0) {
    return [...notes]
      .sort(byUpdatedDesc)
      .slice(0, limit)
      .map((note) => ({ note, score: 0 }));
  }

  return notes
    .map((note) => ({ note, score: scoreNote(note, queryTokens) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || byUpdatedDesc(a.note, b.note))
    .slice(0, limit);
}

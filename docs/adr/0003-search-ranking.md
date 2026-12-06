# ADR 0003 — Field-weighted term overlap as the ranking function

- **Status:** Accepted ✅
- **Date:** 2026-12-02
- **Deciders:** maintainers
- **Related:** [ADR 0001](0001-zero-dependencies.md)

---

## Context

Search went through three iterations in a week, which tells you most of what you need to
know about the difficulty of the problem.

| Version | Implementation | Problem |
|---|---|---|
| v1 | `note.body.includes(query)` | Case-sensitive, no ranking, false positives everywhere |
| v2 | Tokenize + count matches, equal weights | Long bodies beat precise titles |
| v3 | Tokenize + **field weights** | Shipped ✅ |

v2's failure was instructive: a note titled *"Ranking"* with one line of body lost to a
1,000-word dump that mentioned the word twice. That is backwards. Users title a note with
the thing they will search for.

We also tried length-normalised scoring (classic TF-IDF territory). It made short notes
disappear, and short notes are exactly what a note-taking tool is full of.

## Decision

**Score by weighted term overlap, per field, with no length normalisation.**

```text
score(note, query) = Σ over query tokens:
    3.0 × occurrences in title
  + 2.5 × occurrences in tags
  + 1.0 × occurrences in body
```

Plus:

- Tokens: lowercase, split on non-alphanumerics, drop length ≤ 1, drop stop words.
- Zero-score notes are excluded from results.
- Ties break on `updatedAt` descending — **explicitly**, not by relying on sort stability.
- An empty or all-stop-word query returns everything, newest first.
- `WEIGHTS` is exported and `Object.freeze`d, so the numbers are inspectable and
  unchangeable at runtime.

## Consequences

### ✅ Good

- Deterministic, explainable, and debuggable by hand — you can compute a score in your head.
- No dependency, no model, no index to rebuild.
- `scoreNote` is pure: tests use two-line fixtures.
- Adding a field later (e.g. links) is a one-line weight addition plus a test.

### ⚠️ Costs — accepted

- **No stemming.** `notes` does not match `note`. Mitigation: prefix matching, on the
  roadmap; it is a five-line change in `tokenize`.
- **No synonyms or fuzziness.** `JS` will not match `JavaScript`.
- **No length normalisation.** A very long body can out-score a short precise one if it
  repeats a term often enough. The 3× title weight makes this rare in practice.
- **Weights are hand-tuned.** Two afternoons, no dataset, no evaluation harness. Anyone
  who wants to change them should change a test at the same time.

### 🧪 How we keep it honest

The ordering assertions in `test/search.test.js` are the contract:

- title match > body match
- body match < tag match < title match
- zero for no match
- empty query ⇒ newest first
- `limit` respected

If a weight change makes any of those fail, the change is wrong or the test is. Decide
which *in the PR*, not after merge.

## Alternatives considered

| Option | Why rejected |
|---|---|
| TF-IDF with IDF over the corpus | Genuinely better ranking, but scores change as notes are added — hard to explain, harder to test |
| BM25 | Same, plus tuning parameters nobody will remember |
| Embeddings + cosine similarity | Different dependency profile; violates ADR 0001 on the default path |
| Plain substring match | v1. We are not going back. 🙈 |
| Recency bonus added to score | Tried: brand-new irrelevant notes outranked old relevant ones. Recency is a tie-break, not a signal |

## References

- [`src/search.js`](../../src/search.js) — ~90 lines, weights documented at the top.
- [`NOTES.md`](../../NOTES.md) — "Rewriting search, again", including the recency dead end.

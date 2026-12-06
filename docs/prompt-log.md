# 🤖 Prompt Log

> **What this is:** the actual prompts used to build this repo, kept for transparency.
> **What this is not:** a benchmark, a tutorial, or an advertisement.
>
> **Rule we follow:** the agent may write docs, tests and scaffolding freely. It may not
> change the storage format, the scoring weights, or the dependency count without a
> human decision and an ADR. Everything the agent wrote was reviewed by a human. 👀

---

## 📅 2026-11-26 — Prompt 1: scaffold

> **Prompt**
> > Set up a small Node.js project for a personal note-taking CLI. No dependencies.
> > ES modules, Node 18+. I want a clean folder layout, a LICENSE, a .gitignore, and a
> > README that explains why someone would use this instead of an existing app.

**What came back:** `package.json`, `.gitignore`, `.editorconfig`, `LICENSE`, folder
skeleton, a README with 6 badges and a roadmap that was entirely aspirational.

**What we kept:** all of it, minus two badges and the roadmap's "AI-powered search ✅".

**What we changed:** the agent named it `notes-cli-v2`. Renamed to `notebrain`. The "-v2"
was doing a lot of unearned confidence. 😅

---

## 📅 2026-11-27 — Prompt 2: the store

> **Prompt**
> > Write a `NoteStore` class with add/get/list/update/remove. In-memory Map, optional
> > JSON persistence where saving is explicit. Return copies, not internal references.
> > JSDoc everything. Validate at the boundary.

**What came back:** almost exactly what we wanted, plus 180 lines of "future-proofing"
(an event emitter, a plugin registry, and a `NoteStoreFactory`). Deleted all three.

**Diagnostic worth keeping:** the agent reached for patterns from large codebases when
the brief said "small". Asking for a **line budget** up front fixed this for later prompts.

**Kept verbatim:** the clone-on-read behaviour and the "validate → transform → mutate →
persist" ordering. Both are load-bearing and both are now tested.

---

## 📅 2026-11-29 — Prompt 3: ranker

> **Prompt**
> > Implement search as weighted term overlap: title 3.0, tag 2.5, body 1.0. Tokenize
> > with a stop-word list. Empty query returns everything newest-first. Pure functions,
> > no I/O. Include the weights as an exported frozen object.

**What came back:** correct on the first pass. 🎯 Also included a length normalisation
step that we had not asked for and that broke short notes — removed, then written up as
an ADR so it does not come back. See [ADR 0003](adr/0003-search-ranking.md).

**Lesson:** "no I/O" and "pure functions" in the prompt did more work than any amount of
"please keep it simple". Be specific about constraints, not about adjectives.

---

## 📅 2026-12-02 — Prompt 4: adversarially review load()

> **Prompt**
> > Here is `load()`. Assume the file on disk is hostile: truncated, malformed,
> > valid-but-wrong-shape, or missing. What breaks, and what should happen instead?

**What came back:** the read that mattered. It pointed out that a `try/catch` around
`JSON.parse` would silently discard **all** notes on the next save. That is the corruption
near-miss in [`NOTES.md`](../NOTES.md).

**Verdict:** 🟢 the highest-value prompt in the log. "Assume the input is hostile" is
cheap to ask and expensive to skip.

---

## 📅 2026-12-04 — Prompt 5: docs

> **Prompt**
> > Write docs/ARCHITECTURE.md for a four-layer project: CLI → store → search/utils →
> > constants, with a JSON file at the bottom. Include an ASCII diagram, a data-flow
> > trace for `add`, a trade-off table, and an explicit non-goals section. Six-minute read.

**What came back:** structurally good, tonally wrong — it opened with "In today's
fast-paced software landscape…". Deleted the first paragraph of every section and it read
fine.

**Standing fix:** any doc that starts with a sentence containing no nouns gets rewritten.

---

## 📅 2026-12-06 — Prompt 6: the sceptical pass

> **Prompt**
> > Go through the README and delete every claim that is not backed by a test, a
> > measurement, or a link. Keep the jokes.

**What came back:** removed "blazingly fast" from the body (kept in the tagline, where
it is obviously a joke), removed "production-ready", removed a benchmark table that had
never been run, and rewrote the "why not SQLite" section to be an argument instead of an
assertion.

**Counted:** 11 claims deleted, 2 softened, 1 turned into an actual ADR. ✂️

---

## 🧾 Meta-notes

| Observation | Detail |
|---|---|
| 🟢 Best prompt shape | A constraint list: "no deps, pure functions, return copies, JSDoc everything" |
| 🟡 Worst prompt shape | "Make it clean and modern" — produced three abstraction layers for four files |
| 🔴 Recurring failure | Reaching for enterprise patterns in a 900-line project |
| 🔵 Recurring win | "Assume the input is hostile" reviews |
| 📏 Useful guardrail | Give an explicit line budget; the agent respects numbers |

**Not in this log:** the ~40 one-line prompts of the form "fix this test". Low signal,
high volume. If you want those, the git history is the honest record. 🗂️

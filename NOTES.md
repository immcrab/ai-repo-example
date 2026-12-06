# 🧠 Development Notes

> A running log of decisions, dead ends, and half-formed thoughts — updated whenever
> the brain cooperates.
>
> **Status:** living document · **Order:** reverse chronological · **Vibe:** chaotic but documented

---

## 📌 Standing reminders

- 🧊 **Keep the dependency count at zero.** If a PR adds one, the question is not
  "what does it do?" but "what does it replace?"
- 🎯 **We are building a note *engine*, not a Notion competitor.** Scope creep is the enemy.
- 📜 **If a decision took more than 20 minutes, it gets an ADR** in [`docs/adr/`](docs/adr/).
- 🧪 **No test, no merge.** Even for "obvious" one-liners. Especially for those.
- 🙈 **Do not tune the search weights again.** We are done. We are happy. We are lying
  slightly, but we are done.

---

## 🧾 Tag legend

| Marker | Meaning |
|---|---|
| 💡 | Insight — something clicked |
| ⚠️ | Gotcha — bit us, or nearly did |
| ✅ | Decision — recorded, ideally with an ADR |
| ❌ | Dead end — tried it, did not work, do not retry |
| ❓ | Open question — unresolved, do not silently assume an answer |
| 🔮 | Note to future me |

---

## 🗓️ 2026-12-06 — v0.1.0 is done (ish)

**Context:** The store, the ranker, the CLI, and the tests all exist and pass.
Documentation is now longer than the source code, which feels correct for a repo
whose main deliverable is *clarity*.

### ✅ What shipped
- `NoteStore` with `add` / `get` / `list` / `search` / `update` / `remove` / `stats`
- Weighted relevance search — title `3.0`, tag `2.5`, body `1.0`
- CLI: `add`, `list`, `search`, `show`, `delete`, `demo`, `help`
- 19 tests on `node --test`, zero frameworks, zero dependencies
- Docs: README, `ARCHITECTURE.md`, this file, `TODO.md`, `CHANGELOG.md`, three ADRs

### 💡 Insight
> The whole "search engine" is 90 lines and it is *good enough*. Every time I was
> tempted to add stemming or fuzzy matching, I searched my own notes and the plain
> version found them anyway. **Most of the complexity we plan for never gets used.**

### ⚠️ Gotcha
`Array.prototype.sort` is stable in modern V8, so the tie-break by `updatedAt` works —
but it only works because the comparator explicitly falls back to it. Relying on
stability alone would be a latent bug the day someone adds a pre-shuffle. Explicit
tie-breaks are cheap. Write them.

### ❓ Open question
Should `add()` return a **clone** or the internal object? Today: clone. It costs one
allocation and removes an entire category of "why did my note mutate itself" bugs.
If profiling ever says this matters, revisit — but it will not. See ADR 0002.

### 🔮 Note to future me
The `demo` command does not call `save()`, on purpose. If you "fix" that, you will
write a store file into whatever directory the user ran the command from. Do not.

---

## 🗓️ 2026-12-04 — The corruption near-miss 😰

**Context:** While testing `load()`, we hand-edited `notes.json` and left a trailing
comma in it.

### ⚠️ Gotcha
The first version of `load()` did this:

```js
try {
  const parsed = JSON.parse(raw);
  // ...
} catch {
  // shrug emoji — start fresh
}
```

That `catch` would have **silently deleted every note the user had** on the next
`save()`. It felt "resilient". It was actually a data-loss machine. 😱

### ✅ Decision
A missing file (`ENOENT`) is a first-run, not an error — return quietly.
Any *other* failure throws. A loud crash is strictly better than a quiet wipe.
Recorded in [ADR 0002](docs/adr/0002-json-file-storage.md).

### 💡 Insight
> "Graceful degradation" and "silently losing the user's data" look identical in a
> code review if nobody asks *what* is being degraded. Resilience needs a blast radius.

---

## 🗓️ 2026-12-02 — Rewriting search, again

**Context:** v3 of the ranking function. v1 was `body.includes(query)` (embarrassing).
v2 was per-token counting with equal weights (fine, but titles lost to long bodies).

### ✅ Decision
Weight by *field*, not by *document length*. Normalising by length sounded rigorous and
made short notes vanish from results. Users search for the thing they titled the note
after. Titles win. Recorded in [ADR 0003](docs/adr/0003-search-ranking.md).

### ❌ Dead end
Tried adding a `+0.1` recency bonus to every score. Result: brand-new irrelevant notes
outranked old relevant ones. Deleted after 40 minutes. **Recency belongs in the
tie-break, not the score.**

### 🔮 Note to future me
`WEIGHTS` is `Object.freeze`d. If you want to make it configurable per-store, fine —
but the default must not change. Every weight change invalidates every test that
asserts ordering, and those tests are the only thing keeping this honest.

---

## 🗓️ 2026-11-29 — Why we did not use SQLite

**Context:** Spent a genuinely pleasant afternoon prototyping a `better-sqlite3`
backend. It was fast. It was correct. It was *delightful*.

### ✅ Decision
Still went with JSON. Reasons, in order:
1. A native module means a compile step, which means "works on my machine" issues.
2. The dataset is a personal note collection — it fits in memory a hundred times over.
3. `cat notes.json` debugs faster than any query planner ever will.
4. Zero dependencies is the product. Adding the *best* dependency is still adding one.

### ❓ Open question
At what point does this stop being true? Guess: ~100k notes, or ~200MB. If you ever
hit that, the answer is not SQLite — it is "why do you have 100k notes in a tool with
no sync". 🤷

---

## 🗓️ 2026-11-27 — The tag normalisation rabbit hole 🐇

Tagged a note `#Work`, searched `work`, got nothing. Twenty minutes of debugging the
search ranker later: **the ranker was fine.** The stored tag was `#Work` with a
capital letter and a hash, because `normalizeTags` did not exist yet.

### ⚠️ Gotcha
Normalise at the **boundary** (input), not at the **query site**. Every consumer of
`note.tags` now just trusts that tags are lowercase and hash-free.

### ✅ Rule of thumb
If you find yourself writing `.toLowerCase()` in two places, that is a missing
normaliser. Write it once, in `utils.js`, with a JSDoc comment explaining the invariant.

---

## 🔍 Debugging recipes

### A note is missing from search results
1. `store.get(id)` — does it exist?
2. `tokenize(note.title)`, `tokenize(note.body)` — is the word even a token?
3. Is it a **stop word**? (`constants.js` → `STOP_WORDS`)
4. Is it shorter than 2 characters? Tokens of length 1 are dropped.

### Notes vanished after a restart
1. Did you `await store.save()`? Nothing persists implicitly. (By design. See ADR 0002.)
2. Is `NOTEBRAIN_PATH` pointing somewhere else?
3. Check `.notebrain/notes.json` — is it valid JSON? `node -e "JSON.parse(require('fs').readFileSync('.notebrain/notes.json','utf8'))"`

### CLI says "unknown command"
The parser reads `process.argv[2]` as the command. `npm start -- add "x"` needs the
`--`. Without it, npm eats the flag. This trips up every new contributor exactly once,
including the agent. Twice.

---

## 🤖 AI-assisted notes

Honest accounting of how the AI tooling helped and where it did not. 🤝

- 🟢 **Excellent at:** scaffolding file layouts, writing JSDoc, generating the Node
  matrix in CI, drafting documentation in a consistent voice, and turning "explain the
  ranker" into a table.
- 🟡 **Needed heavy editing:** every single comment that claimed something was "fast"
  or "optimised". Assertions without measurements get deleted, not softened.
- 🔴 **Actively wrong:** suggested an event-sourcing rewrite of `NoteStore` for a
  200-note app. Suggested adding `zod` for validation of three string fields. Suggested
  a "small" ORM. All declined, politely.
- 🔵 **Genuinely useful:** the corruption near-miss above was caught by asking "what
  happens if the file is malformed?" — a question that is easy to skip and cheap to ask.

**Standing rule:** the agent may write documentation and tests freely. Anything that
changes the storage format, the scoring weights, or the dependency count needs a human
decision and an ADR. 🧑‍⚖️

---

## 🎯 North star

> A note tool you can still read, debug, and trust in ten years — with no account,
> no server, and no install step.

Everything above is in service of that sentence. If a change makes the tool harder to
read or harder to trust, it is the wrong change, no matter how fast it is. 🧭

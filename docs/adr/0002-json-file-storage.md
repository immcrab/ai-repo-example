# ADR 0002 — JSON file storage, with explicit saves

- **Status:** Accepted ✅
- **Date:** 2026-12-04
- **Deciders:** maintainers
- **Relates to:** [ADR 0001](0001-zero-dependencies.md)

---

## Context

The store needs somewhere to put notes between runs. Options ranged from "do not persist
at all" (fine for a library, useless for a CLI) to a full embedded database.

Two constraints narrowed it quickly:

1. [ADR 0001](0001-zero-dependencies.md) rules out native SQLite bindings.
2. The expected dataset is a personal note collection — hundreds to low thousands of notes,
   each a few hundred bytes. Total size: single-digit megabytes at the extreme.

There was also a smaller, sharper question underneath the storage question: **when should
a write happen?** Auto-saving on every mutation is convenient and impossible to reason
about. Never saving is safe and useless.

## Decision

**Persist to a single JSON file in a versioned envelope, and only when the caller asks.**

```json
{ "version": 1, "notes": [ /* ... */ ] }
```

- `NoteStore` mutators (`add`, `update`, `remove`) never touch the filesystem.
- `save()` writes; `load()` reads.
- `load()` treats a missing file (`ENOENT`) as an empty store.
- `load()` **throws** on any other failure — including `SyntaxError` from `JSON.parse`.
- Reads accept a bare array for compatibility with the original prototype; writes never
  emit one.

## Consequences

### ✅ Good

- The file is `cat`-able, `grep`-able, `jq`-able, and diffable in review.
- Library consumers get a purely in-memory store for free by never passing a path.
- The CLI stays in control of durability, so `demo` cannot write anything by accident.
- The version envelope leaves room for migrations without a flag day.

### ⚠️ Costs — accepted knowingly

- **No concurrency.** Two `notebrain add` invocations at the same time can lose one write.
  Acceptable: it is a personal CLI, and the failure is visible, not silent.
- **Not atomic.** `writeFile` truncates then writes. A crash mid-write can leave a
  truncated file. A temp-file-and-rename would fix it, at the cost of a second path to
  reason about. Tracked in [`TODO.md`](../../TODO.md).
- **Whole file in memory.** Fine at this scale; a streaming read is on the roadmap.
- **Callers can forget `save()`.** Mitigated by convention: every mutating CLI command
  calls it immediately afterwards, and that pattern is visible in `cli.js`.

### 🚨 The failure mode we specifically designed against

The first implementation wrapped `JSON.parse` in a `try/catch` that fell back to an empty
store. Combined with an auto-save, a single malformed character in the file would have
**silently erased every note** on the next write.

That is strictly worse than a crash. A crash is loud, recoverable, and does not destroy
data. "Resilience" that discards user data is not resilience.

## Alternatives considered

| Option | Why rejected |
|---|---|
| `better-sqlite3` | Native module, compile step, violates ADR 0001 |
| Auto-save on every mutation | Hides I/O, makes tests need a temp dir, surprising for library users |
| Append-only JSONL | Better write durability, worse for updates, harder to read |
| `localStorage` / browser storage | Wrong runtime for a CLI |
| One file per note | Hundreds of files, no atomic multi-note operations, worse diffs |

## References

- [`NOTES.md`](../../NOTES.md) — the corruption near-miss, in full.
- [`docs/ARCHITECTURE.md`](../ARCHITECTURE.md#-storage-format) — the format in context.

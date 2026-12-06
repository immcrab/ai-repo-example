# ADR 0001 — Zero runtime dependencies

- **Status:** Accepted ✅
- **Date:** 2026-11-29
- **Deciders:** maintainers
- **Supersedes:** none

---

## Context

`package.json` was going to be the first real decision in this project, and the obvious
move was to reach for the tools we already know: a test framework, a schema validator, a
CLI argument parser, maybe a date library for the timestamps.

Every one of those is a reasonable choice in isolation. Together they mean:

- `npm install` stops being instant and starts being a network operation.
- Every install is a supply-chain trust decision, made hundreds of times, usually without
  anyone reading the diff.
- `node src/cli.js` stops working on a fresh clone until someone runs an install.
- A native dependency would eventually mean "works on my machine".

For a tool whose entire value proposition is *"one JSON file you can read in ten years"*,
inheriting a transitive tree of code we did not write is a strange way to start.

## Decision

**notebrain has zero runtime dependencies, and CI fails if that changes.**

Concretely:

- Tests use `node:test` and `node:assert/strict` — built into the runtime.
- CLI argument parsing is ~30 lines of `process.argv` handling in `cli.js`.
- Validation is `assertNonEmptyString` and a couple of `typeof` checks.
- Timestamps are `new Date().toISOString()`.
- UUIDs are `node:crypto`'s `randomUUID()`.
- Storage is a JSON file.

## Consequences

### ✅ Good

- `npm install` is a no-op. Clone-and-run works with no network.
- `npm audit` has nothing to report, permanently.
- Reading the entire dependency surface takes one train ride, because we wrote all of it.
- No lockfile to conflict over, no Renovate noise, no transitive major bumps.
- Runtime support is exactly the platform's, not a framework's support matrix.

### ⚠️ Costs

- We reimplement small things that libraries do well. This is a real cost, paid
  deliberately, and only for things that are genuinely small.
- No type-level validation. JSDoc plus tests is the substitute.
- Some categories of bug are ours to find. Route parsing edge cases, mostly.

### 🚧 Guardrails

- CI runs a `dependencies` check that fails the build on any non-empty `dependencies`
  object.
- Adding a dependency requires an ADR that names what it replaces. "It is convenient" is
  not a replacement.

## Alternatives considered

| Option | Why rejected |
|---|---|
| `commander` for the CLI | ~30 lines replaced; brings a plugin model we do not need |
| `zod` for validation | Validating three string fields with a 50KB schema library |
| `vitest` / `jest` | `node --test` exists and needs no config |
| `better-sqlite3` | Native module; see [ADR 0002](0002-json-file-storage.md) |
| `uuid` | `randomUUID()` is in `node:crypto` |

## References

- [Keep a Changelog](https://keepachangelog.com/) — the format we follow for releases.
- [`NOTES.md`](../../NOTES.md) — "Why we did not use SQLite", the long version.

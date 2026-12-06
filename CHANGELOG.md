# 🗒️ Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added

- 🌱 Prefix matching for search tokens (`note` → `notes`). *(planned)*
- 📊 `stats` CLI command. *(planned)*

### Changed

- Nothing yet. This section is a placeholder so PRs have somewhere to write. 📝

### Fixed

- Nothing yet.

---

## [0.1.0] - 2026-12-06

The first release that does something useful. 🎉

### Added

- 💙 **`NoteStore`** — in-memory note index with `add`, `get`, `list`, `search`,
  `update`, `remove`, `stats`, `load` and `save`.
- 🔎 **Weighted relevance search** — title `3.0`, tag `2.5`, body `1.0`, with
  stop-word filtering and a `updatedAt` tie-break.
- 🏷️ **Tag normalisation** — lowercase, deduped, tolerant of a leading `#`.
- 💾 **JSON persistence** — versioned envelope (`{ version, notes }`), atomic-ish
  write via a single `writeFile`, parent directories created on demand.
- 🖥️ **CLI** — `add`, `list`, `search`, `show`, `delete`, `demo`, `help`, plus a
  hand-rolled `--flag value` / `--flag=value` parser.
- 🧪 **Test suite** — 19 tests on the built-in `node:test` runner.
- 📚 **Documentation** — README, `NOTES.md`, `TODO.md`, `docs/ARCHITECTURE.md`,
  `docs/prompt-log.md`, and three ADRs.
- ⚙️ **CI** — GitHub Actions matrix across Node 18, 20 and 22.

### Changed

- 🔁 Rewrote the ranker twice before landing on field weighting. The v1 implementation
  was `body.includes(query)`, which we do not talk about. 🙈

### Fixed

- 🐛 `load()` no longer swallows `JSON.parse` errors. A corrupted file now throws
  instead of silently starting empty and destroying notes on the next save.

### Security

- 🔒 No dependencies means no supply chain. `npm audit` has nothing to report. 🧊

---

## [0.0.1] - 2026-11-26

### Added

- 🌱 Initial scaffold: `package.json`, `.gitignore`, `LICENSE`, folder structure.
- 📝 Placeholder README with badges and a roadmap that was 100% aspiration.

---

<!-- Link references — update these when the repo moves. 🔗 -->
[Unreleased]: https://github.com/immcrab/ai-repo-example/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/immcrab/ai-repo-example/releases/tag/v0.1.0
[0.0.1]: https://github.com/immcrab/ai-repo-example/releases/tag/v0.0.1

# ✅ TODO

> The honest backlog. Sorted by *actual* priority, not by how fun it is to build.
> Last triaged: 2026-12-06

---

## 🔥 High priority

- [ ] 🌱 **Prefix matching** — `note` should match `notes`. Current behaviour is a
      known papercut and the most likely first PR.
- [ ] 📊 **Wire up the `stats` command** — `store.stats()` already exists and is tested;
      it just is not exposed in `cli.js`. Estimated effort: 10 minutes.
- [ ] 📤 **`export` command** — dump everything to Markdown with front-matter. The
      escape hatch matters more than any import feature.
- [ ] 🧪 **Raise store coverage** — `update()` with a too-long body is not tested yet.

## 🟡 Medium priority

- [ ] 🕸️ **Backlink detection** — parse `[[wiki links]]` and expose `note.links`.
- [ ] 🧵 **Streaming reads** — `load()` currently slurps the whole file. Fine at 1k
      notes, questionable at 100k.
- [ ] 🔤 **Case-insensitive tag filter in CLI** — `--tag Work` should behave like
      `--tag work`. (`normalizeTags` does the work; the CLI path is untested.)
- [ ] 🧩 **Persistence adapter interface** — let consumers plug in their own `read`/
      `write`. Prerequisite for browser support.
- [ ] ⚙️ **Set up ESLint** — we keep saying we will. Flat config, no plugins beyond
      `@eslint/js`, and a rule that fails CI if `dependencies` is non-empty.

## 🟢 Low priority / nice to have

- [ ] 🎨 `--json` output flag for scripting and `jq` pipelines.
- [ ] 🗓️ Relative dates in `list` output (`2 days ago` instead of `2026-12-04`).
- [ ] 🔐 Optional at-rest encryption — **needs an ADR first**, likely needs a dependency.
- [ ] 📦 Publish to npm under a scoped name.
- [ ] 🖼️ A terminal screencast for the README. (GIFs are 4MB. Is it worth 4MB?)

## 🧊 Someday / maybe

- [ ] 🧠 Optional local embedding-based ranking behind a flag — *would* add a dependency,
      so it must never be on the default path.
- [ ] 🖥️ TUI with fuzzy finder.
- [ ] ☁️ Sync — **explicitly out of scope.** Listed here so it stops being re-proposed.

---

## 🚫 Explicitly rejected

Keeping these visible saves us from re-litigating them every few months.

- ❌ **SQLite / better-sqlite3 backend** — native module, compile step, no benefit at
  this scale. See [ADR 0001](docs/adr/0001-zero-dependencies.md).
- ❌ **TypeScript rewrite** — the JSDoc types already give editor completion; a build
  step buys us nothing but `dist/` in `.gitignore`.
- ❌ **A web UI** — different product. Use Obsidian.
- ❌ **User accounts** — see above, squared.
- ❌ **`zod` for validation** — three string checks are not worth 50KB.

---

## 🐛 Known issues

- `notes` does not match `note` (no stemming) — tracked above.
- `list --sort created` is undocumented in `--help`.
- Very long single-word bodies produce useless titles (we truncate at 72 chars).
- `delete` prints a friendly message but does not confirm; no undo. 🫣

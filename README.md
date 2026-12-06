<div align="center">

# 🧠 notebrain

### A blazingly fast, zero-dependency note engine with "semantic-adjacent" search

**Your second brain should not need a Docker container.** ⚡

[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?logo=npm&logoColor=white)](#-tech-stack)
[![Tests](https://img.shields.io/badge/tests-passing-success?logo=checkov&logoColor=white)](#-testing)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-pink?logo=github&logoColor=white)](CONTRIBUTING.md)
[![AI Assisted](https://img.shields.io/badge/AI--assisted-yes-blueviolet?logo=openai&logoColor=white)](docs/prompt-log.md)

[Quick Start](#-quick-start) · [Features](#-features) · [API](#-api-reference) · [Docs](#-documentation) · [FAQ](#-faq) · [Roadmap](#️-roadmap)

</div>

---

> **TL;DR** — `npm start` gives you a working notes CLI. No install step worth mentioning, no config file, no database, no build pipeline. One JSON file. That is the entire architecture. 🎉

> **New here?** Read [`NOTES.md`](NOTES.md) first. It is the honest version of this README — the decisions, the dead ends, and the things we are still unsure about.

---

## 📖 Table of Contents

- [✨ Features](#-features)
- [🤔 Why notebrain?](#-why-notebrain)
- [📦 Installation](#-installation)
- [🚀 Quick Start](#-quick-start)
- [🧩 API Reference](#-api-reference)
- [🗂️ Project Structure](#️-project-structure)
- [🔍 How the Search Actually Works](#-how-the-search-actually-works)
- [🧪 Testing](#-testing)
- [🛠️ Tech Stack](#️-tech-stack)
- [📚 Documentation](#-documentation)
- [🗺️ Roadmap](#️-roadmap)
- [🤝 Contributing](#-contributing)
- [❓ FAQ](#-faq)
- [📄 License](#-license)

---

## ✨ Features

| | Feature | Why it exists |
|---|---|---|
| 🚀 | **Zero dependencies** | `npm install` installs nothing. Supply-chain risk: none. |
| 🧠 | **In-memory index** | Every read is a `Map` lookup. No I/O on the hot path. |
| 🔎 | **Weighted relevance search** | Title > tags > body. Tuned by hand, not by a model. |
| 🏷️ | **Composable tags** | `--tags work,ideas` — normalized, deduped, `#`-tolerant. |
| 💾 | **Human-readable storage** | Plain JSON. `cat` it, `grep` it, `jq` it, back it up with `cp`. |
| 🧪 | **Tests with zero frameworks** | `node --test`. No Jest config to argue about. |
| 🧬 | **Library *or* CLI** | Import `NoteStore` directly, or just use the binary. |
| 🪶 | **~900 lines of source** | Small enough to read on one train ride. |

### 🎯 Design principles

1. **Boring technology wins.** A JSON file has never once paged anyone at 3am.
2. **Fail loudly at the boundary.** Validate input once, then trust your own types.
3. **Explicit over implicit.** Nothing touches disk unless you call `save()`.
4. **Surface area is a liability.** Every exported function has to earn its keep.
5. **No cleverness without a comment.** Future-you is a stranger with amnesia. 👋

---

## 🤔 Why notebrain?

There are already excellent note apps. This is not one of them, and that is the point.

| | notebrain 🧠 | Notion / Obsidian | SQLite-backed tools |
|---|---|---|---|
| Time to first note | **~0 seconds** | sign in, pick a workspace | install, migrate, connect |
| Dependencies | **0** | many | a driver, at minimum |
| Storage format | **JSON you can read** | proprietary | binary |
| Works over SSH | **yes** | mostly not | yes |
| Sync, collaboration, plugins | **no** ❌ | yes ✅ | varies |
| Learns your writing style with a neural net | **no, and please stop asking** | no | no |

If you want sync, rich text, embeds, and a graph view — genuinely, go use Obsidian. It is better at all of those things.
notebrain is for people who want *their own 200 notes in their own file*, forever, with no account. 🪨

---

## 📦 Installation

```bash
# 1. Clone it (you probably already did)
git clone https://github.com/immcrab/ai-repo-example.git
cd ai-repo-example

# 2. Install dependencies
npm install
#    ...which installs nothing, because there are none. 🎉
```

> 💡 **Node 18+** is required. We use `node:test`, top-level `await`, private class
> fields, and `randomUUID` — all of which are stable by 18. No transpiler, no Babel,
> no "did you run the build?" in the issue tracker.

---

## 🚀 Quick Start

### The 30-second tour ⏱️

```bash
# Create your first note
npm start -- add "Ship the small thing. Then ship the next small thing." --tags work,principles

# See everything
npm start -- list

# Find it again (title matches outrank body matches)
npm start -- search small

# Filter by tag
npm start -- list --tag work

# No notes yet? Generate a demo store in memory
npm start -- demo
```

### Example output 🖥️

```text
🔎 search: "ranking"
1. Semantic search is not magic
   Semantic search is not magic. It is just ranking with extra steps.
   2026-12-06
   score: 4
```

### Use it as a library 📚

```js
import { NoteStore } from "notebrain";

const store = await NoteStore.open(".notebrain/notes.json");

store.add({ body: "Notes are just JSON with feelings.", tags: ["meta"] });
await store.save();

const results = store.search("json");
console.log(results[0].note.title); // "Notes are just JSON with feelings."
```

---

## 🧩 API Reference

### `NoteStore`

| Method | Signature | Description |
|---|---|---|
| `open` | `static open(path?) → Promise<NoteStore>` | Create a store and load existing notes. |
| `add` | `add({ body, title?, tags? }) → Note` | Add a note. Title derives from the first line. |
| `get` | `get(id) → Note \| undefined` | Fetch one note by id. |
| `list` | `list({ tag?, sort? }) → Note[]` | List notes, newest first by default. |
| `search` | `search(query, { limit? }) → Result[]` | Ranked search. |
| `update` | `update(id, patch) → Note \| undefined` | Patch `title`, `body` or `tags`. |
| `remove` | `remove(id) → boolean` | Delete a note. |
| `stats` | `stats() → { notes, tags, words }` | Aggregate counts. |
| `save` | `save() → Promise<boolean>` | Persist to disk (no-op for memory stores). |
| `load` | `load() → Promise<void>` | Read from disk; missing file is fine. |

### The `Note` shape

```ts
{
  id: string;          // UUID v4
  title: string;       // ≤ 72 chars, derived from the first line if omitted
  body: string;        // trimmed, ≤ 10,000 chars
  tags: string[];      // lowercase, deduped, no leading '#'
  createdAt: string;   // ISO-8601
  updatedAt: string;   // ISO-8601
}
```

> ⚠️ **Notes are copied on the way out.** Mutating a returned note will never
> corrupt the store's internal index. There is a test for exactly this, because
> we did, in fact, get it wrong the first time. 🫠

---

## 🗂️ Project Structure

```text
.
├── src/
│   ├── cli.js           # 🖥️  Command-line interface (hand-rolled argv parser)
│   ├── constants.js     # 📌  Single source of truth for magic numbers & stop words
│   ├── index.js         # 🚪  Public API barrel — the only import you need
│   ├── note-store.js    # 💙  Core store: CRUD + JSON persistence
│   ├── search.js        # 🔎  Tokenizer + weighted relevance ranker
│   └── utils.js         # 🧼  Tiny pure helpers (no side effects)
├── test/
│   ├── note-store.test.js
│   └── search.test.js
├── docs/
│   ├── ARCHITECTURE.md  # 🏛️  How the pieces fit together
│   ├── prompt-log.md    # 🤖  The actual prompt history (yes, really)
│   └── adr/             # 📜  Architecture Decision Records
├── .github/workflows/   # ⚙️  CI: Node 18/20/22 matrix
├── NOTES.md             # 🧠  Dev log — decisions, dead ends, open questions
├── TODO.md              # ✅  What's next (mostly unchecked)
├── CHANGELOG.md         # 🗒️  Every version, in plain English
└── CONTRIBUTING.md      # 🤝  How to help without breaking things
```

---

## 🔍 How the Search Actually Works

No embeddings. No vector database. No GPU melting under the desk. 🔥

```text
score(note, query) = Σ over query tokens:
    3.0 × (occurrences in title)
  + 2.5 × (occurrences in tags)
  + 1.0 × (occurrences in body)
```

1. **Tokenize** the query — lowercase, split on non-alphanumerics, drop tokens ≤ 1 char.
2. **Drop stop words** — `the`, `and`, `of`, `it`… they carry no signal.
3. **Score** every note against the remaining tokens using the weights above.
4. **Filter** out zero scores, **sort** by score, tie-break by `updatedAt` descending.
5. **Slice** to `limit` (default: 20).

An empty query is treated as *"show me everything, newest first"* — which is what
everyone expects and what the first implementation got wrong. 🧠

**Trade-offs we accepted:** no stemming, no synonyms, no fuzziness. `notes` will not
match `note`. That is a known limitation, tracked in [`TODO.md`](TODO.md).

---

## 🧪 Testing

```bash
npm test          # node --test
npm run test:watch
```

No Jest. No Vitest. No config file. Node's built-in runner ships with the runtime,
which means one less thing to install, upgrade, and explain to a new contributor.

| Suite | Covers |
|---|---|
| `test/note-store.test.js` | CRUD, tagging, immutability, disk round-trips |
| `test/search.test.js` | Tokenization, weight ordering, empty queries, limits |

Everything runs in well under a second, because the whole codebase is a `Map` and a
comparator. ⚡

---

## 🛠️ Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Runtime | Node.js ≥ 18 | `node:test`, `randomUUID`, ESM — all built in |
| Language | JavaScript (ESM) | No build step, no `tsc`, no source maps |
| Modules | Native `import` | Zero bundler config |
| Tests | `node --test` | Zero dependencies |
| Storage | A JSON file | Zero dependencies, infinitely debuggable |
| CI | GitHub Actions | Zero-cost for public repos |

**Dependency count: `0`.** We check this on every PR. It is not a joke, it is the
whole product. 🧊

---

## 📚 Documentation

| Document | What's inside |
|---|---|
| [`NOTES.md`](NOTES.md) | The dev log. Decisions, dead ends, open questions, vibes. |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Layers, data flow, non-goals, trade-off table. |
| [`docs/prompt-log.md`](docs/prompt-log.md) | The prompt history behind this repo, receipts included. 🤖 |
| [`docs/adr/`](docs/adr/) | Architecture Decision Records, one per hard call. |
| [`TODO.md`](TODO.md) | The backlog, honestly prioritised. |
| [`CHANGELOG.md`](CHANGELOG.md) | Keep-a-Changelog format, SemVer. |

---

## 🗺️ Roadmap

- [x] 💙 Core note store with CRUD
- [x] 🔎 Weighted relevance search
- [x] 🖥️ CLI with `add` / `list` / `search` / `show` / `delete`
- [x] 🧪 Test suite on the built-in runner
- [ ] 🌱 Prefix matching (`note` → `notes`)
- [ ] 📤 `export` command (Markdown + JSON)
- [ ] 🔐 Optional at-rest encryption
- [ ] 🕸️ Backlink detection (`[[wiki links]]`)
- [ ] 📊 `stats` command (`store.stats()` already exists — just needs wiring)
- [ ] 🧵 Streaming reads for very large stores

> 🧊 **Explicitly not planned:** cloud sync, a mobile app, an account system, or a
> web UI. Every one of those would add a dependency on infrastructure we do not
> want to own. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#-non-goals).

---

## 🤝 Contributing

Contributions are genuinely welcome — especially small, boring, well-tested ones. 🎉

1. 🍴 Fork and branch: `feat/prefix-matching`
2. 🧪 Add a test that fails for the right reason
3. ✅ Make it pass
4. 📝 Update `CHANGELOG.md` under `[Unreleased]`
5. 🚀 Open a PR using the template

Before you start: read [`CONTRIBUTING.md`](CONTRIBUTING.md). It is short, and it
explains the one rule we actually enforce (no new dependencies). 🧊

---

## ❓ FAQ

<details>
<summary><strong>🤔 Is this actually "AI search"?</strong></summary>

No. The name is a bit of a joke. It is a weighted term-overlap ranker — the same
family of algorithm as the original TF-IDF, minus the ID. It works well on personal
notes because *your* notes are about *your* words.

</details>

<details>
<summary><strong>🗄️ Where are my notes stored?</strong></summary>

In `.notebrain/notes.json`, relative to wherever you ran the command. Override it
with `NOTEBRAIN_PATH=/somewhere/notes.json`. The folder is git-ignored on purpose.

</details>

<details>
<summary><strong>💥 What happens if the JSON file gets corrupted?</strong></summary>

`load()` throws a `SyntaxError` rather than silently starting empty — because
silently discarding notes is worse than a loud crash. Back up the file before
editing it by hand. See [`NOTES.md`](NOTES.md) for the near-miss that taught us this.

</details>

<details>
<summary><strong>🧩 Can I use this in a browser?</strong></summary>

Not today — the store imports `node:fs` and `node:crypto`. The pure parts
(`search.js`, `utils.js`) are portable, and a `NoteStore` subclass with an injected
persistence adapter is on the roadmap.

</details>

<details>
<summary><strong>🤖 Was this repo written by AI?</strong></summary>

Substantially, yes. See [`docs/prompt-log.md`](docs/prompt-log.md) for the prompts and
[`NOTES.md`](NOTES.md) for what the agent got wrong. Everything here is reviewed and
tested by a human — that part is not negotiable.

</details>

---

## 📄 License

[MIT](LICENSE) © 2026 notebrain contributors.

Do whatever you want with it. Attribution is nice, not required. 💚

---

<div align="center">

### 🙏 Acknowledgements

Built with ❤️, ☕, and a possibly unreasonable amount of AI assistance.

<sub>Portions of this repository were scaffolded, reviewed, and documented with AI tooling.<br/>
See <a href="docs/prompt-log.md">docs/prompt-log.md</a> for the receipts. 🤖</sub>

<br/><br/>

**⭐ If this saved you from installing a 400MB note app, consider starring the repo.**

<sub>Or don't. It is a free country and a free JSON file.</sub>

</div>

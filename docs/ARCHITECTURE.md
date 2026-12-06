# 🏛️ Architecture

> **Audience:** contributors who need to change something without breaking something else.
> **Reading time:** 6 minutes. **Assumed knowledge:** JavaScript, and mild tolerance for JSON.

---

## 🎯 At a glance

notebrain is a **four-layer `Map`** with a JSON file on the other end of it.

```text
┌──────────────────────────────────────────────────────────────┐
│  🖥️  CLI (src/cli.js)                                        │
│      argv parsing · rendering · exit codes                    │
└───────────────────────────┬──────────────────────────────────┘
                            │ calls
┌───────────────────────────▼──────────────────────────────────┐
│  💙  NoteStore (src/note-store.js)                            │
│      Map<id, Note> · validation · persistence orchestration   │
└──────────┬───────────────────────────────┬───────────────────┘
           │ uses                          │ uses
┌──────────▼─────────────┐    ┌────────────▼──────────────────┐
│  🔎  search.js          │    │  🧼  utils.js                  │
│  tokenize · scoreNote   │    │  deriveTitle · normalizeTags   │
│  searchNotes · sort     │    │  truncate · slugify · nowIso   │
└────────────────────────┘    └────────────┬──────────────────┘
                                           │ reads
                              ┌────────────▼──────────────────┐
                              │  📌  constants.js              │
                              │  limits · weights · stop words │
                              └───────────────────────────────┘
                            │
                    ┌───────▼────────┐
                    │ 💾 notes.json  │
                    └────────────────┘
```

**Dependency direction is strictly downward.** `utils` knows nothing about `NoteStore`.
`search` knows nothing about the filesystem. That is what makes the ranker testable with
plain objects and no setup. 🧪

---

## 🧩 Layers, in detail

### 📌 `constants.js` — the vocabulary

Every magic number lives here: store path, schema version, length caps, search weights'
sibling constants, and the stop-word list. Changing behaviour usually starts here.

> ⚠️ `STORAGE_VERSION` is not decorative. Bump it whenever the persisted shape changes,
> and add a migration branch in `NoteStore#load`.

### 🧼 `utils.js` — pure helpers

No imports beyond `constants.js`. No I/O. No `Date.now()` except through `nowIso()`.
Every function is total: given any input it either returns a value or throws a `TypeError`
you can read.

`normalizeTags` deserves a special mention: it is the **boundary normaliser**. All tag
input passes through it exactly once, so every consumer downstream can assume
"lowercase, deduped, no leading `#`". If you find yourself re-normalising elsewhere,
you have found a bug.

### 🔎 `search.js` — the ranker

Stateless and pure. Takes an array of note-shaped objects, returns ranked results.
Because it never touches the store, tests build two-line fixtures instead of a database.

```text
query ──tokenize──▶ ["ranking"] ──scoreNote(note)──▶ 4.0 ──sort──▶ results
```

Scoring is **field-weighted term overlap**, not length-normalised. Details and the
reasoning are in [ADR 0003](adr/0003-search-ranking.md).

### 💙 `note-store.js` — the state

The only stateful module. Owns `Map<string, Note>` and the optional file path.

Two rules, both learned the hard way:

1. **Notes leave the store as clones.** `add`, `get`, `list`, `update` and `search` all
   return copies. Callers can mutate what they get back; the index will not notice.
2. **Persistence is explicit.** Mutating methods never write to disk. `save()` does.
   A CLI command that wants durability calls it; a library consumer that wants a
   purely in-memory store simply never does.

### 🖥️ `cli.js` — the surface

Thin by design: parse argv, call the store, render. If logic starts creeping in here,
it belongs in the store instead. The `demo` command is the one exception — it is
deliberately self-contained so it cannot accidentally persist anything.

---

## 🔄 Data flow: creating a note

```text
notebrain add "Ship the small thing" --tags work
   │
   ├─ parseFlags()           → positional: ["Ship the small thing"], flags: { tags: "work" }
   ├─ NoteStore.open()       → reads .notebrain/notes.json (missing file ⇒ empty store)
   ├─ store.add({ body, tags })
   │     ├─ assertNonEmptyString()   → TypeError on empty input
   │     ├─ deriveTitle()            → "Ship the small thing"
   │     ├─ normalizeTags("work")    → ["work"]
   │     └─ nowIso()                 → createdAt & updatedAt
   ├─ await store.save()             → mkdir -p + writeFile(JSON, 2-space indent)
   └─ print "✅ Added 3f2a… — Ship the small thing"
```

Note the ordering: **validate → transform → mutate → persist**. The store is only
touched after every fallible transformation has succeeded, so a `TypeError` never
leaves a half-built note in the index. 🔒

---

## 💾 Storage format

```json
{
  "version": 1,
  "notes": [
    {
      "id": "3f2a8c1e-...",
      "title": "Ship the small thing",
      "body": "Ship the small thing. Then ship the next small thing.",
      "tags": ["work", "principles"],
      "createdAt": "2026-12-06T03:48:00.000Z",
      "updatedAt": "2026-12-06T03:48:00.000Z"
    }
  ]
}
```

The envelope (`{ version, notes }`) exists so the format can migrate without a flag day.
Bare arrays are still accepted on read for forward compatibility with the very first
prototype. Do not write them.

---

## 🚫 Non-goals

Explicit, so we stop re-litigating them in every issue. 🧊

| Non-goal | Why not |
|---|---|
| ☁️ Cloud sync | Requires accounts, servers, and a conflict-resolution story. Different product. |
| 🌐 Web UI | Same. Use Obsidian. |
| 🗄️ SQL database | Native module, compile step, zero benefit at personal-notes scale. |
| 🔤 Rich text / WYSIWYG | Markdown-in-a-JSON-string is enough. |
| 📱 Mobile app | Out of scope by an order of magnitude. |
| 🤖 Embedding-based ranking | Would add a dependency to the default path. Allowed only behind a flag, someday. |

If a proposal requires any of the above, the answer is "no, and here is the link". 🔗

---

## ⚖️ Trade-offs we knowingly accepted

| Decision | We get | We give up |
|---|---|---|
| In-memory `Map` | `O(1)` reads, trivial code | Whole dataset must fit in RAM |
| JSON file | Debuggable, diffable, portable | No concurrent writers, no partial writes |
| No stemming | Predictable, zero deps | `notes` ≠ `note` |
| Explicit `save()` | Callers stay in control | Easy to forget in a new CLI command |
| Clones on read | No action-at-a-distance bugs | One allocation per read |
| No build step | `node src/cli.js` just runs | No TypeScript at the type level |

Every one of these is reversible at a boundary we control. That is the point of keeping
the layers honest. 🧭

---

## 🧪 How to change things safely

| You want to change… | Touch this | Then run |
|---|---|---|
| Search ranking | `search.js` (`WEIGHTS`) | `npm test` — ordering tests will object |
| A limit or default | `constants.js` | `npm test` |
| The note shape | `note-store.js` + `STORAGE_VERSION` | `npm test`, **and write a migration** |
| CLI output | `cli.js` (`renderNote`) | `npm start -- demo` |
| Tag rules | `utils.js` (`normalizeTags`) | `npm test` |

**If a change requires touching three layers, it is probably two changes.** Split it. 🪓

---

## 🔮 Where this goes next

- 🧩 A persistence-adapter interface (`read`/`write`), so a browser store can reuse
  `NoteStore` unchanged.
- 🌱 Prefix matching in `tokenize`, which is a five-line change *if* it does not slow
  down the common case. Benchmark before and after. Always.

See [`TODO.md`](../TODO.md) for the full backlog.

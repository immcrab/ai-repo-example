# 🤝 Contributing to notebrain

First of all — thank you for even opening this file. Genuinely. 💚

notebrain is small on purpose, which means contributions are easy to review and easy to
reject politely. Here is how to make yours the first kind.

---

## 🧊 The one rule

**No new runtime dependencies.**

CI enforces it with a check that fails if `dependencies` is non-empty. If you believe a
dependency is genuinely necessary, open an issue first — the discussion is about *what it
replaces*, not whether it is nice. See [ADR 0001](docs/adr/0001-zero-dependencies.md).

Dev dependencies are less strict, but "we already have `node --test`" is a strong argument
against most of them. 🙃

---

## 🚀 Getting set up

```bash
git clone https://github.com/immcrab/ai-repo-example.git
cd ai-repo-example
npm test          # 19 tests, no install required
npm start -- demo # see it work
```

Node 18 or newer. No install step, because there is nothing to install. That is the point.

---

## 🌿 Workflow

1. **Open an issue first** for anything larger than a typo. It saves you writing code that
   we will ask you to move.
2. **Branch** with a conventional prefix:
   - `feat/prefix-matching`
   - `fix/corrupted-store-crash`
   - `docs/clarify-weights`
   - `chore/eslint-config`
3. **Write the test first.** A test that fails for the *right reason* is half the PR.
4. **Keep the diff small.** One concern per PR. If the description needs "and", split it.
5. **Update `CHANGELOG.md`** under `[Unreleased]` — one line, in past tense.
6. **Open the PR** using the template and tick the boxes honestly.

---

## ✍️ Commit messages

Conventional Commits, lowercase, imperative, ≤ 72 characters in the subject:

```text
feat(search): add prefix matching to tokenize
fix(store): throw on malformed store instead of starting empty
docs(readme): correct the test count in the testing section
chore(ci): drop the npm cache step, there is no lockfile
```

A body is optional but welcome when the *why* is not obvious. "Because the previous
behaviour lost data" is the kind of body we want. 📝

---

## 🧪 What "tested" means here

- Every new public behaviour gets a test in `test/`.
- Every bug fix gets **a test that fails without the fix**. If you cannot write one, you
  have not found the bug yet.
- No mocking libraries. Fixtures are plain objects; the filesystem tests use `mkdtemp`.
- Run the whole suite — it takes under a second, there is no excuse. ⚡

```bash
npm test
npm run test:watch
```

---

## 🎨 Code style

- 2-space indent, double quotes, semicolons, trailing commas. (`.prettierrc` says it, and
  `.editorconfig` keeps your editor honest.)
- **JSDoc every exported function.** Not for the compiler — for the next reader.
- Comments explain *why*, never *what*. `// increment i` is noise; `// titles win because
  users search for the thing they titled` is a contribution. 🧠
- Prefer one more early return over one more level of nesting.
- If a function needs more than one import, ask whether it belongs in a different module.

---

## 🟢 Good first issues

Looking for somewhere to start? These are small, self-contained, and have an obvious
definition of done:

- 🌱 Prefix matching in `tokenize` (see `TODO.md`)
- 📊 Wire `store.stats()` into a `stats` CLI command — the method already exists
- 🔤 Case-insensitive `--tag` filtering in the CLI
- 📝 Fix the `list --sort created` omission in `--help`
- 🎨 `--json` output flag

Comment on the issue before starting so two people do not write the same PR. Yes, that has
happened. No, we are not proud of it. 🫠

---

## 💬 Questions

- 🐛 **Bug?** Open an issue with the bug template — include the exact command and output.
- 💡 **Idea?** Feature request template. Please state the *problem* first.
- 🗣️ **Everything else?** Discussions tab.

We aim to respond within a week. We are one person and a very eager agent. 🤖

---

## 📜 Code of conduct

Be decent. Assume the other person is trying. Critique code, not people. That is the whole
document.

---

<div align="center">
<sub>By contributing, you agree your work is licensed under the <a href="LICENSE">MIT License</a>.</sub>
</div>

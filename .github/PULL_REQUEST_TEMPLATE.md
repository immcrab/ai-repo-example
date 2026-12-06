## 📝 What and why

<!--
  One or two sentences. What changed, and — more importantly — WHY.
  If the description needs the word "and" to join two unrelated things, split the PR.
-->

Fixes #<!-- issue number, if there is one -->

## 🔍 Type of change

- [ ] 🐛 Bug fix (non-breaking)
- [ ] ✨ New feature (non-breaking)
- [ ] 💥 Breaking change
- [ ] 📚 Documentation only
- [ ] 🧹 Refactor / cleanup (no behaviour change)
- [ ] ⚙️ CI / tooling

## 🧪 How this was tested

<!-- Paste the actual command and its actual output. Not "tests pass". -->

```text
$ npm test
...
```

## 🧊 Scope check

- [ ] No new runtime dependencies ([ADR 0001](../docs/adr/0001-zero-dependencies.md))
- [ ] `STORAGE_VERSION` unchanged, **or** a migration was added
- [ ] Search weights unchanged, **or** `test/search.test.js` was updated in this PR
- [ ] Store still never auto-saves — persistence is still explicit

## 📚 Checklist

- [ ] Tests added for new behaviour (or a failing test added for the bug) 🧪
- [ ] `npm test` passes locally ✅
- [ ] `CHANGELOG.md` updated under `[Unreleased]` 🗒️
- [ ] `README.md` updated if user-facing behaviour changed 📖
- [ ] JSDoc added for new exported functions 💬
- [ ] An ADR was added if this involved a decision that took > 20 minutes 📜
- [ ] No personal note content or secrets in the diff 🔐

## 🤖 AI assistance

<!--
  This repo is openly AI-assisted. That is fine — please just say so, so reviewers
  know where to look hardest. See docs/prompt-log.md for the house style.
-->

- [ ] This PR was written or reviewed with AI assistance

## 📸 Screenshots / output

<!-- Terminal output before and after, if the change is visible. -->

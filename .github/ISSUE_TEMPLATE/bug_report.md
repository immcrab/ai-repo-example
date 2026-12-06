---
name: 🐛 Bug report
about: Something is broken, or behaving in a way that surprised you
title: "fix: "
labels: ["bug", "needs-triage"]
assignees: []
---

<!--
  Thanks for taking the time to file this! 🙏
  The more of the boxes below you fill in, the faster this gets fixed.
  Please do NOT paste the contents of your personal notes file.
-->

## 🐛 What happened

<!-- A clear, one-paragraph description. "It broke" is not a description. -->

## 🎯 What you expected

<!-- What should have happened instead? -->

## 🔁 Steps to reproduce

```bash
# 1.
# 2.
# 3.
```

## 🧪 Minimal reproduction

<!--
  The smallest command or snippet that shows the bug. If you can reproduce it
  without your personal store, please do — a fresh temp store is ideal.
-->

```bash
NOTEBRAIN_PATH=$(mktemp -d)/notes.json node src/cli.js demo
```

## 📸 Actual output

```text
paste terminal output here
```

## 🖥️ Environment

| | |
|---|---|
| notebrain version | `0.1.0` |
| Node version | `node --version` → |
| OS | macOS / Linux / Windows → |
| Store location | default / custom → |

## 🤔 Anything else

<!--
  - Does it reproduce with an empty store?
  - Did it start after a specific change?
  - Is the store file valid JSON? (`node -e "JSON.parse(require('fs').readFileSync('.notebrain/notes.json','utf8'))"`)
-->

---

- [ ] I searched existing issues before opening this one 🔎
- [ ] I am on the latest `main` 🌿
- [ ] I have **not** included any personal note content 📝

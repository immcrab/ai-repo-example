---
name: 💡 Feature request
about: Suggest an idea, a small improvement, or an entirely new command
title: "feat: "
labels: ["enhancement", "needs-triage"]
assignees: []
---

## 💡 The problem

<!--
  Start here. NOT with the solution.
  "I can't find notes when I only remember a prefix" beats "add prefix matching".
-->

## 🎯 Proposed solution

<!-- What you think should happen. Rough is fine. -->

## 🔀 Alternatives considered

<!--
  What else did you think about? Did you check docs/ARCHITECTURE.md#-non-goals first?
  A surprising number of good ideas are on that list for a reason. 🧊
-->

## ⚖️ Scope check

Please confirm these before submitting — they are the two rules that keep the project small:

- [ ] This does **not** require a new runtime dependency 🧊
- [ ] This is **not** cloud sync, a web UI, user accounts, or a database 🚫

## 🧱 Rough implementation sketch

<!--
  Optional, but very welcome. Which layer does this touch?
  CLI → store → search/utils → constants. See docs/ARCHITECTURE.md.
-->

- Layer: `cli.js` / `note-store.js` / `search.js` / `utils.js` / `constants.js`
- New tests needed in: `test/…`
- ADR required? yes / no (if the decision takes more than 20 minutes: yes)

## 🧩 Would you like to implement it?

- [ ] Yes, I would like to open a PR 🙋
- [ ] No, just suggesting it 💭

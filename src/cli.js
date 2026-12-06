#!/usr/bin/env node
/**
 * cli.js — the friendly face of notebrain. 👋
 *
 * Hand-rolled argument parsing on purpose: a single `--flag value` grammar is
 * all we need, and `process.argv` does not need a 400KB dependency to be read.
 *
 * Usage:
 *   notebrain add "remember the milk" --tags errands
 *   notebrain list --tag work
 *   notebrain search milk
 *   notebrain demo
 *
 * @module cli
 */

import { DEFAULT_STORE_PATH } from "./constants.js";
import { NoteStore } from "./note-store.js";
import { truncate } from "./utils.js";

/** Allow tests and power users to relocate the store. 🔧 */
const STORE_PATH = process.env.NOTEBRAIN_PATH || DEFAULT_STORE_PATH;

/**
 * Splits argv into positional arguments and `--flag` values.
 *
 * Supports both `--tag work` and `--tag=work`.
 *
 * @param {string[]} argv - Arguments after the command name.
 * @returns {{ positional: string[], flags: Record<string, string | true> }} Parsed args.
 */
function parseFlags(argv) {
  /** @type {string[]} */
  const positional = [];
  /** @type {Record<string, string | true>} */
  const flags = {};

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (!arg.startsWith("--")) {
      positional.push(arg);
      continue;
    }

    const [rawKey, inlineValue] = arg.slice(2).split("=");
    if (inlineValue !== undefined) {
      flags[rawKey] = inlineValue;
      continue;
    }

    const next = argv[index + 1];
    if (next !== undefined && !next.startsWith("--")) {
      flags[rawKey] = next;
      index += 1;
    } else {
      flags[rawKey] = true;
    }
  }

  return { positional, flags };
}

/**
 * Renders one note as a compact block for the terminal.
 *
 * @param {{ title: string, tags: string[], body: string, updatedAt: string }} note - The note.
 * @param {number} [index] - Optional 1-based position for lists.
 * @returns {string} Printable lines.
 */
function renderNote(note, index) {
  const heading = index ? `${index}. ${note.title}` : `📝 ${note.title}`;
  const tags = note.tags.length > 0 ? `  ${note.tags.map((tag) => `#${tag}`).join(" ")}` : "";
  const preview = truncate(note.body.replace(/\s+/g, " "), 96);
  const stamp = note.updatedAt.slice(0, 10);
  return `${heading}${tags}\n   ${preview}\n   ${stamp}\n`;
}

/** Prints the help screen. 📖 */
function printHelp() {
  console.log(`
🧠 notebrain — the note engine with a memory problem of its own

Usage:
  notebrain <command> [arguments] [--flags]

Commands:
  add <text>            Create a note  (--tags work,ideas --title "Custom")
  list                  List notes    (--tag work --sort created)
  search <query>        Rank notes by relevance
  show <id>             Print a full note
  delete <id>           Remove a note
  demo                  Seed a sample store and run a search
  help                  Show this message

Environment:
  NOTEBRAIN_PATH        Override the store location (default: ${DEFAULT_STORE_PATH})

Examples:
  notebrain add "Ship the small thing" --tags work
  notebrain search small
`);
}

/**
 * Seeds a demo store and prints a search — the fastest way to see the shape of
 * the output without thinking about what to write. 🎬
 *
 * @param {NoteStore} store - Target store.
 */
function runDemo(store) {
  const seeds = [
    { body: "Ship the small thing. Then ship the next small thing.", tags: ["work", "principles"] },
    { body: "Semantic search is not magic. It is just ranking with extra steps.", tags: ["search"] },
    { body: "Reading list: Thinking in Systems, The Art of Doing Science and Engineering.", tags: ["books"] },
  ];

  for (const seed of seeds) {
    store.add(seed);
  }

  console.log(`🌱 Seeded ${seeds.length} notes.\n`);
  console.log("🔎 search: \"ranking\"");
  const results = store.search("ranking");
  results.forEach(({ note, score }, index) => {
    console.log(renderNote(note, index + 1).trimEnd());
    console.log(`   score: ${score}`);
    console.log("");
  });
}

/** Entry point. */
async function main() {
  const [command = "help", ...rest] = process.argv.slice(2);
  const { positional, flags } = parseFlags(rest);
  const store = await NoteStore.open(STORE_PATH);

  switch (command) {
    case "add": {
      const body = positional.join(" ").trim();
      if (!body) {
        console.error("❌ Nothing to add. Try: notebrain add \"your thought\"");
        process.exitCode = 1;
        return;
      }
      const note = store.add({ body, tags: flags.tags, title: /** @type {string} */ (flags.title) });
      await store.save();
      console.log(`✅ Added ${note.id.slice(0, 8)} — ${note.title}`);
      return;
    }

    case "list": {
      const notes = store.list({ tag: /** @type {string} */ (flags.tag), sort: /** @type {any} */ (flags.sort) });
      if (notes.length === 0) {
        console.log("🫥 No notes yet. Try: notebrain add \"hello brain\"");
        return;
      }
      notes.forEach((note, index) => console.log(renderNote(note, index + 1)));
      return;
    }

    case "search": {
      const query = positional.join(" ").trim();
      if (!query) {
        console.error("❌ Missing query. Try: notebrain search milk");
        process.exitCode = 1;
        return;
      }
      const results = store.search(query);
      if (results.length === 0) {
        console.log(`🫥 No matches for "${query}".`);
        return;
      }
      results.forEach(({ note, score }, index) => {
        console.log(renderNote(note, index + 1).trimEnd());
        console.log(`   score: ${score}\n`);
      });
      return;
    }

    case "show": {
      const [id] = positional;
      const note = id ? store.get(id) : undefined;
      if (!note) {
        console.error("❌ Note not found.");
        process.exitCode = 1;
        return;
      }
      console.log(`\n📝 ${note.title}\n${"─".repeat(Math.min(60, note.title.length + 8))}`);
      console.log(`${note.body}\n`);
      console.log(`🏷️  ${note.tags.map((tag) => `#${tag}`).join(" ") || "no tags"}`);
      console.log(`🕒 created ${note.createdAt}\n🔄 updated ${note.updatedAt}\n`);
      return;
    }

    case "delete": {
      const [id] = positional;
      if (!id || !store.remove(id)) {
        console.error("❌ Note not found.");
        process.exitCode = 1;
        return;
      }
      await store.save();
      console.log("🗑️  Note deleted.");
      return;
    }

    case "demo": {
      runDemo(store);
      return;
    }

    case "help":
    case "--help":
    case "-h": {
      printHelp();
      return;
    }

    default: {
      console.error(`❌ Unknown command: ${command}`);
      printHelp();
      process.exitCode = 1;
    }
  }
}

main().catch((error) => {
  console.error("💥 Something went sideways:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

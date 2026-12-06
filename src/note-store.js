/**
 * note-store.js — the heart of notebrain. 💙
 *
 * Design goals, in priority order:
 *   1. Zero dependencies. (Seriously. Check package.json.)
 *   2. Predictable, synchronous reads from an in-memory index.
 *   3. Explicit persistence — nothing is written to disk unless you call
 *      `save()`, so library consumers stay in control.
 *
 * We deliberately did NOT reach for SQLite. For a personal note collection the
 * whole dataset fits in memory many times over, and a JSON file is debuggable
 * with `cat`. Boring tech wins again. 🏆
 *
 * @module note-store
 */

import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { DEFAULT_STORE_PATH, MAX_NOTE_LENGTH, MAX_TITLE_LENGTH, STORAGE_VERSION } from "./constants.js";
import { byUpdatedDesc, searchNotes } from "./search.js";
import { assertNonEmptyString, deriveTitle, normalizeTags, nowIso, truncate } from "./utils.js";

/**
 * @typedef {Object} Note
 * @property {string} id - UUID v4 identifier.
 * @property {string} title - Short human-readable title.
 * @property {string} body - Full note content (trimmed).
 * @property {string[]} tags - Normalized lowercase tags.
 * @property {string} createdAt - ISO timestamp.
 * @property {string} updatedAt - ISO timestamp.
 */

/**
 * Defensive copy so callers can never mutate the internal index by accident.
 *
 * @param {Note} note - The note to copy.
 * @returns {Note} A shallow copy with a cloned `tags` array.
 */
function cloneNote(note) {
  return { ...note, tags: [...note.tags] };
}

/**
 * A tiny, dependency-free note store.
 *
 * @example
 * const store = await NoteStore.open();
 * store.add({ body: "Ship the small thing.", tags: ["work"] });
 * await store.save();
 */
export class NoteStore {
  /** @type {Map<string, Note>} */
  #notes = new Map();

  /** @type {string | null} */
  #path;

  /**
   * @param {{ path?: string | null }} [options] - Constructor options.
   */
  constructor({ path = null } = {}) {
    this.#path = path;
  }

  /**
   * Creates a store and loads existing notes from disk when `path` is given.
   *
   * @param {string | null} [path=DEFAULT_STORE_PATH] - Store file path.
   * @returns {Promise<NoteStore>} A ready-to-use store.
   */
  static async open(path = DEFAULT_STORE_PATH) {
    const store = new NoteStore({ path });
    await store.load();
    return store;
  }

  /** @returns {string | null} The configured store path. */
  get path() {
    return this.#path;
  }

  /** @returns {number} Number of notes currently in memory. */
  get size() {
    return this.#notes.size;
  }

  /**
   * Adds a note to the in-memory index.
   *
   * The title is derived from the first line when omitted — a small nicety that
   * removes an entire CLI flag from the happy path. 🎯
   *
   * @param {{ body: string, title?: string, tags?: string[] | string }} input - Note input.
   * @returns {Note} The freshly created note.
   * @throws {TypeError} When `body` is not a non-empty string.
   * @throws {RangeError} When `body` exceeds `MAX_NOTE_LENGTH`.
   */
  add({ body, title, tags = [] } = {}) {
    assertNonEmptyString(body, "body");

    const trimmedBody = String(body).trim();
    if (trimmedBody.length > MAX_NOTE_LENGTH) {
      throw new RangeError(
        `Note body is too long (${trimmedBody.length} > ${MAX_NOTE_LENGTH} characters).`,
      );
    }

    const timestamp = nowIso();
    /** @type {Note} */
    const note = {
      id: randomUUID(),
      title: title ? truncate(String(title).trim(), MAX_TITLE_LENGTH) : deriveTitle(trimmedBody),
      body: trimmedBody,
      tags: normalizeTags(tags),
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.#notes.set(note.id, note);
    return cloneNote(note);
  }

  /**
   * Retrieves a note by id.
   *
   * @param {string} id - Note id.
   * @returns {Note | undefined} A defensive copy, or `undefined`.
   */
  get(id) {
    const note = this.#notes.get(id);
    return note ? cloneNote(note) : undefined;
  }

  /**
   * Lists notes, newest first by default.
   *
   * @param {{ tag?: string | null, sort?: "updated" | "created" }} [options] - List options.
   * @returns {Note[]} Matching notes.
   */
  list({ tag = null, sort = "updated" } = {}) {
    /** @type {Note[]} */
    let notes = [...this.#notes.values()];

    if (tag) {
      const [wanted] = normalizeTags(tag);
      notes = notes.filter((note) => note.tags.includes(wanted));
    }

    if (sort === "created") {
      notes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else {
      notes.sort(byUpdatedDesc);
    }

    return notes.map(cloneNote);
  }

  /**
   * Searches notes with the relevance ranker from `search.js`.
   *
   * @param {string} query - Free-text query.
   * @param {{ limit?: number }} [options] - Search options.
   * @returns {Array<{ note: Note, score: number }>} Ranked results.
   */
  search(query, options = {}) {
    return searchNotes([...this.#notes.values()], query, options).map(({ note, score }) => ({
      note: cloneNote(note),
      score,
    }));
  }

  /**
   * Applies a partial update to a note.
   *
   * Only `title`, `body` and `tags` are patchable. Everything else is derived
   * or immutable — letting callers rewrite ids is how you get haunted bugs. 👻
   *
   * @param {string} id - Note id.
   * @param {{ title?: string, body?: string, tags?: string[] | string }} patch - Fields to update.
   * @returns {Note | undefined} The updated note, or `undefined` if not found.
   * @throws {TypeError} When `body` is provided but empty.
   */
  update(id, patch = {}) {
    const existing = this.#notes.get(id);
    if (!existing) {
      return undefined;
    }

    if (patch.body !== undefined) {
      assertNonEmptyString(patch.body, "body");
      const trimmedBody = String(patch.body).trim();
      if (trimmedBody.length > MAX_NOTE_LENGTH) {
        throw new RangeError(`Note body is too long (max ${MAX_NOTE_LENGTH} characters).`);
      }
      existing.body = trimmedBody;
    }

    if (patch.title !== undefined) {
      existing.title = truncate(String(patch.title).trim(), MAX_TITLE_LENGTH);
    }

    if (patch.tags !== undefined) {
      existing.tags = normalizeTags(patch.tags);
    }

    existing.updatedAt = nowIso();
    return cloneNote(existing);
  }

  /**
   * Deletes a note.
   *
   * @param {string} id - Note id.
   * @returns {boolean} `true` when a note was removed.
   */
  remove(id) {
    return this.#notes.delete(id);
  }

  /**
   * Aggregate stats for CLI headers and the eventual `stats` command.
   *
   * @returns {{ notes: number, tags: number, words: number }} Aggregate counts.
   */
  stats() {
    const notes = [...this.#notes.values()];
    const tags = new Set(notes.flatMap((note) => note.tags));
    const words = notes.reduce((total, note) => total + note.body.split(/\s+/).filter(Boolean).length, 0);
    return { notes: notes.length, tags: tags.size, words };
  }

  /**
   * Serializes the store to a plain, versioned object.
   *
   * @returns {{ version: number, notes: Note[] }} Serializable snapshot.
   */
  toJSON() {
    return {
      version: STORAGE_VERSION,
      notes: [...this.#notes.values()].map(cloneNote),
    };
  }

  /**
   * Loads notes from disk. A missing file is not an error — a first run should
   * feel like a clean slate, not a crash. 🌱
   *
   * @returns {Promise<void>}
   * @throws {SyntaxError} When the store file contains invalid JSON.
   */
  async load() {
    if (!this.#path) {
      return;
    }

    let raw;
    try {
      raw = await readFile(this.#path, "utf8");
    } catch (error) {
      if (/** @type {NodeJS.ErrnoException} */ (error).code === "ENOENT") {
        return;
      }
      throw error;
    }

    const parsed = JSON.parse(raw);
    /** @type {Note[]} */
    const notes = Array.isArray(parsed) ? parsed : (parsed.notes ?? []);

    for (const note of notes) {
      if (note && typeof note.id === "string") {
        this.#notes.set(note.id, {
          id: note.id,
          title: String(note.title ?? deriveTitle(note.body ?? "")),
          body: String(note.body ?? ""),
          tags: normalizeTags(note.tags),
          createdAt: String(note.createdAt ?? nowIso()),
          updatedAt: String(note.updatedAt ?? note.createdAt ?? nowIso()),
        });
      }
    }
  }

  /**
   * Writes the store to disk, creating parent directories as needed.
   *
   * @returns {Promise<boolean>} `true` when written, `false` for a memory-only store.
   */
  async save() {
    if (!this.#path) {
      return false;
    }

    await mkdir(dirname(this.#path), { recursive: true });
    await writeFile(this.#path, `${JSON.stringify(this.toJSON(), null, 2)}\n`, "utf8");
    return true;
  }
}

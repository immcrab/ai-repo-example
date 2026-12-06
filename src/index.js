/**
 * index.js — the public API surface of notebrain. 🚪
 *
 * Everything a consumer needs is re-exported here, so `import { NoteStore }
 * from "notebrain"` is the only import they ever have to remember.
 *
 * @module notebrain
 */

export { NoteStore } from "./note-store.js";
export { WEIGHTS, byUpdatedDesc, scoreNote, searchNotes, tokenize } from "./search.js";
export { DEFAULT_SEARCH_LIMIT, DEFAULT_STORE_PATH, MAX_NOTE_LENGTH, MAX_TITLE_LENGTH, STORAGE_VERSION, STOP_WORDS } from "./constants.js";
export { assertNonEmptyString, deriveTitle, normalizeTags, nowIso, slugify, truncate, unique } from "./utils.js";

/**
 * constants.js — the single source of truth. 💯
 *
 * Why a dedicated constants file? Because magic strings scattered across a
 * codebase are the #1 cause of "wait, what does this mean?" at 2am. We learned
 * that the hard way. Asking for a friend. 🫠
 *
 * @module constants
 */

/**
 * Schema version of the on-disk store.
 *
 * Bump this whenever the shape of a persisted note changes, so `load()` can
 * migrate old notes instead of silently corrupting them.
 *
 * @type {number}
 */
export const STORAGE_VERSION = 1;

/**
 * Default location of the local note store, relative to the current dir.
 * Ignored by git — your notes are yours. 🔒
 *
 * @type {string}
 */
export const DEFAULT_STORE_PATH = ".notebrain/notes.json";

/**
 * Hard cap on a single note body.
 *
 * Rationale: this is a *note* engine, not a document editor. If you need
 * 10k+ characters you probably want a real editor with autosave. We are
 * deliberately opinionated here. (Sorry. Not sorry.) 🙃
 *
 * @type {number}
 */
export const MAX_NOTE_LENGTH = 10_000;

/**
 * Maximum length of a derived title. Long titles break the list view, and
 * honestly nobody reads past 72 characters anyway.
 *
 * @type {number}
 */
export const MAX_TITLE_LENGTH = 72;

/**
 * Default number of results returned by the search API.
 *
 * @type {number}
 */
export const DEFAULT_SEARCH_LIMIT = 20;

/**
 * Words that carry no signal for search ranking. Extending this list is
 * usually a better lever than tweaking the scoring weights — trust us, we
 * spent an embarrassing amount of time on those weights. 🙈
 *
 * @type {ReadonlySet<string>}
 */
export const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "but",
  "of",
  "to",
  "in",
  "on",
  "at",
  "by",
  "for",
  "with",
  "as",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "it",
  "its",
  "this",
  "that",
  "these",
  "those",
  "my",
  "me",
  "i",
  "we",
  "you",
  "your",
]);

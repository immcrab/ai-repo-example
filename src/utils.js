/**
 * utils.js — tiny pure helpers. No side effects, no surprises. 🧼
 *
 * Rule of thumb for this file: if a function needs more than one import, it
 * probably does not belong here. Keep it boring. Boring is good. Boring ships.
 *
 * @module utils
 */

import { MAX_TITLE_LENGTH } from "./constants.js";

/**
 * Throws if a value is not a non-empty string.
 *
 * We validate at the boundary instead of sprinkling `if (!value)` checks
 * everywhere. Fail loudly, fail early, fail once. 🚨
 *
 * @param {unknown} value - The value to validate.
 * @param {string} name - Human-readable field name used in the error message.
 * @returns {void}
 * @throws {TypeError} If `value` is not a non-empty string.
 */
export function assertNonEmptyString(value, name) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new TypeError(`${name} must be a non-empty string.`);
  }
}

/**
 * Removes duplicates while preserving insertion order.
 *
 * `[...new Set(x)]` already does this — but naming it makes call sites read
 * like English, and that is worth three lines. 🗣️
 *
 * @template T
 * @param {T[]} values - Possibly duplicated values.
 * @returns {T[]} A new array with duplicates removed.
 */
export function unique(values) {
  return [...new Set(values)];
}

/**
 * Derives a human-friendly title from the first non-empty line of a body.
 *
 * @param {string} body - The raw note body.
 * @returns {string} A trimmed, length-capped title, or "Untitled note".
 */
export function deriveTitle(body) {
  const firstLine =
    String(body)
      .split("\n")
      .map((line) => line.trim())
      .find((line) => line.length > 0) ?? "";

  if (!firstLine) {
    return "Untitled note";
  }

  return truncate(firstLine, MAX_TITLE_LENGTH);
}

/**
 * Shortens text with an ellipsis, without cutting mid-grapheme on emoji
 * boundaries more than we have to. (We are not perfect. Be nice.) ✂️
 *
 * @param {string} text - Text to shorten.
 * @param {number} [max=80] - Maximum output length, including the ellipsis.
 * @returns {string} The shortened text.
 */
export function truncate(text, max = 80) {
  const value = String(text);
  if (value.length <= max) {
    return value;
  }
  if (max <= 1) {
    return "…".slice(0, Math.max(0, max));
  }
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Turns a string into a URL/file safe slug.
 *
 * @param {string} input - Arbitrary text.
 * @returns {string} A lowercase, dash-separated slug (never empty).
 */
export function slugify(input) {
  const slug = String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return slug || "note";
}

/**
 * Normalizes tag input from either an array or a comma-separated string.
 *
 * Handles the classic `#tag` prefix too, because muscle memory is real. 🏷️
 *
 * @param {string[] | string | undefined | null} tags - Raw tag input.
 * @returns {string[]} Unique, lowercase, trimmed tags.
 */
export function normalizeTags(tags) {
  if (tags == null) {
    return [];
  }

  const list = Array.isArray(tags) ? tags : String(tags).split(",");

  return unique(
    list
      .map((tag) =>
        String(tag)
          .trim()
          .toLowerCase()
          .replace(/^#+/, ""),
      )
      .filter((tag) => tag.length > 0),
  );
}

/**
 * Current timestamp as an ISO-8601 string.
 *
 * Wrapped in a function so tests can stub it later without a mocking library.
 * (Yes, that is a hint to future me. 👋)
 *
 * @returns {string} ISO timestamp, e.g. `2026-12-06T03:48:00.000Z`.
 */
export function nowIso() {
  return new Date().toISOString();
}

// Common pasted zero-width and direction marks alone are not input text.
const VISIBLE_TEXT = /[^\s\u00AD\u061C\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F]/;

export function hasUserText(value) {
  return typeof value === "string" && !value.includes("\0") && VISIBLE_TEXT.test(value);
}

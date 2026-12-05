// Shared by the build/import scripts and (as a copy in src/lib/places.ts) the search API.
const MAP = { "ß": "ss", "ø": "o", "ł": "l", "đ": "d", "æ": "ae", "œ": "oe", "þ": "th", "ð": "d", "ı": "i" };
export function normalizePlace(s) {
  return s
    .toLowerCase()
    .replace(/[ßøłđæœþðı]/g, (c) => MAP[c])
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

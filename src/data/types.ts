// Data contracts for src/data/*.json. Validated at build time by
// tools/validate-data.mjs (npm run check:data, also runs as prebuild).

export interface HistoryItem {
  /** ISO date, YYYY-MM-DD (JST). */
  date: string;
  /** Display label; must start with the date rendered as YYYY.MM.DD. May carry a range suffix (e.g. "〜09.07"). */
  label: string;
  /** Entry text (Japanese, as published). */
  text: string;
  /** Optional related link (https only). X post URLs are the norm. */
  url?: string;
  /** Optional explicit category id; must exist in categories.json. When omitted, the category is inferred from `keys` matching. */
  cat?: string;
}

export interface Category {
  /** Stable id: lowercase slug. "other" is the required fallback. */
  id: string;
  /** Display label (Japanese). */
  label: string;
  /** Keywords matched against HistoryItem.text for inference. */
  keys: string[];
}

#!/usr/bin/env node
// Validates src/data/*.json against the site data schema (see
// src/data/types.ts). Exits non-zero on any violation so builds and CI
// fail before bad data ships. Also checks referential integrity:
// category ids used by the classifier exist, no duplicate entries,
// and local asset references in the data resolve to public/ files.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const err = (m) => errors.push(m);

const history = JSON.parse(readFileSync(join(root, 'src/data/history.json'), 'utf8'));
const categories = JSON.parse(readFileSync(join(root, 'src/data/categories.json'), 'utf8'));

// --- categories schema ---
if (!Array.isArray(categories) || categories.length === 0) err('categories: must be a non-empty array');
const catIds = new Set();
for (const [i, c] of (categories || []).entries()) {
  if (typeof c.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(c.id)) err(`categories[${i}].id: invalid "${c.id}"`);
  if (catIds.has(c.id)) err(`categories[${i}].id: duplicate "${c.id}"`);
  catIds.add(c.id);
  if (typeof c.label !== 'string' || !c.label) err(`categories[${i}].label: required`);
  if (!Array.isArray(c.keys) || c.keys.some((k) => typeof k !== 'string')) err(`categories[${i}].keys: must be string[]`);
}
if (!catIds.has('other')) err('categories: an "other" fallback category is required');

// --- history schema ---
if (!Array.isArray(history) || history.length === 0) err('history: must be a non-empty array');
const seen = new Set();
const DATE_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
for (const [i, it] of (history || []).entries()) {
  const at = `history[${i}]`;
  if (typeof it.date !== 'string' || !DATE_RE.test(it.date)) err(`${at}.date: must be YYYY-MM-DD, got "${it.date}"`);
  const expectedLabel = typeof it.date === 'string' ? it.date.replaceAll('-', '.') : '';
  // Range labels (e.g. "2025.09.07〜2026.03.01") end with the item date instead.
  if (typeof it.label !== 'string' || !(it.label.startsWith(expectedLabel) || it.label.endsWith(expectedLabel))) err(`${at}.label: must start or end with "${expectedLabel}", got "${it.label}"`);
  if (typeof it.text !== 'string' || !it.text.trim()) err(`${at}.text: required`);
  if (it.url !== undefined) {
    if (typeof it.url !== 'string' || !/^https:\/\//.test(it.url)) err(`${at}.url: must be an https URL, got "${it.url}"`);
  }
  if (it.cat !== undefined && !catIds.has(it.cat)) err(`${at}.cat: unknown category "${it.cat}" (not in categories.json)`);
  const key = `${it.date}|${it.text}`;
  if (seen.has(key)) err(`${at}: duplicate entry (${key})`);
  seen.add(key);
  // local asset references (bare filenames) must exist under public/
  for (const v of Object.values(it)) {
    if (typeof v === 'string' && /^[A-Za-z0-9._-]+\.(webp|png|jpe?g|ico|gif|svg)$/.test(v)) {
      if (!existsSync(join(root, 'public', v))) err(`${at}: referenced asset "${v}" not found in public/`);
    }
  }
}

// --- ordering: newest first is NOT required, but dates must be valid real dates ---
for (const [i, it] of (history || []).entries()) {
  const d = new Date(`${it.date}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== it.date) err(`history[${i}].date: not a real calendar date "${it.date}"`);
}

if (errors.length) {
  console.error(`validate-data: ${errors.length} problem(s)`);
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}
console.log(`validate-data: OK (history ${history.length} items, categories ${categories.length})`);

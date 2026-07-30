/* One-off: adds the inline JS-detection flag to every page head, so the
   reveal animations can be scoped to `.js` and the site stays readable when
   scripts fail. Idempotent — safe to re-run. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const TAG = `<script>document.documentElement.className += ' js';</script>`;
const ANCHOR = '<meta name="viewport" content="width=device-width, initial-scale=1">';

let changed = 0;
for (const file of readdirSync(root).filter((f) => f.endsWith('.html'))) {
  const path = join(root, file);
  let src = readFileSync(path, 'utf8');
  if (src.includes(TAG)) { console.log(`${file}: already present`); continue; }
  if (!src.includes(ANCHOR)) { console.log(`${file}: ANCHOR NOT FOUND`); continue; }
  writeFileSync(path, src.replace(ANCHOR, `${ANCHOR}\n${TAG}`));
  changed++;
  console.log(`${file}: added`);
}
console.log(`\n${changed} page(s) updated.`);

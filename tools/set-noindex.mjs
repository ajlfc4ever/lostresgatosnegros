/* Adds (or removes) the "keep this out of Google" meta tag on every page.
   While the site is a preview on a shared link it should not be indexed.

   Hide from search:  node tools/set-noindex.mjs on
   Allow indexing:    node tools/set-noindex.mjs off      <- do this at launch

   Note: robots.txt deliberately ALLOWS crawling. A blocked page can still be
   listed from external links, and a crawler that is blocked never reads the
   noindex tag. Letting it crawl and read `noindex` is what actually keeps the
   page out of the results.
*/
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const TAG = '<meta name="robots" content="noindex, nofollow">';
const ANCHOR = '<meta name="theme-color" content="#14110f">';
const mode = (process.argv[2] || 'on').toLowerCase();

let changed = 0;
for (const file of readdirSync(root).filter((f) => f.endsWith('.html'))) {
  const path = join(root, file);
  const src = readFileSync(path, 'utf8');
  const has = src.includes(TAG);
  let next = src;

  if (mode === 'on' && !has) next = src.replace(ANCHOR, `${ANCHOR}\n${TAG}`);
  else if (mode === 'off' && has) next = src.replace(`\n${TAG}`, '');

  if (next !== src) { writeFileSync(path, next); changed++; console.log(`${file}: noindex ${mode}`); }
  else console.log(`${file}: already ${has ? 'on' : 'off'}`);
}
console.log(`\n${changed} page(s) updated. noindex is ${mode.toUpperCase()}.`);

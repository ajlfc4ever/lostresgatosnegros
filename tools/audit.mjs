/* ============================================================================
   Static audit. Run: node tools/audit.mjs

   Checks, in order:
     1. WCAG AA contrast for every foreground/background pair the stylesheet
        actually uses, including the header scrim composited over a worst case
        pure-white photograph.
     2. Every data-i18n / data-i18n-attr key in the HTML has an English string.
     3. Every English string is actually used by some page.
     4. Every local href / src / srcset target exists on disk.
     5. Every <img> has an alt attribute.
   Exits non-zero if anything fails.
   ========================================================================== */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const pages = readdirSync(root).filter((f) => f.endsWith('.html'));

let failures = 0;
let warnings = 0;
const fail = (msg) => { failures++; console.log(`  FAIL  ${msg}`); };
const warn = (msg) => { warnings++; console.log(`  warn  ${msg}`); };

/* ------------------------------------------------------------- 1. colour -- */

const hex = (h) => {
  const s = h.replace('#', '');
  const n = s.length === 3 ? s.split('').map((c) => c + c).join('') : s;
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
};

const lum = (rgb) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/* alpha-composite `over` (with alpha a) on top of `under` */
const over = (rgb, a, under) => rgb.map((v, i) => Math.round(a * v + (1 - a) * under[i]));

const INK = hex('#14110f');
const CREAM = hex('#faf7f2');
const CREAM_DEEP = hex('#f0e9de');
const ON_DARK = hex('#f6f2ea');
const ON_DARK_MUTED = hex('#c3b9aa');
const ON_CREAM = hex('#201c18');
const ON_CREAM_MUTED = hex('#5b5247');
const GOLD = hex('#c8a96a');
const GOLD_BRIGHT = hex('#e0c489');
const GOLD_INK = hex('#6d5322');
const WHITE = [255, 255, 255];

/* The header sits over photographs. Worst case is a pure-white photograph
   under the weakest part of the scrim the nav actually occupies (82%). */
const SCRIM_MIN = 0.82;
const SCRIM_OVER_WHITE = over(INK, SCRIM_MIN, WHITE);

/* [label, foreground, background, minimum ratio] */
const pairs = [
  ['body text on cream', ON_CREAM, CREAM, 4.5],
  ['muted text on cream', ON_CREAM_MUTED, CREAM, 4.5],
  ['gold accent text on cream', GOLD_INK, CREAM, 4.5],
  ['body text on cream-deep', ON_CREAM, CREAM_DEEP, 4.5],
  ['muted text on cream-deep', ON_CREAM_MUTED, CREAM_DEEP, 4.5],
  ['gold accent text on cream-deep', GOLD_INK, CREAM_DEEP, 4.5],

  ['body text on ink', ON_DARK, INK, 4.5],
  ['muted text on ink', ON_DARK_MUTED, INK, 4.5],
  ['gold accent text on ink', GOLD, INK, 4.5],
  ['bright gold on ink', GOLD_BRIGHT, INK, 4.5],

  ['solid dark button label', ON_DARK, INK, 4.5],
  ['button hover label on gold-ink', WHITE, GOLD_INK, 4.5],
  ['gold button label on gold fill', INK, GOLD, 4.5],
  ['gold button label on bright gold fill', INK, GOLD_BRIGHT, 4.5],
  ['language pill selected', INK, GOLD, 4.5],

  ['header brand over white photo', ON_DARK, SCRIM_OVER_WHITE, 4.5],
  ['header nav over white photo', ON_DARK, SCRIM_OVER_WHITE, 4.5],
  ['header muted nav over white photo', ON_DARK_MUTED, SCRIM_OVER_WHITE, 4.5],
  ['header gold tagline over white photo', GOLD, SCRIM_OVER_WHITE, 4.5],

  /* the gallery tile caption sits on a 62% ink gradient over a white photo */
  ['tile caption over white photo', WHITE, over(INK, 0.62, WHITE), 4.5]
];

console.log('\nContrast (WCAG AA)');
for (const [label, fg, bg, min] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  const line = `${label}: ${r.toFixed(2)}:1 (needs ${min})`;
  if (ok) console.log(`  ok    ${line}`);
  else fail(line);
}

/* ------------------------------------------------------- 2/3. i18n keys -- */

const dict = {};
for (const f of ['i18n-en.js', 'i18n-menu.js']) {
  const p = join(root, 'assets', 'js', f);
  if (!existsSync(p)) continue;
  const window = { LTGN_EN: dict };
  // eslint-disable-next-line no-new-func
  new Function('window', 'Object', readFileSync(p, 'utf8'))(window, Object);
  Object.assign(dict, window.LTGN_EN);
}

const usedKeys = new Set();
const htmlByPage = {};
for (const page of pages) htmlByPage[page] = readFileSync(join(root, page), 'utf8');

console.log('\nTranslation keys');
for (const [page, html] of Object.entries(htmlByPage)) {
  for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) {
    usedKeys.add(m[1]);
    if (!(m[1] in dict)) fail(`${page}: no English for data-i18n="${m[1]}"`);
  }
  for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
    for (const pair of m[1].split(',')) {
      const key = pair.split(':')[1]?.trim();
      if (!key) continue;
      usedKeys.add(key);
      if (!(key in dict)) fail(`${page}: no English for attribute key "${key}"`);
    }
  }
}
console.log(`  ok    ${usedKeys.size} keys used, ${Object.keys(dict).length} defined`);

for (const key of Object.keys(dict)) {
  if (!usedKeys.has(key)) warn(`English key "${key}" is never used`);
}

/* ---------------------------------------------------------- 4/5. assets -- */

console.log('\nLinks, assets and alt text');
const cssFiles = ['assets/css/site.css', 'assets/css/fonts.css'];

function checkRef(page, ref) {
  if (!ref || /^(https?:|mailto:|tel:|#|data:)/.test(ref)) return;
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) return;
  const base = page.startsWith('assets/') ? join(root, dirname(page)) : root;
  if (!existsSync(resolve(base, clean))) fail(`${page}: missing file "${ref}"`);
}

for (const [page, html] of Object.entries(htmlByPage)) {
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) checkRef(page, m[1]);
  for (const m of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) checkRef(page, part.trim().split(/\s+/)[0]);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(m[0])) fail(`${page}: <img> without alt — ${m[0].slice(0, 90)}…`);
  }
}

for (const css of cssFiles) {
  const p = join(root, css);
  if (!existsSync(p)) { fail(`missing stylesheet ${css}`); continue; }
  // Inline SVG data URIs contain their own url(#id) references — drop them
  // before scanning so the filter reference isn't mistaken for a file path.
  const text = readFileSync(p, 'utf8').replace(/url\(["']?data:[^)]*\)/g, '');
  for (const m of text.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) checkRef(css, m[1]);
}
console.log(`  ok    ${pages.length} pages scanned`);

/* -------------------------------------------------------------- summary -- */

console.log(
  `\n${failures ? 'FAILED' : 'PASSED'} — ${failures} failure(s), ${warnings} warning(s)\n`
);
process.exit(failures ? 1 : 0);

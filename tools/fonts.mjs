// Downloads the latin + latin-ext woff2 files for the site's two typefaces and
// writes a self-hosted @font-face stylesheet. Run: node tools/fonts.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const fontDir = join(root, 'assets', 'fonts');
mkdirSync(fontDir, { recursive: true });

const css = readFileSync(join(root, 'tools', 'gfonts.css'), 'utf8');
const KEEP = new Set(['latin', 'latin-ext']);

// Google's stylesheet emits `/* subset */` immediately before each @font-face.
const blocks = [...css.matchAll(/\/\*\s*([a-z-]+)\s*\*\/\s*(@font-face\s*\{[^}]*\})/g)];

const out = [];
const jobs = [];

for (const [, subset, block] of blocks) {
  if (!KEEP.has(subset)) continue;

  const family = /font-family:\s*'([^']+)'/.exec(block)[1];
  const weight = /font-weight:\s*(\d+)/.exec(block)[1];
  const style = /font-style:\s*(\w+)/.exec(block)[1];
  const url = /url\((https:[^)]+\.woff2)\)/.exec(block)[1];
  const range = /unicode-range:\s*([^;]+);/.exec(block)?.[1]?.trim();

  const slug = family.toLowerCase().replace(/\s+/g, '-');
  const file = `${slug}-${weight}${style === 'italic' ? 'i' : ''}-${subset}.woff2`;

  jobs.push(
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} for ${file}`);
        return r.arrayBuffer();
      })
      .then((b) => writeFileSync(join(fontDir, file), Buffer.from(b)))
  );

  out.push(
    `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};` +
      `font-display:swap;src:url('../fonts/${file}') format('woff2');` +
      (range ? `unicode-range:${range};` : '') +
      `}`
  );
}

await Promise.all(jobs);
mkdirSync(join(root, 'assets', 'css'), { recursive: true });
writeFileSync(join(root, 'assets', 'css', 'fonts.css'), out.join('\n') + '\n');
console.log(`Saved ${jobs.length} woff2 files and assets/css/fonts.css`);

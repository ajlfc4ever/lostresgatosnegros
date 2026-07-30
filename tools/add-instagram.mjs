/* Inserts the Instagram band immediately above the footer on the home page and
   the gallery, from one definition so the two can't drift apart.
   Idempotent — safe to re-run. Run: node tools/add-instagram.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const IG = 'https://www.instagram.com/lostresgatosnegros_postres/';

/* Each tile is a link, so it needs its own accessible name. The Spanish sits in
   the markup (the site must work with scripts off) and the English comes from
   the gallery keys that already exist — no new translations, no duplication. */
const shots = [
  ['truffles-gold', 600, 800, 'gal.truffles.a',
   'Bandejas de trufas artesanales en azul turquesa rematadas con hoja de oro comestible, junto a trufas espolvoreadas con cacao, todas en capacillos de papel.'],
  ['hero-cake', 800, 1067, 'gal.mia.a',
   'Torta de bautizo cubierta en buttercream rosa pálido, coronada por una guirnalda de paniculata blanca, con el nombre «Mia» en letras doradas y una cruz dorada al frente.'],
  ['marzipan', 500, 375, 'gal.marzipan.a',
   'Caja de frutitas de mazapán moldeadas a mano en forma de calabazas, manzanas y peras, junto a bolitas blancas decoradas con flores de azúcar y hoja de oro.'],
  ['shots', 500, 607, 'gal.shots.a',
   'Shots de cheesecake en vasitos de cristal, con base de galleta, crema y compota de frutos rojos, servidos sobre una bandeja dorada con cristales.'],
  ['pavlovas', 500, 667, 'gal.pavlovas.a',
   'Bandeja de mini pavlovas de merengue, cada una con ganache de chocolate y una fresa laminada encima.'],
  ['coconut', 500, 667, 'gal.coconut.a',
   'Bandeja llena de trufas de coco rebozadas en coco rallado, colocadas en capacillos rosa fucsia.']
];

const GLYPH =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
  '<rect x="3" y="3" width="18" height="18" rx="5"></rect>' +
  '<circle cx="12" cy="12" r="4"></circle>' +
  '<circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"></circle></svg>';

const tiles = shots
  .map(([name, w, h, key, es]) => `        <li>
          <a class="ig-tile" data-instagram href="${IG}" target="_blank" rel="noopener"
             data-i18n-attr="aria-label:${key}" aria-label="${es}">
            <picture><source srcset="assets/img/${name}-sm.webp" type="image/webp">
              <img src="assets/img/${name}-sm.jpg" width="${w}" height="${h}" loading="lazy" decoding="async" alt=""></picture>
            ${GLYPH}
          </a>
        </li>`)
  .join('\n');

const BAND = `
  <!-- ========================================================== instagram -->
  <section class="section section--dark section--tight" aria-labelledby="ig-title">
    <div class="shell">
      <div class="head head--centre reveal">
        <span class="eyebrow">Instagram</span>
        <h2 class="section-title" id="ig-title" data-i18n="ig.title">Lo más reciente, <em>primero en Instagram</em></h2>
        <p class="lede" data-i18n="ig.lede">
          Cada pedido que sale de la cocina termina ahí. Síguenos para ver lo
          último antes que nadie.
        </p>
        <a class="ig-handle" data-instagram href="${IG}" target="_blank" rel="noopener">@lostresgatosnegros_postres</a>
      </div>

      <ul class="ig-grid">
${tiles}
      </ul>

      <div class="btn-row" style="justify-content:center">
        <a class="btn btn--solid-gold" data-instagram href="${IG}" target="_blank" rel="noopener" data-i18n="ig.cta">Seguir en Instagram</a>
      </div>
    </div>
  </section>
`;

const MARK = '<!-- ========================================================== instagram -->';

let changed = 0;
for (const file of ['index.html', 'galeria.html']) {
  const path = join(root, file);
  const src = readFileSync(path, 'utf8');
  if (src.includes(MARK)) { console.log(`${file}: already present`); continue; }
  if (!src.includes('</main>')) { console.log(`${file}: no </main> found`); continue; }
  writeFileSync(path, src.replace('</main>', `${BAND}\n</main>`));
  changed++;
  console.log(`${file}: Instagram band added`);
}

/* the gallery already closed on a dark call to action; move it to the cream
   tone so the new dark band doesn't butt straight into it */
const galPath = join(root, 'galeria.html');
const gal = readFileSync(galPath, 'utf8');
const retoned = gal.replace(
  '<section class="section section--dark section--tight">\n    <div class="shell shell--narrow" style="text-align:center">',
  '<section class="section section--deep section--tight">\n    <div class="shell shell--narrow" style="text-align:center">'
);
if (retoned !== gal) {
  writeFileSync(galPath, retoned);
  console.log('galeria.html: closing call to action switched to the cream tone');
}

console.log(`\n${changed} page(s) updated.`);

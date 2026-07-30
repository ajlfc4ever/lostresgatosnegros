# Los Tres Gatos Negros — website

A six-page bilingual (Spanish / English) site for **Los Tres Gatos Negros**,
*postres y bocaditos* — Guayaquil and Daule, Ecuador.

Plain HTML, CSS and JavaScript. No build step, no framework, no dependencies.
Open it, host it anywhere, move it to a custom domain whenever she's ready.

---

## The link to send her

**<https://ajlfc4ever.github.io/lostresgatosnegros/>**

Hosted on GitHub Pages from the `main` branch of
`ajlfc4ever/lostresgatosnegros`. Every page works, every link is clickable, and
it opens on any phone anywhere — no domain needed.

The repository is **public** (free GitHub Pages requires it), so anyone with the
link can open the site. While it's a preview, every page carries
`<meta name="robots" content="noindex, nofollow">`, so it will not show up in
Google. It is unlisted, not secret.

To take it down entirely:

```bash
gh repo delete ajlfc4ever/lostresgatosnegros --yes
```

### Updating the live site

Push to `main` and Pages rebuilds in about a minute:

```bash
git add -A && git commit -m "..." && git push
```

### Look at it locally instead

```bash
node tools/serve.mjs
```

Then open <http://localhost:8097>.

You can also just double-click `index.html` — everything works from `file://`
except the language memory between pages (browsers block `localStorage` on
`file://`). Use the server for a true preview.

---

## THE ONE THING TO CHANGE

Everything is wired except her phone number, which I don't have.

Open **`assets/js/config.js`** and replace the placeholder:

```js
whatsapp: '593000000000',        // <- her real number
whatsappDisplay: '',             // <- optional, e.g. '+593 98 765 4321'
```

The format is country code + number without the leading zero, digits only:

| She gives you | You write     |
| ------------- | ------------- |
| 0999 123 456  | `593999123456`|

That single line switches on every WhatsApp button on every page, the floating
button, the footer links, and the enquiry form. Nothing else needs touching.
`593000000000` is a deliberate placeholder that cannot ring anybody, and the
site logs a console warning while it's still in place.

The same file also holds her Instagram handle, the Canva catalogue link, an
optional e-mail address (leave it empty and the "send by e-mail" button removes
itself), and the greeting line that starts every WhatsApp message.

---

## The pages

| File            | Page                                                        |
| --------------- | ----------------------------------------------------------- |
| `index.html`    | Inicio — hero, the house, three categories, occasions, process |
| `tortas.html`   | Tortas de autor — the sponge/filling/covering builder, finishes, occasions |
| `mesa.html`     | Mesa dulce y salada — the full priced menu, 47 items         |
| `galeria.html`  | Galería — 20 photographs, filterable, with a lightbox        |
| `nosotros.html` | Nosotros — the story, the promises, corporate                |
| `contacto.html` | Contacto — enquiry form and direct contact details           |

## How the two languages work

Spanish is written directly into the HTML, so **with JavaScript switched off the
site is still a complete Spanish site**. English is layered on top from
`assets/js/i18n-en.js` (plus `i18n-menu.js` for the menu, which is generated).

Switching back to Spanish restores the original markup captured on page load, so
Spanish is never duplicated in two places and can't drift.

The switch updates `<html lang>`, the `<title>`, the meta description, every
`alt` text and every `aria-label`, and announces the change to screen readers.
The choice is remembered across pages.

## The enquiry form

There's no backend and nothing is stored. The form validates, then assembles a
tidy message and hands it to WhatsApp (or e-mail, if you set one) for the
visitor to send themselves. It works identically on a local file, on a preview
link and on a real domain — nothing to configure later.

---

## Changing the menu or the prices

`tools/menu-data.mjs` is the single source of truth for all 68 menu items — the
Spanish name, the English name and the price. Edit it, then:

```bash
node tools/build-menu.mjs
```

That rewrites the menu markup inside `mesa.html` and `tortas.html` and
regenerates the English strings, so the two can never fall out of step.

## Changing the photographs

Originals live in `assets/img/raw/`. To re-cut every web image:

```bash
pwsh tools/build-assets.ps1
```

Requires ImageMagick. It produces a full-size and a half-size copy of each photo
in both JPEG and WebP, and **strips EXIF — including any GPS coordinates her
phone recorded**, which matters given these were taken at home.

To swap a photo, drop the new file into `assets/img/raw/`, point the matching
row of the `$photos` table at it, and re-run.

## Checking nothing is broken

```bash
node tools/audit.mjs
```

Verifies, and fails loudly if any of it breaks:

- **WCAG AA contrast** for all 20 colour pairs the stylesheet actually uses,
  including the header text composited over a worst-case pure-white photograph
- every `data-i18n` key has an English string, and no English string is orphaned
- every local link, image, font and stylesheet reference exists on disk
- every `<img>` has an `alt` attribute

Currently: **20/20 contrast pairs pass, 355/355 translation keys matched, 0
missing files, 0 images without alt text.**

---

## Moving it to a custom domain later

It's a folder of static files, so any host works. The easiest path:

1. Put the folder in a Git repository.
2. Connect it to Netlify, Cloudflare Pages or GitHub Pages — no build command,
   publish directory is the repository root.
3. Add her domain in the host's DNS settings.

Nothing in the site assumes a domain, an absolute URL, or a server. All links
are relative.

On GitHub Pages specifically: add the domain under Settings → Pages → Custom
domain, then point the DNS at GitHub. Nothing in the site has to change.

**At launch, let Google see it again:**

```bash
node tools/set-noindex.mjs off
```

Also worth adding then: an Open Graph image so the link previews nicely when
she shares it on WhatsApp, and a Google Business Profile.

---

## Things she should confirm before this goes live

I built the copy from her Instagram bio and her Canva catalogue. These parts are
a first draft written to sound right, not facts I could verify:

- **Prices.** Taken verbatim from her catalogue. The menu page already carries a
  line saying prices should be confirmed when ordering.
- **The four-step ordering process** on the home page, and the four promises on
  the *Nosotros* page (made to order, honest quantities, price in writing, on
  time). They're reasonable and flattering, but they are commitments — she
  should agree to them or reword them.
- **"We take a limited number of events per date."** Only true if it's true.
- **Delivery.** Her bio says Guayaquil and Daule; the site says the same.
- **Photographs of identifiable people** — the wedding couple, the reveal
  couple, and the hospital corporate event. They're from the catalogue she
  shares publicly, but a website is a different context. Worth her checking the
  people in them are happy before it goes to a real domain.

Her hand-drawn logo is used as-is in the footer and on the *Nosotros* page. In
the header the three-cats mark is paired with the name set in Cormorant
Garamond, which reads more like a luxury house than the original marker
lettering — her call whether she prefers that or the original everywhere.

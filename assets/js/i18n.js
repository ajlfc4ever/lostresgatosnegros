/* ============================================================================
   Los Tres Gatos Negros — language switching
   ----------------------------------------------------------------------------
   Spanish is written directly into the HTML, so with JavaScript switched off
   the site is a complete Spanish site. English is layered on top from
   i18n-en.js. Switching back to Spanish restores the original markup that was
   captured on load, so Spanish is never duplicated in two places.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'ltgn-lang';
  var EN = window.LTGN_EN || {};
  var original = new Map();
  var current = 'es';

  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  /* "placeholder:key, aria-label:other" -> [["placeholder","key"], ...] */
  function parseAttrSpec(spec) {
    return spec.split(',').map(function (pair) {
      var bits = pair.split(':');
      return [bits[0].trim(), (bits[1] || '').trim()];
    }).filter(function (p) { return p[0] && p[1]; });
  }

  function capture() {
    all('[data-i18n]').forEach(function (el) {
      var rec = original.get(el) || {};
      rec.html = el.innerHTML;
      original.set(el, rec);
    });

    all('[data-i18n-attr]').forEach(function (el) {
      var rec = original.get(el) || {};
      rec.attrs = {};
      parseAttrSpec(el.getAttribute('data-i18n-attr')).forEach(function (p) {
        rec.attrs[p[0]] = el.getAttribute(p[0]);
      });
      original.set(el, rec);
    });
  }

  function apply(lang) {
    var toEnglish = lang === 'en';

    all('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var rec = original.get(el);
      if (toEnglish && Object.prototype.hasOwnProperty.call(EN, key)) {
        el.innerHTML = EN[key];
      } else if (rec && typeof rec.html === 'string') {
        el.innerHTML = rec.html;
      }
    });

    all('[data-i18n-attr]').forEach(function (el) {
      var rec = original.get(el) || {};
      parseAttrSpec(el.getAttribute('data-i18n-attr')).forEach(function (p) {
        var attr = p[0], key = p[1];
        if (toEnglish && Object.prototype.hasOwnProperty.call(EN, key)) {
          el.setAttribute(attr, EN[key]);
        } else if (rec.attrs && typeof rec.attrs[attr] === 'string') {
          el.setAttribute(attr, rec.attrs[attr]);
        }
      });
    });

    document.documentElement.lang = toEnglish ? 'en' : 'es';
    current = toEnglish ? 'en' : 'es';

    all('[data-lang-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-btn') === current));
    });

    var live = document.getElementById('lang-announce');
    if (live) live.textContent = toEnglish ? 'Language set to English.' : 'Idioma cambiado a español.';

    document.dispatchEvent(new CustomEvent('ltgn:langchange', { detail: { lang: current } }));
  }

  function stored() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function remember(lang) {
    try { window.localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }
  }

  function init() {
    capture();

    all('[data-lang-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var lang = btn.getAttribute('data-lang-btn');
        if (lang === current) return;
        remember(lang);
        apply(lang);
      });
    });

    var saved = stored();
    if (saved === 'en') apply('en');
    else apply('es');
  }

  window.LTGN_I18N = { apply: apply, get lang() { return current; } };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ============================================================================
   Los Tres Gatos Negros — behaviour
   Header, mobile navigation, scroll reveals, gallery lightbox and the
   enquiry form (which composes a WhatsApp or e-mail message: no backend).
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.LTGN || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* -------------------------------------------------------------- WhatsApp */

  function waLink(message) {
    var num = (CFG.whatsapp || '').replace(/\D/g, '');
    if (!num) return 'contacto.html#contacto-form';
    var url = 'https://wa.me/' + num;
    if (message) url += '?text=' + encodeURIComponent(message);
    return url;
  }

  function greeting() {
    var lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    return (CFG.waGreeting && CFG.waGreeting[lang]) || '';
  }

  /* Any <a data-wa> becomes a WhatsApp link with the standard greeting. */
  function hydrateWhatsApp() {
    $$('[data-wa]').forEach(function (a) {
      a.setAttribute('href', waLink(greeting()));
      if (a.hasAttribute('data-wa-external')) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
    });

    $$('[data-instagram]').forEach(function (a) {
      if (CFG.instagram) a.setAttribute('href', 'https://www.instagram.com/' + CFG.instagram + '/');
    });

    $$('[data-catalogue]').forEach(function (a) {
      if (CFG.catalogue) a.setAttribute('href', CFG.catalogue);
    });

    $$('[data-wa-display]').forEach(function (el) {
      if (CFG.whatsappDisplay) el.textContent = CFG.whatsappDisplay;
      else el.closest('[data-wa-display-wrap]') ? el.closest('[data-wa-display-wrap]').remove() : null;
    });

    if (CFG.isPlaceholderNumber && CFG.isPlaceholderNumber()) {
      console.warn(
        '[Los Tres Gatos Negros] WhatsApp number is still the placeholder. ' +
        'Edit assets/js/config.js -> whatsapp to switch every button on.'
      );
    }
  }

  /* ------------------------------------------------------------ the header */

  function initHeader() {
    var header = $('.header');
    if (!header) return;
    var stuck = false;

    function onScroll() {
      var should = window.scrollY > 40;
      if (should !== stuck) {
        stuck = should;
        header.classList.toggle('is-stuck', stuck);
      }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------- mobile navigation  */

  function initNav() {
    var burger = $('.burger');
    var nav = $('.nav');
    if (!burger || !nav) return;

    var lastFocus = null;

    function open() {
      lastFocus = document.activeElement;
      nav.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      var first = $('a', nav);
      if (first) first.focus();
    }

    function close(restore) {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (restore !== false && lastFocus) lastFocus.focus();
    }

    burger.addEventListener('click', function () {
      if (burger.getAttribute('aria-expanded') === 'true') close();
      else open();
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) close(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (burger.getAttribute('aria-expanded') === 'true') close();
    });

    /* keep tab focus inside the open drawer */
    nav.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !nav.classList.contains('is-open')) return;
      var items = $$('a, button', nav).filter(function (el) { return el.offsetParent !== null; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    /* if the viewport grows back to desktop, undo the drawer state */
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (m) {
      if (m.matches && burger.getAttribute('aria-expanded') === 'true') close(false);
    });
  }

  /* -------------------------------------------------------- scroll reveals */

  function initReveals() {
    var items = $$('.reveal, .reveal-img');
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* -------------------------------------------------------------- lightbox */

  function initLightbox() {
    var tiles = $$('.tile[data-full]');
    if (!tiles.length) return;

    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.hidden = false;
    box.innerHTML =
      '<div class="lightbox__bar">' +
        '<button type="button" class="lightbox__close" data-close aria-label="Cerrar">&#10005;</button>' +
      '</div>' +
      '<div class="lightbox__stage"><img alt=""></div>' +
      '<div class="lightbox__foot">' +
        '<button type="button" class="lightbox__nav" data-prev aria-label="Anterior">&#8592;</button>' +
        '<p class="lightbox__caption"></p>' +
        '<button type="button" class="lightbox__nav" data-next aria-label="Siguiente">&#8594;</button>' +
      '</div>';
    document.body.appendChild(box);

    var img = $('img', box);
    var caption = $('.lightbox__caption', box);
    var closeBtn = $('[data-close]', box);
    var index = 0;
    var lastFocus = null;
    /* Only the tiles the gallery filter is currently showing, so the arrows
       never walk into a hidden image. Recomputed each time the box opens. */
    var active = tiles;

    function visibleTiles() {
      var shown = tiles.filter(function (t) {
        var fig = t.closest('figure');
        return !fig || !fig.hidden;
      });
      return shown.length ? shown : tiles;
    }

    function labels() {
      var en = document.documentElement.lang === 'en';
      return {
        close: en ? 'Close' : 'Cerrar',
        prev: en ? 'Previous' : 'Anterior',
        next: en ? 'Next' : 'Siguiente',
        dialog: en ? 'Gallery' : 'Galería'
      };
    }

    function syncLabels() {
      var l = labels();
      closeBtn.setAttribute('aria-label', l.close);
      $('[data-prev]', box).setAttribute('aria-label', l.prev);
      $('[data-next]', box).setAttribute('aria-label', l.next);
      box.setAttribute('aria-label', l.dialog);
    }

    function show(i) {
      index = (i + active.length) % active.length;
      var tile = active[index];
      img.setAttribute('src', tile.getAttribute('data-full'));
      var alt = tile.getAttribute('data-alt') || '';
      img.setAttribute('alt', alt);
      caption.textContent = tile.getAttribute('data-caption') || alt;
    }

    function open(tile) {
      lastFocus = document.activeElement;
      active = visibleTiles();
      var i = active.indexOf(tile);
      syncLabels();
      show(i < 0 ? 0 : i);
      box.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      box.classList.remove('is-open');
      document.body.style.overflow = '';
      img.removeAttribute('src');
      if (lastFocus) lastFocus.focus();
    }

    tiles.forEach(function (tile) {
      tile.addEventListener('click', function () { open(tile); });
    });

    closeBtn.addEventListener('click', close);
    $('[data-prev]', box).addEventListener('click', function () { show(index - 1); });
    $('[data-next]', box).addEventListener('click', function () { show(index + 1); });

    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.classList.contains('lightbox__stage')) close();
    });

    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
      else if (e.key === 'Tab') {
        var items = $$('button', box);
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    document.addEventListener('ltgn:langchange', syncLabels);
  }

  /* -------------------------------------------------------- gallery filter */

  function initGalleryFilter() {
    var buttons = $$('[data-filter]');
    var gallery = $('#gallery');
    if (!buttons.length || !gallery) return;

    var figures = $$('figure', gallery);
    var count = $('#gallery-count');

    function announce(shown) {
      if (!count) return;
      count.textContent = document.documentElement.lang === 'en'
        ? shown + (shown === 1 ? ' photograph shown.' : ' photographs shown.')
        : shown + (shown === 1 ? ' fotografía visible.' : ' fotografías visibles.');
    }

    function applyFilter(cat) {
      var shown = 0;
      figures.forEach(function (fig) {
        var cats = (fig.getAttribute('data-cat') || '').split(/\s+/);
        var match = cat === 'all' || cats.indexOf(cat) !== -1;
        fig.hidden = !match;
        if (match) shown++;
      });
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === cat));
      });
      announce(shown);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter'));
      });
    });

    announce(figures.length);
  }

  /* ------------------------------------------------------------------ form */

  function initForm() {
    var form = $('#contacto-form');
    if (!form) return;

    var status = $('#form-status');

    function t(es, en) { return document.documentElement.lang === 'en' ? en : es; }

    function labelFor(field) {
      var lbl = form.querySelector('label[for="' + field.id + '"]');
      if (!lbl) return field.name;
      return lbl.textContent.replace('*', '').trim();
    }

    function setError(field, message) {
      var slot = document.getElementById(field.id + '-error');
      if (slot) slot.textContent = message || '';
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }

    function validate() {
      var firstBad = null;
      $$('[required]', form).forEach(function (field) {
        var value = (field.value || '').trim();
        var bad = !value;
        if (!bad && field.type === 'email') {
          bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
        }
        setError(field, bad
          ? t('Por favor completa este campo.', 'Please complete this field.')
          : '');
        if (bad && !firstBad) firstBad = field;
      });
      return firstBad;
    }

    /* Turns the form into a tidy, readable message. */
    function compose() {
      var lines = [greeting(), ''];
      $$('[name]', form).forEach(function (field) {
        var value = (field.value || '').trim();
        if (!value) return;
        lines.push(labelFor(field) + ': ' + value);
      });
      return lines.join('\n');
    }

    function send(channel) {
      var bad = validate();
      if (bad) {
        status.textContent = t(
          'Revisa los campos marcados antes de enviar.',
          'Please check the highlighted fields before sending.'
        );
        bad.focus();
        return;
      }

      var message = compose();

      if (channel === 'email') {
        var subject = t('Consulta desde el sitio web', 'Enquiry from the website');
        window.location.href =
          'mailto:' + encodeURIComponent(CFG.email || '') +
          '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(message);
        status.textContent = t(
          'Abriendo tu programa de correo…',
          'Opening your e-mail app…'
        );
        return;
      }

      window.open(waLink(message), '_blank', 'noopener');
      status.textContent = t(
        'Abriendo WhatsApp con tu consulta lista para enviar.',
        'Opening WhatsApp with your enquiry ready to send.'
      );
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      send('whatsapp');
    });

    var emailBtn = $('[data-send-email]', form);
    if (emailBtn) {
      if (!CFG.email) emailBtn.remove();
      else emailBtn.addEventListener('click', function () { send('email'); });
    }

    /* clear an error as soon as the visitor fixes it */
    $$('[required]', form).forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true' && (field.value || '').trim()) {
          setError(field, '');
        }
      });
    });
  }

  /* ------------------------------------------------------------------ misc */

  function initYear() {
    $$('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* Each feature is isolated: if one throws on some browser, the rest of the
     site still works. Reveals go first so a later failure can never leave the
     page sitting at opacity 0. */
  function boot() {
    [
      ['reveals', initReveals],
      ['whatsapp', hydrateWhatsApp],
      ['header', initHeader],
      ['nav', initNav],
      ['gallery filter', initGalleryFilter],
      ['lightbox', initLightbox],
      ['form', initForm],
      ['year', initYear]
    ].forEach(function (pair) {
      try {
        pair[1]();
      } catch (err) {
        console.error('[Los Tres Gatos Negros] ' + pair[0] + ' failed to start:', err);
      }
    });

    document.addEventListener('ltgn:langchange', function () {
      try { hydrateWhatsApp(); } catch (err) { console.error(err); }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

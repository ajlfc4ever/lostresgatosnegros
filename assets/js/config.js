/* ============================================================================
   Los Tres Gatos Negros — site configuration
   ----------------------------------------------------------------------------
   THIS IS THE ONLY FILE YOU NEED TO EDIT to put the site live with real
   contact details. Everything else reads from here.
   ========================================================================== */

window.LTGN = {
  /* WhatsApp number in full international form, digits only, no + or spaces.
     Ecuador mobiles are 593 followed by the 9 digit number without its
     leading 0.  e.g.  0999 123 456  ->  593999123456
     ------------------------------------------------------------------
     593000000000 is a deliberate placeholder and cannot ring anybody.
     Replace it and the whole site wires itself up.                      */
  whatsapp: '593000000000',

  /* How the number is printed on the page. Leave '' to hide it. */
  whatsappDisplay: '',

  instagram: 'lostresgatosnegros_postres',

  /* Optional. Leave '' and the e-mail fallback button hides itself. */
  email: '',

  /* Her public Canva catalogue. */
  catalogue: 'https://bit.ly/los-tres-gatos-negros',

  /* Used in the footer and the delivery copy. */
  cities: ['Guayaquil', 'Daule'],

  /* Prefilled first line of every WhatsApp message, per language. */
  waGreeting: {
    es: 'Hola Los Tres Gatos Negros, escribo desde su sitio web.',
    en: 'Hello Los Tres Gatos Negros, I am writing from your website.'
  }
};

window.LTGN.isPlaceholderNumber = function () {
  return !window.LTGN.whatsapp || /^5930{6,}/.test(window.LTGN.whatsapp);
};

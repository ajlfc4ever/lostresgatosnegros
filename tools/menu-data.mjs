/* ============================================================================
   THE MENU — single source of truth.
   Taken verbatim from Los Tres Gatos Negros' own catalogue ("Nuestros
   Productos", 9 pages). Prices are hers, per unit, in US dollars.

   Edit here, then run:  node tools/build-menu.mjs
   That rewrites the menu markup inside mesa.html and tortas.html and
   regenerates assets/js/i18n-menu.js. Nothing else needs touching.

   Where a name has no honest English equivalent (huevitos faldiqueros,
   masa de novia, copa mexicana) the Spanish is deliberately kept in both
   languages rather than invented.
   ========================================================================== */

export const groups = [
  {
    id: 'sal-hojaldre',
    section: 'sal',
    es: 'Bocaditos de sal · Hojaldre',
    en: 'Savoury bites · Puff pastry',
    priceEs: '$0,46 / unidad',
    priceEn: '$0.46 each',
    items: [
      ['Deditos de queso', 'Cheese pastry fingers'],
      ['Deditos de chorizo', 'Chorizo pastry fingers'],
      ['Mini empanadas de pollo al horno', 'Baked mini chicken empanadas'],
      ['Mini empanadas de carne al horno', 'Baked mini beef empanadas'],
      ['Mini volovanes de pollo', 'Mini chicken vol-au-vents'],
      ['Mini volovanes de pizza', 'Mini pizza vol-au-vents']
    ]
  },
  {
    id: 'sal-variados',
    section: 'sal',
    es: 'Bocaditos de sal · Variados',
    en: 'Savoury bites · Assorted',
    priceEs: '$0,66 / unidad',
    priceEn: '$0.66 each',
    items: [
      ['Mini empanadas de queso', 'Mini cheese empanadas'],
      ['Mini empanadas de carne', 'Mini beef empanadas'],
      ['Mini empanadas de pollo', 'Mini chicken empanadas'],
      ['Mini tartaletas de pollo', 'Mini chicken tartlets'],
      ['Mini tartaletas de maíz y tocino', 'Mini corn and bacon tartlets'],
      ['Mini sándwiches de atún', 'Mini tuna sandwiches'],
      ['Mini sándwiches de jamón y queso', 'Mini ham and cheese sandwiches'],
      ['Mini hamburguesas', 'Mini burgers'],
      ['Mini hot dogs', 'Mini hot dogs']
    ]
  },
  {
    id: 'dulce-shots',
    section: 'dulce',
    es: 'Bocaditos de dulce · Shots',
    en: 'Sweet bites · Dessert shots',
    priceEs: '$1,00 / unidad',
    priceEn: '$1.00 each',
    items: [
      ['Tiramisù', 'Tiramisù'],
      ['Cheesecake', 'Cheesecake'],
      ['Pie de limón', 'Lemon pie'],
      ['Mousse de chocolate', 'Chocolate mousse']
    ]
  },
  {
    id: 'dulce-tradicionales',
    section: 'dulce',
    es: 'Bocaditos de dulce · Tradicionales',
    en: 'Sweet bites · Traditional',
    priceEs: '$0,36 / unidad',
    priceEn: '$0.36 each',
    items: [
      ['Mini suspiros', 'Mini meringues'],
      ['Mini alfajores', 'Mini alfajores'],
      ['Mini galletas choco chips', 'Mini chocolate chip cookies'],
      ['Huevitos faldiqueros', 'Huevitos faldiqueros'],
      ['Frutitas de mazapán', 'Marzipan fruits'],
      ['Bolitas de leche', 'Milk fudge truffles']
    ]
  },
  {
    id: 'dulce-tradicionales-2',
    section: 'dulce',
    es: 'Bocaditos de dulce · Tradicionales II',
    en: 'Sweet bites · Traditional II',
    priceEs: '$0,40 / unidad',
    priceEn: '$0.40 each',
    items: [
      ['Mini brownies', 'Mini brownies'],
      ['Bolitas de nuez', 'Walnut truffles'],
      ['Trufas de coco', 'Coconut truffles'],
      ['Trufas de chocolate', 'Chocolate truffles'],
      ['Mini caracoles rellenos de manjar', 'Mini pastry horns filled with dulce de leche'],
      ['Mini pavlovas con manjar', 'Mini pavlovas with dulce de leche'],
      ['Mini alfajores de chocolate', 'Mini chocolate alfajores']
    ]
  },
  {
    id: 'enteros-dulces',
    section: 'enteros',
    es: 'Productos enteros · Dulces',
    en: 'Whole desserts · Sweet',
    priceEs: 'Precio por encargo',
    priceEn: 'Priced on enquiry',
    items: [
      ['Dulce de 3 leches', 'Tres leches cake'],
      ['Dulce de 3 leches de chocolate', 'Chocolate tres leches'],
      ['Cheesecake de frutos rojos', 'Red berry cheesecake'],
      ['Cheesecake de frutos tropicales', 'Tropical fruit cheesecake'],
      ['Pavlova', 'Pavlova'],
      ['Tiramisù', 'Tiramisù'],
      ['Brazo gitano', 'Rolled sponge cake'],
      ['Torta Selva Negra', 'Black Forest cake'],
      ['Torta Lemon Blueberry', 'Lemon and blueberry cake'],
      ['Short cakes', 'Short cakes'],
      ['Mini cakes', 'Mini cakes']
    ]
  },
  {
    id: 'enteros-salados',
    section: 'enteros',
    es: 'Productos enteros · Salados',
    en: 'Whole dishes · Savoury',
    priceEs: 'Precio por encargo',
    priceEn: 'Priced on enquiry',
    items: [
      ['Copa Mexicana', 'Copa Mexicana'],
      ['Lasagna', 'Lasagne'],
      ['Papas gratinadas cheddar-bacon', 'Cheddar and bacon potato gratin'],
      ['Tablas de charcutería', 'Charcuterie boards']
    ]
  }
];

/* The three choices that build a custom cake. */
export const cake = [
  {
    id: 'masas',
    es: 'Masas disponibles',
    en: 'Sponges',
    items: [
      ['Vainilla', 'Vanilla'],
      ['Vainilla con nueces', 'Vanilla and walnut'],
      ['Vainilla con chispas', 'Vanilla and chocolate chip'],
      ['Red Velvet', 'Red velvet'],
      ['Chocolate', 'Chocolate'],
      ['Naranja', 'Orange'],
      ['Banana', 'Banana'],
      ['Coco', 'Coconut'],
      ['Limón', 'Lemon'],
      ['Limón & arándanos', 'Lemon and blueberry'],
      ['Masa de novia', 'Masa de novia']
    ]
  },
  {
    id: 'rellenos',
    es: 'Rellenos',
    en: 'Fillings',
    items: [
      ['Dulce de leche', 'Dulce de leche'],
      ['Crema de avellanas', 'Hazelnut cream'],
      ['Ganache', 'Ganache'],
      ['Crema pastelera', 'Crème pâtissière'],
      ['Mermelada de frutas', 'Fruit preserve']
    ]
  },
  {
    id: 'coberturas',
    es: 'Coberturas',
    en: 'Coverings',
    items: [
      ['Ganache', 'Ganache'],
      ['Buttercream ganache', 'Buttercream ganache'],
      ['Italian Buttercream', 'Italian buttercream'],
      ['American Buttercream', 'American buttercream'],
      ['Frosting', 'Frosting']
    ]
  }
];

/*
 * Drawing for the pizzeria: pizzas, salads and desserts.
 *
 * Everything is drawn in "unit" coordinates with (0, 0) at the middle of
 * the dish. A pizza or a salad bowl (seen from above) is about 1.2 units
 * across. A dessert (seen from the side) stands about 1.5 units tall.
 * y grows downwards. Toppings store their position in the same units, so
 * a dish can be drawn at any size.
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const RAINBOW = ['#ff5d73', '#ff9f43', '#ffd23f', '#5cc96b', '#4d96ff', '#9b6bff'];
  const OUTLINE = 'rgba(80,40,20,0.3)';

  // ---------- choices ----------

  const DISHES = [
    { id: 'pizza', label: 'Pizza', many: 'Pizzas', icon: '🍕' },
    { id: 'salad', label: 'Salad', many: 'Salads', icon: '🥗' },
    { id: 'dessert', label: 'Dessert', many: 'Desserts', icon: '🍨' },
    { id: 'drink', label: 'Drink', many: 'Drinks', icon: '🥤' },
  ];

  // rim: how much of the pizza is crust.
  const CRUSTS = [
    { id: 'thin', label: 'Thin', color: '#ecbd72', rim: 0.08 },
    { id: 'thick', label: 'Thick', color: '#e9b260', rim: 0.17 },
    { id: 'stuffed', label: 'Stuffed', color: '#eab565', rim: 0.15, stuffed: true },
    { id: 'wheat', label: 'Whole wheat', color: '#bd8550', rim: 0.11, flecks: true },
  ];

  const SHAPES = [
    { id: 'round', label: 'Round' },
    { id: 'square', label: 'Square' },
    { id: 'heart', label: 'Heart' },
    { id: 'calzone', label: 'Calzone' },
  ];

  // Colors for writing letters on a pizza.
  const INKS = [
    { id: 'tomato', label: 'Tomato', color: '#c8321f' },
    { id: 'pesto', label: 'Pesto', color: '#3f8a2a' },
    { id: 'cheese', label: 'Cheese', color: '#f6c93c' },
    { id: 'bbq', label: 'BBQ', color: '#6b2614' },
    { id: 'cream', label: 'Cream', color: '#fffaf0' },
  ];

  const SAUCES = [
    { id: 'tomato', label: 'Tomato', color: '#d8432a' },
    { id: 'white', label: 'White', color: '#f6eedb' },
    { id: 'pesto', label: 'Pesto', color: '#5b9a3a' },
    { id: 'bbq', label: 'BBQ', color: '#7c2f19' },
    { id: 'none', label: 'None', color: null },
  ];

  const CHEESES = [
    { id: 'mozzarella', label: 'Mozzarella', color: '#fcf1cb' },
    { id: 'cheddar', label: 'Cheddar', color: '#f5ae3c' },
    { id: 'four', label: 'Four cheese', color: '#fcefc4' },
    { id: 'goat', label: 'Goat cheese', color: '#fffdf6' },
    { id: 'none', label: 'None', color: null },
  ];

  const BOWL_PATTERNS = [
    { id: 'plain', label: 'Plain' },
    { id: 'dots', label: 'Dots' },
    { id: 'stripes', label: 'Stripes' },
    { id: 'wavy', label: 'Wavy' },
  ];

  const GREENS = [
    { id: 'lettuce', label: 'Lettuce', colors: ['#9bd56f', '#7cc45a', '#b4e288'], len: 0.17, wid: 0.12, ruffle: 0.13, freq: 9 },
    { id: 'spinach', label: 'Spinach', colors: ['#2f7d3a', '#3c8f45', '#286c33'], len: 0.14, wid: 0.1, ruffle: 0.03, freq: 4 },
    { id: 'kale', label: 'Kale', colors: ['#2d6a45', '#3e7f54', '#245a3b'], len: 0.17, wid: 0.1, ruffle: 0.2, freq: 15 },
    { id: 'rocket', label: 'Rocket', colors: ['#4f9e3e', '#5daf49', '#468d37'], len: 0.16, wid: 0.055, ruffle: 0.28, freq: 6 },
    { id: 'mixed', label: 'Mixed', colors: ['#9bd56f', '#7cc45a', '#8e2f5e', '#2f7d3a', '#b4e288'], len: 0.15, wid: 0.1, ruffle: 0.12, freq: 8 },
  ];

  const DRESSINGS = [
    { id: 'none', label: 'None', color: null },
    { id: 'ranch', label: 'Ranch', color: '#fbf8ee' },
    { id: 'vinaigrette', label: 'Vinaigrette', color: '#e9b847', drops: true },
    { id: 'caesar', label: 'Caesar', color: '#f0e0b0' },
    { id: 'balsamic', label: 'Balsamic', color: '#5a281c' },
    { id: 'honey', label: 'Honey mustard', color: '#f0c12f' },
  ];

  const BREADS = [
    { id: 'none', label: 'None' },
    { id: 'knot', label: 'Garlic knot' },
    { id: 'stick', label: 'Breadstick' },
    { id: 'roll', label: 'Roll' },
  ];

  const CONTAINERS = [
    { id: 'cone', label: 'Cone' },
    { id: 'cup', label: 'Cup' },
    { id: 'glass', label: 'Glass' },
  ];

  const FLAVORS = [
    { id: 'vanilla', label: 'Vanilla', color: '#fbefd0' },
    { id: 'chocolate', label: 'Chocolate', color: '#7a4a2e' },
    { id: 'strawberry', label: 'Strawberry', color: '#f8a3b7', bits: '#e0587a' },
    { id: 'pistachio', label: 'Pistachio', color: '#bcd98c', bits: '#7e9e4a' },
    { id: 'mint', label: 'Mint chip', color: '#b9f0d9', bits: '#4a2a1a' },
    { id: 'lemon', label: 'Lemon', color: '#fff2a2' },
    { id: 'blueberry', label: 'Blueberry', color: '#a497e6', bits: '#5a4bb0' },
    { id: 'cookies', label: 'Cookies & cream', color: '#efe7dc', bits: '#2e2522' },
    { id: 'bubblegum', label: 'Bubblegum', color: '#ff9fd4', bits: '#7fd3ff' },
  ];

  const DESSERT_KINDS = [
    { id: 'gelato', label: 'Gelato' },
    { id: 'cake', label: 'Cake' },
    { id: 'tiramisu', label: 'Tiramisu' },
    { id: 'cannoli', label: 'Cannoli' },
    { id: 'cookie', label: 'Cookie' },
    { id: 'fruit', label: 'Fruit cup' },
  ];

  const CAKE_FLAVORS = [
    { id: 'vanilla', label: 'Vanilla', color: '#f5d9a0' },
    { id: 'chocolate', label: 'Chocolate', color: '#7a4a2e' },
    { id: 'strawberry', label: 'Strawberry', color: '#f7a8bd' },
    { id: 'lemon', label: 'Lemon', color: '#f9e27d' },
    { id: 'redvelvet', label: 'Red velvet', color: '#b8333d' },
  ];

  const CANNOLI_ENDS = [
    { id: 'chips', label: 'Choc chips' },
    { id: 'pistachio', label: 'Pistachio' },
    { id: 'cherry', label: 'Cherry' },
  ];

  const COOKIES = [
    { id: 'chocchip', label: 'Choc chip', color: '#dba566', chips: '#4a2a18' },
    { id: 'double', label: 'Double choc', color: '#6e4128', chips: '#f6efe2' },
    { id: 'sugar', label: 'Sprinkle', color: '#f6dcae' },
    { id: 'oatmeal', label: 'Oatmeal', color: '#c99a5e' },
  ];

  const DRINKS = [
    { id: 'lemonade', label: 'Lemonade', color: '#ffe36a', ice: true },
    { id: 'pink', label: 'Pink lemonade', color: '#ff9fc4', ice: true },
    { id: 'orange', label: 'Orange juice', color: '#ffa53a' },
    { id: 'milkshake', label: 'Milkshake' },
    { id: 'soda', label: 'Fizzy soda', color: '#7a3a1f', ice: true, bubbles: true },
    { id: 'cocoa', label: 'Hot chocolate' },
  ];

  const SHAKE_FLAVORS = [
    { id: 'vanilla', label: 'Vanilla', color: '#fbf0d6' },
    { id: 'chocolate', label: 'Chocolate', color: '#8a5638' },
    { id: 'strawberry', label: 'Strawberry', color: '#ffb3c8' },
    { id: 'mint', label: 'Mint', color: '#bff0d9' },
    { id: 'banana', label: 'Banana', color: '#fff1a8' },
    { id: 'blueberry', label: 'Blueberry', color: '#b7a9f0' },
  ];

  const DESSERT_SAUCES = [
    { id: 'none', label: 'None', color: null },
    { id: 'chocolate', label: 'Chocolate', color: '#4b2615' },
    { id: 'caramel', label: 'Caramel', color: '#c97f2c' },
    { id: 'strawberry', label: 'Strawberry', color: '#d6334e' },
    { id: 'blueberry', label: 'Blueberry', color: '#4a3d9e' },
  ];

  // r: tap radius. cy: where the middle of the topping is, relative to its point.
  const TOPPINGS = {
    pizza: [
      { id: 'pepperoni', label: 'Pepperoni', r: 0.068 },
      { id: 'mushroom', label: 'Mushroom', r: 0.065 },
      { id: 'olive', label: 'Olive', r: 0.045 },
      { id: 'pepper', label: 'Pepper', r: 0.065 },
      { id: 'onion', label: 'Onion', r: 0.062 },
      { id: 'pineapple', label: 'Pineapple', r: 0.06 },
      { id: 'ham', label: 'Ham', r: 0.06 },
      { id: 'sausage', label: 'Sausage', r: 0.065 },
      { id: 'tomato', label: 'Tomato', r: 0.068 },
      { id: 'basil', label: 'Basil', r: 0.07 },
      { id: 'corn', label: 'Corn', r: 0.062 },
      { id: 'jalapeno', label: 'Jalapeño', r: 0.045 },
      { id: 'chicken', label: 'Chicken', r: 0.06 },
      { id: 'spinach', label: 'Spinach', r: 0.065 },
      { id: 'friedegg', label: 'Egg', r: 0.075 },
      { id: 'anchovy', label: 'Anchovy', r: 0.07 },
      { id: 'redpepper', label: 'Red pepper', r: 0.065 },
      { id: 'parmesan', label: 'Parmesan', r: 0.065 },
      { id: 'oregano', label: 'Oregano', r: 0.065 },
      { id: 'letter', label: 'Letters', r: 0.06 },
    ],
    salad: [
      { id: 'cherrytomato', label: 'Tomato', r: 0.05 },
      { id: 'cucumber', label: 'Cucumber', r: 0.058 },
      { id: 'carrot', label: 'Carrot', r: 0.06 },
      { id: 'crouton', label: 'Crouton', r: 0.045 },
      { id: 'egg', label: 'Egg', r: 0.065 },
      { id: 'olive', label: 'Olive', r: 0.045 },
      { id: 'corn', label: 'Corn', r: 0.062 },
      { id: 'cheese', label: 'Cheese', r: 0.045 },
      { id: 'avocado', label: 'Avocado', r: 0.065 },
      { id: 'strawberry', label: 'Strawberry', r: 0.055 },
      { id: 'blueberry', label: 'Blueberries', r: 0.055 },
      { id: 'walnut', label: 'Walnut', r: 0.05 },
    ],
    dessert: [
      { id: 'sprinkles', label: 'Sprinkles', r: 0.08 },
      { id: 'cherry', label: 'Cherry', r: 0.065, cy: -0.02 },
      { id: 'wafer', label: 'Wafer', r: 0.1 },
      { id: 'cream', label: 'Cream', r: 0.085, cy: -0.02 },
      { id: 'berry', label: 'Strawberry', r: 0.065 },
      { id: 'chips', label: 'Choc chips', r: 0.065 },
      { id: 'nuts', label: 'Nuts', r: 0.065 },
      { id: 'mint', label: 'Mint leaf', r: 0.06 },
      { id: 'cookie', label: 'Cookie', r: 0.065 },
      { id: 'heart', label: 'Heart', r: 0.05 },
      { id: 'star', label: 'Star', r: 0.055 },
      { id: 'candle', label: 'Candle', r: 0.1, cy: -0.1 },
    ],
    drink: [
      { id: 'lemon', label: 'Lemon', r: 0.07 },
      { id: 'orangeslice', label: 'Orange', r: 0.07 },
      { id: 'cherry', label: 'Cherry', r: 0.065, cy: -0.02 },
      { id: 'cream', label: 'Cream', r: 0.085, cy: -0.02 },
      { id: 'umbrella', label: 'Umbrella', r: 0.1, cy: -0.06 },
      { id: 'ice', label: 'Ice', r: 0.06 },
      { id: 'mint', label: 'Mint leaf', r: 0.06 },
      { id: 'berry', label: 'Strawberry', r: 0.065 },
      { id: 'marshmallow', label: 'Marshmallow', r: 0.06 },
      { id: 'sprinkles', label: 'Sprinkles', r: 0.08 },
    ],
  };
  // Toppings are drawn this much bigger than their shapes below,
  // so they are easy to see and to grab with a finger.
  const TOPPING_SCALE = { pizza: 1.45, salad: 1.45, dessert: 1.1, drink: 1.2 };
  const TOPPING_BY_ID = {};
  for (const dish of Object.keys(TOPPINGS)) {
    TOPPING_BY_ID[dish] = Object.fromEntries(TOPPINGS[dish].map((t) => [t.id, t]));
  }

  /** The area each dish takes up, so it can be fitted onto the screen. */
  const BOUNDS = {
    pizza: { x0: -0.62, x1: 0.62, y0: -0.62, y1: 0.62 },
    salad: { x0: -0.62, x1: 0.62, y0: -0.62, y1: 0.62 },
    dessert: { x0: -0.45, x1: 0.45, y0: -0.9, y1: 0.66 },
    drink: { x0: -0.45, x1: 0.45, y0: -0.9, y1: 0.66 },
  };

  const byId = (list, id) => list.find((x) => x.id === id) || list[0];

  // ---------- helpers ----------

  function hexToRgb(hex) {
    const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(String(hex));
    if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /** Lighten (amt > 0) or darken (amt < 0) a hex color. */
  function shade(hex, amt) {
    if (hex === 'rainbow') hex = RAINBOW[0];
    const [r, g, b] = hexToRgb(hex);
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  function seededRandom(seed) {
    let a = seed | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function poly(ctx, pts) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  }

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
  }

  function ellipse(ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.0001, rx), Math.max(0.0001, ry), rot || 0, 0, TAU);
  }

  /** A lumpy round shape. */
  function blob(ctx, x, y, r, rnd, wob) {
    const w = wob == null ? 0.18 : wob;
    const p1 = rnd() * TAU;
    const p2 = rnd() * TAU;
    const k = 2 + Math.floor(rnd() * 3);
    ctx.beginPath();
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * TAU;
      const rr = r * (1 + w * 0.55 * Math.sin(a * k + p1) + w * 0.35 * Math.sin(a * (k + 3) + p2));
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr;
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.closePath();
  }

  function fillStroke(ctx, fill, stroke, lw) {
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || 0.005;
      ctx.stroke();
    }
  }

  function shine(ctx, x, y, rx, ry, alpha) {
    ctx.fillStyle = `rgba(255,255,255,${alpha == null ? 0.5 : alpha})`;
    ellipse(ctx, x, y, rx, ry, -0.5);
    ctx.fill();
  }

  /** Points around a pizza shape, r from the middle. */
  function shapePts(shape, r, n) {
    n = n || 120;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU;
      if (shape === 'square') {
        const c = Math.cos(t);
        const s = Math.sin(t);
        const p = 1 / 3; // a rounded square
        pts.push([r * 0.9 * Math.sign(c) * Math.pow(Math.abs(c), p), r * 0.9 * Math.sign(s) * Math.pow(Math.abs(s), p)]);
      } else if (shape === 'heart') {
        const k = r / 16.5;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pts.push([x * k, (y - 2.5) * k]);
      } else {
        pts.push([r * Math.cos(t), r * Math.sin(t)]);
      }
    }
    return pts;
  }

  /** The same shape with a wobbly edge (for sauce and melted cheese). */
  function wobblePts(pts, amt, rnd) {
    const p1 = rnd() * TAU;
    const p2 = rnd() * TAU;
    const p3 = rnd() * TAU;
    return pts.map(([x, y], i) => {
      const a = (i / pts.length) * TAU;
      const f = 1 + amt * (0.5 * Math.sin(a * 5 + p1) + 0.3 * Math.sin(a * 11 + p2) + 0.2 * Math.sin(a * 17 + p3));
      return [x * f, y * f];
    });
  }

  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  /** A random spot inside a shape. */
  function spotIn(pts, r, rnd) {
    for (let i = 0; i < 30; i++) {
      const a = rnd() * TAU;
      const d = Math.sqrt(rnd()) * r;
      const x = Math.cos(a) * d;
      const y = Math.sin(a) * d;
      if (inside(pts, x, y)) return [x, y];
    }
    return [0, 0];
  }

  // ---------- pizza ----------

  function drawBoard(ctx) {
    ctx.fillStyle = 'rgba(80,40,10,0.16)';
    ellipse(ctx, 0.015, 0.03, 0.61, 0.61);
    ctx.fill();
    const g = ctx.createRadialGradient(-0.15, -0.2, 0.05, 0, 0, 0.62);
    g.addColorStop(0, '#e2ad74');
    g.addColorStop(1, '#c48a50');
    circle(ctx, 0, 0, 0.6);
    fillStroke(ctx, g, 'rgba(90,50,20,0.35)', 0.008);
    ctx.strokeStyle = 'rgba(120,70,30,0.13)';
    ctx.lineWidth = 0.006;
    for (let r = 0.1; r < 0.6; r += 0.085) {
      circle(ctx, 0.02, 0.01, r);
      ctx.stroke();
    }
  }

  // The pizza is cut into 8 slices, with lines at these angles. One can be pulled out.
  const SLICE_ANGLES = Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4);
  const SERVED = [0, Math.PI / 4];

  function drawPizza(ctx, p, opts) {
    opts = opts || {};
    if (opts.plate !== false) drawBoard(ctx);
    if (p.shape === 'calzone') {
      drawCalzone(ctx, p, opts);
      return;
    }
    const cut = p.cut || 'none';
    if (cut !== 'served') {
      pizzaBody(ctx, p, opts);
      if (cut === 'slices') cutLines(ctx, p);
      return;
    }
    // Everything except one slice...
    const [a0, a1] = SERVED;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-3, -3, 6, 6);
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 2, a0, a1);
    ctx.closePath();
    ctx.clip('evenodd');
    pizzaBody(ctx, p, opts);
    cutLines(ctx, p);
    ctx.restore();
    // ...and that slice, pulled out a little, with stretchy cheese.
    const mid = (a0 + a1) / 2;
    const dx = Math.cos(mid) * 0.1;
    const dy = Math.sin(mid) * 0.1;
    const cheese = byId(CHEESES, p.cheese);
    if (cheese.color && cheese.id !== 'goat') {
      ctx.strokeStyle = cheese.color;
      ctx.lineCap = 'round';
      for (const [a, r, w] of [[a0 + 0.02, 0.18, 0.012], [a0 + 0.02, 0.3, 0.009], [a1 - 0.02, 0.22, 0.011], [a1 - 0.02, 0.33, 0.008]]) {
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + dx * 0.5, y + dy * 0.5 + 0.015, x + dx, y + dy);
        ctx.stroke();
      }
    }
    ctx.save();
    ctx.translate(dx, dy);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 2, a0, a1);
    ctx.closePath();
    ctx.clip();
    pizzaBody(ctx, p, opts);
    cutLines(ctx, p);
    ctx.restore();
  }

  function cutLines(ctx, p) {
    const outer = shapePts(p.shape || 'round', 0.5);
    ctx.save();
    poly(ctx, outer);
    ctx.clip();
    ctx.lineCap = 'round';
    for (const a of SLICE_ANGLES) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 0.7, Math.sin(a) * 0.7);
      ctx.strokeStyle = 'rgba(100,45,15,0.5)';
      ctx.lineWidth = 0.008;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,210,0.35)';
      ctx.lineWidth = 0.003;
      ctx.stroke();
    }
    ctx.restore();
  }

  /** The sauce, on the whole pizza or on one half (side -1 or 1). */
  function drawSauce(ctx, p, sauceId, side, rin, shape) {
    const sauce = byId(SAUCES, sauceId);
    if (!sauce.color) return;
    const rnd = seededRandom((p.seed || 1) + 11);
    const color = p.baked ? shade(sauce.color, -0.1) : sauce.color;
    ctx.save();
    if (side) {
      ctx.beginPath();
      ctx.rect(side < 0 ? -1 : 0, -1, 1, 2);
      ctx.clip();
    }
    const saucePts = wobblePts(shapePts(shape, rin * 0.97), 0.02, rnd);
    poly(ctx, saucePts);
    ctx.fillStyle = color;
    ctx.fill();
    for (let i = 0; i < 18; i++) {
      const [x, y] = spotIn(saucePts, rin * 0.9, rnd);
      ctx.fillStyle = i % 2 ? shade(color, -0.18) : shade(color, 0.18);
      ctx.globalAlpha = sauce.id === 'pesto' ? 0.7 : 0.35;
      blob(ctx, x, y, 0.012 + rnd() * 0.02, rnd, 0.3);
      ctx.fill();
    }
    ctx.restore();
  }

  /** The cheese, on the whole pizza or on one half (side -1 or 1). */
  function drawCheese(ctx, p, cheeseId, under, side, rin, shape) {
    const cheese = byId(CHEESES, cheeseId);
    if (!cheese.color) return;
    const rnd = seededRandom((p.seed || 1) + 23);
    const baked = !!p.baked;
    ctx.save();
    if (side) {
      ctx.beginPath();
      ctx.rect(side < 0 ? -1 : 0, -1, 1, 2);
      ctx.clip();
    }
    const innerPts = shapePts(shape, rin);
    if (cheese.id === 'goat') {
      for (let i = 0; i < 16; i++) {
        const [x, y] = spotIn(innerPts, rin * 0.86, rnd);
        const r = 0.028 + rnd() * 0.022;
        ctx.fillStyle = 'rgba(80,40,10,0.15)';
        blob(ctx, x + 0.005, y + 0.007, r, rnd, 0.3);
        ctx.fill();
        blob(ctx, x, y, r, rnd, 0.3);
        fillStroke(ctx, baked ? '#fbf1dc' : cheese.color, 'rgba(160,140,110,0.4)', 0.003);
        if (baked) {
          ctx.fillStyle = 'rgba(200,140,60,0.4)';
          blob(ctx, x - r * 0.2, y - r * 0.2, r * 0.45, rnd, 0.3);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }
    const meltPts = wobblePts(shapePts(shape, rin * (baked ? 0.93 : 0.9), 160), 0.06, rnd);
    poly(ctx, meltPts);
    const cg = ctx.createRadialGradient(0, -0.1, 0.02, 0, 0, rin);
    cg.addColorStop(0, shade(cheese.color, baked ? 0.15 : 0.4));
    cg.addColorStop(1, baked ? shade(cheese.color, -0.06) : cheese.color);
    fillStroke(ctx, cg, 'rgba(190,140,60,0.35)', 0.004);
    if (cheese.id === 'four') {
      const cols = ['#f7c948', '#f3a33e', '#fffaf0', '#f9dc8a'];
      for (let i = 0; i < 14; i++) {
        const [x, y] = spotIn(meltPts, rin * 0.8, rnd);
        ctx.fillStyle = cols[i % cols.length];
        blob(ctx, x, y, 0.035 + rnd() * 0.035, rnd, 0.35);
        ctx.fill();
      }
    }
    // A few holes where the sauce peeks through, and toasty spots.
    for (let i = 0; i < 7; i++) {
      const [x, y] = spotIn(meltPts, rin * 0.75, rnd);
      ctx.fillStyle = under;
      blob(ctx, x, y, 0.012 + rnd() * 0.022, rnd, 0.4);
      ctx.fill();
    }
    const spots = baked ? 30 : 12;
    for (let i = 0; i < spots; i++) {
      const [x, y] = spotIn(meltPts, rin * 0.85, rnd);
      ctx.fillStyle = baked ? 'rgba(196,118,40,0.45)' : 'rgba(214,150,60,0.35)';
      blob(ctx, x, y, 0.01 + rnd() * (baked ? 0.026 : 0.018), rnd, 0.4);
      ctx.fill();
    }
    if (baked) {
      // Bubbly melted cheese.
      for (let i = 0; i < 14; i++) {
        const [x, y] = spotIn(meltPts, rin * 0.8, rnd);
        const r = 0.008 + rnd() * 0.014;
        circle(ctx, x, y, r);
        fillStroke(ctx, 'rgba(255,250,225,0.8)', 'rgba(190,120,40,0.55)', 0.003);
      }
    }
    ctx.restore();
  }

  function pizzaBody(ctx, p, opts) {
    const rnd = seededRandom(p.seed || 1);
    const crust = byId(CRUSTS, p.crust);
    const shape = p.shape || 'round';
    const baked = !!p.baked;
    const crustColor = baked ? shade(crust.color, -0.13) : crust.color;
    const R = 0.5;

    // Shadow, then the crust.
    const outer = shapePts(shape, R);
    ctx.save();
    ctx.translate(0.012, 0.02);
    poly(ctx, outer);
    ctx.fillStyle = 'rgba(70,30,10,0.2)';
    ctx.fill();
    ctx.restore();
    const g = ctx.createRadialGradient(0, -0.08, 0.05, 0, 0, R * 1.02);
    g.addColorStop(0, shade(crustColor, 0.3));
    g.addColorStop(0.72, crustColor);
    g.addColorStop(1, shade(crustColor, baked ? -0.28 : -0.22));
    poly(ctx, outer);
    fillStroke(ctx, g, OUTLINE, 0.006);

    const rin = R * (1 - crust.rim);
    const midR = (R + rin) / 2;
    // A puffy, toasty rim.
    ctx.strokeStyle = baked ? 'rgba(255,230,180,0.3)' : 'rgba(255,244,214,0.35)';
    ctx.lineWidth = R * crust.rim * 0.32;
    poly(ctx, shapePts(shape, midR - R * crust.rim * 0.12));
    ctx.stroke();
    const ring = shapePts(shape, midR, 90);
    const spots = (crust.flecks ? 60 : 30) * (baked ? 2 : 1);
    for (let i = 0; i < spots; i++) {
      const [x, y] = ring[Math.floor(rnd() * ring.length)];
      const f = 1 + (rnd() - 0.5) * crust.rim * 0.9;
      ctx.fillStyle = crust.flecks && i % 2 ? 'rgba(90,50,20,0.45)' : baked ? 'rgba(110,50,10,0.4)' : 'rgba(150,80,20,0.32)';
      ellipse(ctx, x * f, y * f, 0.004 + rnd() * (baked ? 0.014 : 0.009), 0.003 + rnd() * 0.006, rnd() * TAU);
      ctx.fill();
    }
    if (crust.stuffed) {
      // Cheese peeking out of the crust.
      const peeks = shapePts(shape, midR, 11);
      for (const [x, y] of peeks) {
        ellipse(ctx, x, y, R * crust.rim * 0.28, R * crust.rim * 0.2, Math.atan2(y, x) + Math.PI / 2);
        fillStroke(ctx, baked ? '#f8d37a' : '#ffe7a0', 'rgba(200,140,40,0.5)', 0.004);
      }
    }
    // The dough inside the rim.
    const dough = shade(crustColor, 0.22);
    poly(ctx, shapePts(shape, rin));
    fillStroke(ctx, dough, 'rgba(140,80,30,0.25)', 0.005);

    // Sauce and cheese: the same all over, or different on each half.
    const halves = p.half
      ? [[-1, p.sauce, p.cheese], [1, p.sauce2 || p.sauce, p.cheese2 || p.cheese]]
      : [[0, p.sauce, p.cheese]];
    for (const [side, sauceId] of halves) drawSauce(ctx, p, sauceId, side, rin, shape);
    for (const [side, sauceId, cheeseId] of halves) {
      const sauce = byId(SAUCES, sauceId);
      const under = sauce.color ? (baked ? shade(sauce.color, -0.1) : sauce.color) : dough;
      drawCheese(ctx, p, cheeseId, under, side, rin, shape);
    }
    if (p.half) {
      // A little line down the middle where the halves meet.
      ctx.save();
      poly(ctx, shapePts(shape, rin * 0.98));
      ctx.clip();
      ctx.strokeStyle = 'rgba(120,60,20,0.18)';
      ctx.lineWidth = 0.006;
      ctx.setLineDash([0.02, 0.016]);
      ctx.beginPath();
      ctx.moveTo(0, -0.5);
      ctx.lineTo(0, 0.5);
      ctx.stroke();
      ctx.restore();
    }
    drawToppings(ctx, 'pizza', p, opts);
  }

  /** A calzone: a pizza folded in half, with everything hidden inside. */
  function drawCalzone(ctx, p, opts) {
    const crust = byId(CRUSTS, p.crust);
    const baked = !!p.baked;
    const col = baked ? shade(crust.color, -0.13) : crust.color;
    const rnd = seededRandom(p.seed || 1);
    const path = (dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(-0.52 + dx, -0.12 + dy);
      ctx.quadraticCurveTo(dx, -0.24 + dy, 0.52 + dx, -0.12 + dy);
      ctx.ellipse(dx, -0.12 + dy, 0.52, 0.5, 0, 0, Math.PI);
      ctx.closePath();
    };
    ctx.fillStyle = 'rgba(70,30,10,0.2)';
    path(0.012, 0.022);
    ctx.fill();
    const g = ctx.createRadialGradient(-0.05, 0.02, 0.05, 0, 0.05, 0.55);
    g.addColorStop(0, shade(col, 0.32));
    g.addColorStop(0.7, col);
    g.addColorStop(1, shade(col, -0.25));
    path(0, 0);
    fillStroke(ctx, g, OUTLINE, 0.006);
    // A little of the filling peeks out of the edge.
    const sauce = byId(SAUCES, p.sauce);
    const cheese = byId(CHEESES, p.cheese);
    for (let i = 0; i < 5; i++) {
      const a = 0.35 + (i / 4) * (Math.PI - 0.7);
      const x = Math.cos(a) * 0.47;
      const y = -0.12 + Math.sin(a) * 0.45;
      ctx.fillStyle = i % 2 && cheese.color ? cheese.color : sauce.color || '#f5e6c0';
      blob(ctx, x, y, 0.018, rnd, 0.3);
      ctx.fill();
    }
    // Crimped edge.
    ctx.strokeStyle = shade(col, -0.3);
    ctx.lineWidth = 0.008;
    ctx.lineCap = 'round';
    for (let i = 0; i <= 22; i++) {
      const a = 0.06 + (i / 22) * (Math.PI - 0.12);
      const x1 = Math.cos(a) * 0.5;
      const y1 = -0.12 + Math.sin(a) * 0.48;
      const x2 = Math.cos(a) * 0.43;
      const y2 = -0.12 + Math.sin(a) * 0.41;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    // Puffy top, toasty spots and little air holes.
    shine(ctx, -0.12, -0.02, 0.22, 0.08, baked ? 0.2 : 0.28);
    for (let i = 0; i < (baked ? 40 : 18); i++) {
      const a = rnd() * Math.PI;
      const d = Math.sqrt(rnd()) * 0.4;
      ctx.fillStyle = baked ? 'rgba(110,50,10,0.38)' : 'rgba(150,80,20,0.28)';
      ellipse(ctx, Math.cos(a) * d, -0.1 + Math.sin(a) * d * 0.95, 0.005 + rnd() * 0.012, 0.004 + rnd() * 0.006, rnd() * TAU);
      ctx.fill();
    }
    ctx.strokeStyle = shade(col, -0.35);
    ctx.lineWidth = 0.01;
    for (const x of [-0.12, 0, 0.12]) {
      ctx.beginPath();
      ctx.moveTo(x - 0.02, 0.04);
      ctx.lineTo(x + 0.02, 0.08);
      ctx.stroke();
    }
    if (baked) {
      // Wisps of steam.
      const t = opts.time || 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 0.012;
      for (const x of [-0.1, 0.05, 0.18]) {
        ctx.beginPath();
        for (let i = 0; i <= 12; i++) {
          const u = i / 12;
          const px = x + Math.sin(u * 6 + t * 2 + x * 9) * 0.025;
          const py = -0.26 - u * 0.24;
          if (i) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
    }
  }

  // ---------- salad ----------

  function drawBowl(ctx, bowl) {
    const col = bowl.color || '#8fd3ff';
    ctx.fillStyle = 'rgba(60,40,20,0.16)';
    ellipse(ctx, 0.015, 0.03, 0.61, 0.61);
    ctx.fill();
    const g = ctx.createRadialGradient(-0.2, -0.25, 0.05, 0, 0, 0.62);
    g.addColorStop(0, shade(col, 0.45));
    g.addColorStop(0.8, col);
    g.addColorStop(1, shade(col, -0.18));
    circle(ctx, 0, 0, 0.6);
    fillStroke(ctx, g, 'rgba(40,40,60,0.3)', 0.007);
    // The pattern on the rim.
    const deco = shade(col, col === '#ffffff' || col === '#f4f4f4' ? -0.35 : 0.6);
    ctx.fillStyle = deco;
    ctx.strokeStyle = deco;
    if (bowl.pattern === 'dots') {
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU;
        circle(ctx, Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.016);
        ctx.fill();
      }
    } else if (bowl.pattern === 'stripes') {
      ctx.lineWidth = 0.014;
      ctx.lineCap = 'round';
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 0.52, Math.sin(a) * 0.52);
        ctx.lineTo(Math.cos(a) * 0.58, Math.sin(a) * 0.58);
        ctx.stroke();
      }
    } else if (bowl.pattern === 'wavy') {
      ctx.lineWidth = 0.012;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const a = (i / 200) * TAU;
        const r = 0.55 + Math.sin(a * 18) * 0.018;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    // Inside the bowl.
    const ig = ctx.createRadialGradient(0.05, 0.08, 0.1, 0, 0, 0.5);
    ig.addColorStop(0, shade(col, 0.1));
    ig.addColorStop(1, shade(col, -0.28));
    circle(ctx, 0, 0, 0.505);
    fillStroke(ctx, ig, 'rgba(40,40,60,0.25)', 0.006);
  }

  /** One leaf of a salad green. */
  function leaf(ctx, x, y, len, wid, rot, color, g, rnd) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const ph = rnd() * TAU;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * TAU;
      const edge = 1 + g.ruffle * Math.sin(a * g.freq + ph) * (0.5 + 0.5 * Math.abs(Math.sin(a)));
      // A leaf is pointier at the tip (+x) than at the stem.
      const px = Math.cos(a) * len * 0.5 * edge;
      const py = Math.sin(a) * wid * 0.5 * edge * (1 - 0.35 * Math.max(0, Math.cos(a)));
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.closePath();
    fillStroke(ctx, color, 'rgba(20,60,20,0.35)', 0.004);
    ctx.strokeStyle = 'rgba(255,255,230,0.45)';
    ctx.lineWidth = 0.005;
    ctx.beginPath();
    ctx.moveTo(-len * 0.45, 0);
    ctx.quadraticCurveTo(0, wid * 0.08, len * 0.4, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawGreens(ctx, s, rnd) {
    const g = byId(GREENS, s.greens);
    ctx.save();
    circle(ctx, 0, 0, 0.49);
    ctx.clip();
    ctx.fillStyle = shade(g.colors[0], -0.45);
    ctx.fill();
    for (let i = 0; i < 70; i++) {
      const a = rnd() * TAU;
      const d = Math.sqrt(rnd()) * 0.47;
      const sz = 0.8 + rnd() * 0.45;
      leaf(ctx, Math.cos(a) * d, Math.sin(a) * d, g.len * sz, g.wid * sz, rnd() * TAU, g.colors[i % g.colors.length], g, rnd);
    }
    // A little shadow around the edge of the bowl.
    const sg = ctx.createRadialGradient(0, 0, 0.36, 0, 0, 0.5);
    sg.addColorStop(0, 'rgba(0,0,0,0)');
    sg.addColorStop(1, 'rgba(0,30,0,0.28)');
    ctx.fillStyle = sg;
    circle(ctx, 0, 0, 0.5);
    ctx.fill();
    ctx.restore();
  }

  function drawDressing(ctx, s, rnd) {
    const d = byId(DRESSINGS, s.dressing);
    if (!d.color) return;
    ctx.save();
    circle(ctx, 0, 0, 0.46);
    ctx.clip();
    if (d.drops) {
      for (let i = 0; i < 46; i++) {
        const a = rnd() * TAU;
        const r = Math.sqrt(rnd()) * 0.44;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        const rr = 0.008 + rnd() * 0.012;
        ctx.globalAlpha = 0.85;
        circle(ctx, x, y, rr);
        fillStroke(ctx, d.color, 'rgba(150,100,20,0.4)', 0.002);
        ctx.globalAlpha = 1;
        shine(ctx, x - rr * 0.3, y - rr * 0.35, rr * 0.35, rr * 0.22, 0.7);
      }
    } else {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let k = 0; k < 4; k++) {
        const y0 = -0.3 + k * 0.2 + (rnd() - 0.5) * 0.06;
        const ph = rnd() * TAU;
        const amp = 0.05 + rnd() * 0.04;
        const tilt = (rnd() - 0.5) * 0.5;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const x = -0.48 + u * 0.96;
          const y = y0 + x * tilt + amp * Math.sin(u * TAU * 2.5 + ph);
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = 'rgba(0,0,0,0.15)';
        ctx.lineWidth = 0.026;
        ctx.stroke();
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 0.02;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 0.006;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /** Bread on the side, resting on the rim of the bowl. */
  function drawBread(ctx, kind) {
    if (!kind || kind === 'none') return;
    ctx.save();
    ctx.translate(0.42, 0.43);
    if (kind !== 'stick') ctx.scale(1.5, 1.5);
    ctx.fillStyle = 'rgba(60,30,10,0.2)';
    if (kind === 'stick') {
      ctx.rotate(-0.75);
      ctx.beginPath();
      ctx.roundRect(-0.26, -0.022, 0.52, 0.06, 0.03);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-0.27, -0.035, 0.54, 0.06, 0.03);
      const g = ctx.createLinearGradient(0, -0.035, 0, 0.025);
      g.addColorStop(0, '#f2c47c');
      g.addColorStop(1, '#c98a40');
      fillStroke(ctx, g, 'rgba(110,60,20,0.6)', 0.005);
      ctx.fillStyle = '#fff6e0';
      for (let i = 0; i < 9; i++) {
        ellipse(ctx, -0.22 + i * 0.055, -0.012 + (i % 2) * 0.012, 0.006, 0.003, 0.3);
        ctx.fill();
      }
    } else if (kind === 'roll') {
      ellipse(ctx, 0.01, 0.02, 0.11, 0.09);
      ctx.fill();
      ellipse(ctx, 0, 0, 0.11, 0.09);
      const g = ctx.createRadialGradient(-0.03, -0.03, 0.01, 0, 0, 0.12);
      g.addColorStop(0, '#f6cf8c');
      g.addColorStop(1, '#c4813a');
      fillStroke(ctx, g, 'rgba(110,60,20,0.6)', 0.005);
      ctx.strokeStyle = 'rgba(255,235,200,0.8)';
      ctx.lineWidth = 0.012;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-0.06, -0.01);
      ctx.quadraticCurveTo(0, -0.04, 0.06, -0.01);
      ctx.stroke();
    } else {
      // A garlic knot: a twist of dough, shiny with butter and sprinkled with parsley.
      ellipse(ctx, 0.012, 0.02, 0.1, 0.08);
      ctx.fill();
      for (const [x, y, rx, ry, r] of [[-0.03, 0.01, 0.07, 0.045, 0.5], [0.03, -0.005, 0.07, 0.045, -0.5], [0, 0.03, 0.06, 0.04, 0.1]]) {
        ellipse(ctx, x, y, rx, ry, r);
        const g = ctx.createRadialGradient(x - 0.02, y - 0.02, 0.005, x, y, 0.08);
        g.addColorStop(0, '#f8d898');
        g.addColorStop(1, '#cf9147');
        fillStroke(ctx, g, 'rgba(110,60,20,0.55)', 0.004);
      }
      ctx.fillStyle = '#3f8a2a';
      for (const [x, y] of [[-0.04, 0], [0.02, -0.02], [0.04, 0.01], [-0.01, 0.03], [0.01, 0.005], [-0.03, -0.02]]) {
        ellipse(ctx, x, y, 0.006, 0.004, x * 30);
        ctx.fill();
      }
      shine(ctx, -0.02, -0.02, 0.025, 0.012, 0.55);
    }
    ctx.restore();
  }

  function drawSalad(ctx, s, opts) {
    opts = opts || {};
    const rnd = seededRandom(s.seed || 1);
    drawBowl(ctx, s.bowl || {});
    drawGreens(ctx, s, rnd);
    drawDressing(ctx, s, rnd);
    drawToppings(ctx, 'salad', s, opts);
    drawBread(ctx, s.bread);
  }

  // ---------- dessert ----------

  // Where the first scoop sits, and how wide the top of each container is.
  const CONTAINER_TOP = { cone: { y: -0.02, w: 0.23 }, cup: { y: 0.08, w: 0.29 }, glass: { y: 0.02, w: 0.31 } };
  const SCOOP_R = 0.215;
  const SCOOP_STEP = 0.26;

  function scoopCenters(d) {
    const top = CONTAINER_TOP[d.container] || CONTAINER_TOP.cone;
    const n = Math.max(1, Math.min(3, (d.scoops || []).length));
    const out = [];
    for (let i = 0; i < n; i++) out.push([(i % 2 ? 0.012 : -0.008) * (i ? 1 : 0), top.y - 0.06 - i * SCOOP_STEP]);
    return out;
  }

  function drawCone(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-0.23, -0.02);
    ctx.lineTo(0.23, -0.02);
    ctx.quadraticCurveTo(0.03, 0.55, 0, 0.62);
    ctx.quadraticCurveTo(-0.03, 0.55, -0.23, -0.02);
    ctx.closePath();
    const g = ctx.createLinearGradient(-0.23, 0, 0.23, 0);
    g.addColorStop(0, '#e9b56c');
    g.addColorStop(0.6, '#d99f55');
    g.addColorStop(1, '#bf8340');
    fillStroke(ctx, g, 'rgba(110,60,20,0.5)', 0.007);
    ctx.clip();
    ctx.strokeStyle = 'rgba(140,80,30,0.45)';
    ctx.lineWidth = 0.008;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(-0.3 + i * 0.07, -0.05);
      ctx.lineTo(0.3 + i * 0.07, 0.7);
      ctx.moveTo(0.3 + i * 0.07, -0.05);
      ctx.lineTo(-0.3 + i * 0.07, 0.7);
      ctx.stroke();
    }
    ctx.restore();
    // The rolled top edge.
    ctx.beginPath();
    ctx.roundRect(-0.245, -0.055, 0.49, 0.07, 0.03);
    fillStroke(ctx, '#d2934b', 'rgba(110,60,20,0.5)', 0.006);
  }

  function drawCup(ctx, color) {
    const col = color || '#ff8fb8';
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-0.29, 0.08);
    ctx.lineTo(0.29, 0.08);
    ctx.lineTo(0.21, 0.58);
    ctx.quadraticCurveTo(0, 0.61, -0.21, 0.58);
    ctx.closePath();
    const g = ctx.createLinearGradient(-0.29, 0, 0.29, 0);
    g.addColorStop(0, shade(col, 0.3));
    g.addColorStop(0.65, col);
    g.addColorStop(1, shade(col, -0.2));
    fillStroke(ctx, g, 'rgba(60,30,40,0.35)', 0.007);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 0.03;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 0.085, 0.06);
      ctx.lineTo(i * 0.062, 0.62);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(-0.305, 0.05, 0.61, 0.06, 0.025);
    fillStroke(ctx, shade(col, -0.08), 'rgba(60,30,40,0.35)', 0.006);
  }

  function glassBowl(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.31, 0.02);
    ctx.bezierCurveTo(-0.31, 0.2, -0.12, 0.3, -0.04, 0.32);
    ctx.lineTo(0.04, 0.32);
    ctx.bezierCurveTo(0.12, 0.3, 0.31, 0.2, 0.31, 0.02);
    ctx.closePath();
  }

  function drawGlassBack(ctx) {
    // Foot and stem.
    ellipse(ctx, 0, 0.58, 0.19, 0.04);
    fillStroke(ctx, 'rgba(215,235,250,0.85)', 'rgba(110,140,165,0.6)', 0.006);
    ctx.beginPath();
    ctx.roundRect(-0.028, 0.3, 0.056, 0.28, 0.02);
    fillStroke(ctx, 'rgba(215,235,250,0.85)', 'rgba(110,140,165,0.6)', 0.006);
    glassBowl(ctx);
    fillStroke(ctx, 'rgba(225,242,255,0.55)', null);
  }

  function drawGlassFront(ctx) {
    glassBowl(ctx);
    fillStroke(ctx, 'rgba(225,242,255,0.28)', 'rgba(110,140,165,0.65)', 0.007);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 0.018;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.25, 0.07);
    ctx.quadraticCurveTo(-0.23, 0.18, -0.15, 0.24);
    ctx.stroke();
    ellipse(ctx, 0, 0.02, 0.31, 0.03);
    ctx.strokeStyle = 'rgba(110,140,165,0.55)';
    ctx.lineWidth = 0.006;
    ctx.stroke();
  }

  function scoopPath(ctx, x, y, r, ph) {
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.98, Math.PI * 2.02);
    // A frilly bottom edge.
    const bumps = 7;
    for (let i = 0; i <= bumps * 6; i++) {
      const u = i / (bumps * 6);
      const px = x + r * 1.04 - u * r * 2.08;
      const py = y + r * 0.42 + Math.abs(Math.sin(u * bumps * Math.PI + ph)) * r * 0.16;
      ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawScoop(ctx, x, y, flavorId, rnd) {
    const f = byId(FLAVORS, flavorId);
    const r = SCOOP_R;
    const ph = rnd() * TAU;
    ctx.fillStyle = 'rgba(60,30,20,0.18)';
    scoopPath(ctx, x + 0.008, y + 0.014, r, ph);
    ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.2);
    g.addColorStop(0, shade(f.color, 0.45));
    g.addColorStop(0.7, f.color);
    g.addColorStop(1, shade(f.color, -0.15));
    scoopPath(ctx, x, y, r, ph);
    fillStroke(ctx, g, 'rgba(80,40,30,0.3)', 0.006);
    if (f.bits) {
      ctx.save();
      scoopPath(ctx, x, y, r, ph);
      ctx.clip();
      ctx.fillStyle = f.bits;
      for (let i = 0; i < 16; i++) {
        const a = rnd() * TAU;
        const d = Math.sqrt(rnd()) * r * 0.9;
        ellipse(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, 0.008 + rnd() * 0.008, 0.005 + rnd() * 0.005, rnd() * TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    shine(ctx, x - r * 0.4, y - r * 0.45, r * 0.22, r * 0.12, 0.5);
  }

  function drawDessertSauce(ctx, x, y, color, rnd) {
    const r = SCOOP_R;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r * 1.015, Math.PI * 1.02, Math.PI * 1.98);
    const n = 6;
    for (let i = 0; i <= n * 6; i++) {
      const u = i / (n * 6);
      const px = x + r * 0.98 - u * r * 1.96;
      const py = y - r * 0.15 + Math.sin(u * n * Math.PI) ** 2 * r * 0.18;
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    fillStroke(ctx, color, 'rgba(30,10,10,0.3)', 0.005);
    // Drips running down.
    for (let i = 0; i < 4; i++) {
      const px = x + (-0.7 + i * 0.47 + (rnd() - 0.5) * 0.15) * r;
      const len = r * (0.25 + rnd() * 0.45);
      const w = r * 0.075;
      ctx.beginPath();
      ctx.moveTo(px - w, y - r * 0.12);
      ctx.lineTo(px - w, y - r * 0.12 + len);
      ctx.arc(px, y - r * 0.12 + len, w, Math.PI, 0, true);
      ctx.lineTo(px + w, y - r * 0.12);
      ctx.closePath();
      fillStroke(ctx, color, 'rgba(30,10,10,0.3)', 0.004);
    }
    shine(ctx, x - r * 0.35, y - r * 0.55, r * 0.2, r * 0.08, 0.55);
    ctx.restore();
  }

  function drawDessert(ctx, d, opts) {
    opts = opts || {};
    const kind = d.kind || 'gelato';
    if (kind !== 'gelato') {
      const rnd = seededRandom(d.seed || 1);
      if (kind === 'fruit') drawFruitCup(ctx, rnd);
      else {
        // Plated desserts are small: draw them bigger.
        ctx.save();
        ctx.translate(0, -0.13);
        ctx.scale(1.27, 1.27);
        if (kind === 'cake') drawCakeSlice(ctx, d, rnd);
        else if (kind === 'tiramisu') drawTiramisu(ctx, rnd);
        else if (kind === 'cannoli') drawCannoli(ctx, d, rnd);
        else drawBigCookie(ctx, d, rnd);
        ctx.restore();
      }
      drawToppings(ctx, 'dessert', d, opts);
      return;
    }
    const rnd = seededRandom(d.seed || 1);
    const container = d.container || 'cone';
    const scoops = (d.scoops && d.scoops.length ? d.scoops : ['vanilla']).slice(0, 3);
    ctx.fillStyle = 'rgba(60,30,20,0.16)';
    ellipse(ctx, 0.01, 0.63, container === 'cone' ? 0.1 : 0.24, 0.035);
    ctx.fill();
    if (container === 'cup') drawCup(ctx, d.cupColor);
    else if (container === 'glass') drawGlassBack(ctx);
    else drawCone(ctx);
    const centers = scoopCenters(d);
    scoops.forEach((flavor, i) => {
      const [x, y] = centers[i];
      drawScoop(ctx, x, y, flavor, rnd);
      if (i === 0 && container === 'glass') drawGlassFront(ctx);
    });
    const sauce = byId(DESSERT_SAUCES, d.sauce);
    if (sauce.color) {
      const [x, y] = centers[centers.length - 1];
      drawDessertSauce(ctx, x, y, sauce.color, rnd);
    }
    drawToppings(ctx, 'dessert', d, opts);
  }

  // ---------- more desserts ----------

  function drawPlate(ctx, y, rx) {
    ctx.fillStyle = 'rgba(60,30,20,0.15)';
    ellipse(ctx, 0.01, y + 0.03, rx, rx * 0.22);
    ctx.fill();
    ellipse(ctx, 0, y, rx, rx * 0.22);
    fillStroke(ctx, '#ffffff', 'rgba(120,110,120,0.45)', 0.006);
    ellipse(ctx, 0, y - 0.005, rx * 0.68, rx * 0.13);
    ctx.strokeStyle = 'rgba(140,130,150,0.35)';
    ctx.lineWidth = 0.005;
    ctx.stroke();
  }

  function face(ctx, pts, fill, stroke) {
    poly(ctx, pts);
    fillStroke(ctx, fill, stroke || 'rgba(70,35,25,0.4)', 0.006);
  }

  /** A slice of layer cake, seen from the side. */
  function drawCakeSlice(ctx, d, rnd) {
    drawPlate(ctx, 0.5, 0.44);
    const cake = byId(CAKE_FLAVORS, d.cake);
    const frost = d.frosting || '#fff6e6';
    const A = [-0.34, -0.06]; // top, back, front
    const B = [0.32, 0.1]; // top, tip
    const C = [-0.2, -0.2]; // top, back, behind
    const h = 0.38;
    const down = (p) => [p[0], p[1] + h];
    // The frosted back of the slice.
    face(ctx, [C, A, down(A), down(C)], shade(frost, -0.08));
    // The cut side, with layers of cake and frosting.
    const side = [A, B, down(B), down(A)];
    face(ctx, side, cake.color);
    ctx.save();
    poly(ctx, side);
    ctx.clip();
    ctx.lineWidth = 0.035;
    ctx.strokeStyle = frost;
    for (const f of [0.36, 0.68]) {
      ctx.beginPath();
      ctx.moveTo(A[0], A[1] + h * f);
      ctx.lineTo(B[0], B[1] + h * f);
      ctx.stroke();
    }
    ctx.fillStyle = shade(cake.color, -0.15);
    for (let i = 0; i < 40; i++) {
      const u = rnd();
      const v = rnd();
      const x = A[0] + (B[0] - A[0]) * u;
      const y = A[1] + (B[1] - A[1]) * u + h * v;
      circle(ctx, x, y, 0.004 + rnd() * 0.003);
      ctx.fill();
    }
    ctx.restore();
    // Frosting on top, with a wavy edge and a row of swirls along the back.
    face(ctx, [A, B, C], frost);
    ctx.fillStyle = frost;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const x = A[0] + (B[0] - A[0]) * u;
      const y = A[1] + (B[1] - A[1]) * u + 0.018 + Math.abs(Math.sin(u * Math.PI * 6)) * 0.02;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y - 0.02);
    }
    ctx.lineTo(B[0], B[1] - 0.01);
    ctx.closePath();
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const u = 0.12 + i * 0.25;
      const x = A[0] + (C[0] - A[0]) * u;
      const y = A[1] + (C[1] - A[1]) * u - 0.015;
      ellipse(ctx, x, y, 0.035, 0.022);
      fillStroke(ctx, shade(frost, 0.15), 'rgba(70,35,25,0.3)', 0.004);
      ellipse(ctx, x, y - 0.02, 0.02, 0.014);
      fillStroke(ctx, shade(frost, 0.25), 'rgba(70,35,25,0.3)', 0.004);
    }
  }

  function drawTiramisu(ctx, rnd) {
    drawPlate(ctx, 0.5, 0.44);
    const L = -0.3;
    const R = 0.26;
    const top = 0.02;
    const h = 0.42;
    const off = [0.1, -0.1]; // depth
    // Right side, then the front with its layers, then the cocoa top.
    face(ctx, [[R, top], [R + off[0], top + off[1]], [R + off[0], top + off[1] + h], [R, top + h]], '#e9d6b4');
    const front = [[L, top], [R, top], [R, top + h], [L, top + h]];
    face(ctx, front, '#fbf0d9');
    ctx.save();
    poly(ctx, front);
    ctx.clip();
    for (const [y0, y1] of [[top + 0.06, top + 0.15], [top + 0.25, top + 0.34]]) {
      ctx.fillStyle = '#c98b4f';
      ctx.fillRect(L, y0, R - L, y1 - y0);
      ctx.fillStyle = 'rgba(110,60,25,0.35)';
      for (let i = 0; i < 18; i++) {
        circle(ctx, L + rnd() * (R - L), y0 + rnd() * (y1 - y0), 0.004 + rnd() * 0.004);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#6b3a1f';
    ctx.fillRect(L, top, R - L, 0.025);
    ctx.restore();
    const topFace = [[L, top], [R, top], [R + off[0], top + off[1]], [L + off[0], top + off[1]]];
    face(ctx, topFace, '#6b3a1f');
    ctx.fillStyle = 'rgba(160,100,60,0.6)';
    for (let i = 0; i < 40; i++) {
      const u = rnd();
      const v = rnd();
      circle(ctx, L + u * (R - L) + v * off[0], top + v * off[1], 0.003 + rnd() * 0.003);
      ctx.fill();
    }
  }

  function drawCannoli(ctx, d, rnd) {
    drawPlate(ctx, 0.5, 0.44);
    const ends = byId(CANNOLI_ENDS, d.ends);
    ctx.save();
    ctx.translate(0, 0.3);
    ctx.rotate(-0.25);
    // Creamy filling at both ends.
    for (const x of [-0.34, 0.34]) {
      ellipse(ctx, x, 0, 0.07, 0.1);
      fillStroke(ctx, '#fffaf0', 'rgba(150,130,110,0.5)', 0.005);
      for (let i = 0; i < 9; i++) {
        const a = rnd() * TAU;
        const r = Math.sqrt(rnd()) * 0.075;
        const px = x + Math.cos(a) * r * 0.75;
        const py = Math.sin(a) * r;
        if (ends.id === 'pistachio') {
          ctx.fillStyle = '#7fae4a';
          blob(ctx, px, py, 0.01, rnd, 0.3);
        } else if (ends.id === 'cherry') {
          ctx.fillStyle = '#d6243f';
          circle(ctx, px, py, 0.01);
        } else {
          ctx.fillStyle = '#3e2416';
          ellipse(ctx, px, py, 0.009, 0.007, rnd());
        }
        ctx.fill();
      }
    }
    // The crispy shell.
    ctx.beginPath();
    ctx.moveTo(-0.32, -0.085);
    ctx.lineTo(0.32, -0.085);
    ctx.quadraticCurveTo(0.27, 0, 0.32, 0.085);
    ctx.lineTo(-0.32, 0.085);
    ctx.quadraticCurveTo(-0.37, 0, -0.32, -0.085);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -0.085, 0, 0.085);
    g.addColorStop(0, '#f0bd6e');
    g.addColorStop(0.5, '#d9964a');
    g.addColorStop(1, '#a8682c');
    fillStroke(ctx, g, 'rgba(100,50,15,0.6)', 0.006);
    ctx.fillStyle = 'rgba(255,230,180,0.5)';
    for (let i = 0; i < 26; i++) {
      ellipse(ctx, -0.3 + rnd() * 0.58, -0.07 + rnd() * 0.12, 0.01 + rnd() * 0.01, 0.006, rnd());
      ctx.fill();
    }
    ctx.restore();
    // A dusting of sugar.
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 40; i++) {
      circle(ctx, -0.36 + rnd() * 0.72, 0.18 + rnd() * 0.18 - (rnd() - 0.5) * 0.1, 0.003 + rnd() * 0.003);
      ctx.fill();
    }
  }

  function drawBigCookie(ctx, d, rnd) {
    drawPlate(ctx, 0.42, 0.46);
    const c = byId(COOKIES, d.cookie);
    ctx.fillStyle = 'rgba(60,30,10,0.2)';
    ellipse(ctx, 0.012, 0.27, 0.34, 0.16);
    ctx.fill();
    // The edge, then the top.
    ellipse(ctx, 0, 0.27, 0.34, 0.16);
    fillStroke(ctx, shade(c.color, -0.22), 'rgba(80,40,10,0.5)', 0.006);
    ctx.save();
    ctx.translate(0, 0.23);
    ctx.scale(1, 0.46);
    blob(ctx, 0, 0, 0.33, rnd, 0.06);
    const g = ctx.createRadialGradient(-0.08, -0.08, 0.02, 0, 0, 0.36);
    g.addColorStop(0, shade(c.color, 0.25));
    g.addColorStop(1, c.color);
    fillStroke(ctx, g, 'rgba(80,40,10,0.45)', 0.008);
    for (let i = 0; i < 26; i++) {
      const a = rnd() * TAU;
      const r = Math.sqrt(rnd()) * 0.28;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (c.id === 'sugar') {
        ctx.fillStyle = RAINBOW[i % RAINBOW.length];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rnd() * TAU);
        ctx.fillRect(-0.016, -0.007, 0.032, 0.014);
        ctx.restore();
      } else if (c.id === 'oatmeal') {
        ctx.fillStyle = i % 3 ? 'rgba(240,215,160,0.9)' : '#5a2a3a';
        ellipse(ctx, x, y, i % 3 ? 0.018 : 0.014, 0.01, rnd() * TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = c.chips;
        blob(ctx, x, y, 0.018 + rnd() * 0.01, rnd, 0.3);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawFruitCup(ctx, rnd) {
    drawGlassBack(ctx);
    // A heap of fruit, poking out of the top of the glass.
    const pieces = [];
    for (let i = 0; i < 34; i++) {
      const a = Math.PI + rnd() * Math.PI;
      const r = Math.sqrt(rnd());
      pieces.push([Math.cos(a) * 0.28 * r, 0.1 + Math.sin(a) * 0.22 * r, i]);
    }
    pieces.sort((p, q) => p[1] - q[1]);
    for (const [x, y, i] of pieces) {
      const kind = i % 5;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rnd() * TAU);
      if (kind === 0) {
        // Kiwi.
        circle(ctx, 0, 0, 0.045);
        fillStroke(ctx, '#8cc63f', 'rgba(80,60,20,0.6)', 0.005);
        circle(ctx, 0, 0, 0.014);
        ctx.fillStyle = '#f3f7d0';
        ctx.fill();
        ctx.fillStyle = '#2a2a1a';
        for (let k = 0; k < 8; k++) {
          const b = (k / 8) * TAU;
          circle(ctx, Math.cos(b) * 0.025, Math.sin(b) * 0.025, 0.003);
          ctx.fill();
        }
      } else if (kind === 1) {
        DRAW.berry(ctx, rnd);
      } else if (kind === 2) {
        // Orange piece.
        ctx.beginPath();
        ctx.arc(0, 0.02, 0.045, Math.PI, 0);
        ctx.closePath();
        fillStroke(ctx, '#ffa53a', 'rgba(170,90,10,0.6)', 0.005);
      } else if (kind === 3) {
        circle(ctx, 0, 0, 0.022);
        fillStroke(ctx, '#3d4a9c', 'rgba(20,20,60,0.6)', 0.004);
      } else {
        // Grape.
        ellipse(ctx, 0, 0, 0.03, 0.024);
        fillStroke(ctx, '#9bcf55', 'rgba(60,90,20,0.6)', 0.004);
        shine(ctx, -0.01, -0.008, 0.008, 0.004, 0.6);
      }
      ctx.restore();
    }
    drawGlassFront(ctx);
  }

  // ---------- drinks ----------

  // A glass: top y -0.36, bottom y 0.58.
  function glassPath(ctx, inset) {
    const i = inset || 0;
    ctx.beginPath();
    ctx.moveTo(-0.25 + i, -0.36 + i * 0.5);
    ctx.lineTo(0.25 - i, -0.36 + i * 0.5);
    ctx.lineTo(0.2 - i, 0.56 - i);
    ctx.quadraticCurveTo(0, 0.6 - i, -0.2 + i, 0.56 - i);
    ctx.closePath();
  }

  function drawStraw(ctx, color, mug) {
    if (!color || color === 'none') return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mug ? 0.0 : 0.02, mug ? 0.05 : 0.35);
    ctx.lineTo(0.2, -0.66);
    ctx.lineWidth = 0.045;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(60,30,20,0.3)';
    ctx.stroke();
    ctx.lineWidth = 0.036;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.setLineDash([0.035, 0.05]);
    ctx.lineWidth = 0.034;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.stroke();
    ctx.restore();
  }

  function drawDrink(ctx, d, opts) {
    opts = opts || {};
    const rnd = seededRandom(d.seed || 1);
    const kind = byId(DRINKS, d.kind);
    const t = opts.time || 0;
    ctx.fillStyle = 'rgba(60,30,20,0.16)';
    ellipse(ctx, 0.01, 0.6, 0.26, 0.035);
    ctx.fill();

    if (kind.id === 'cocoa') {
      // A mug of hot chocolate.
      ctx.lineWidth = 0.05;
      ctx.strokeStyle = shade(d.mug || '#ef476f', -0.1);
      ctx.beginPath();
      ctx.ellipse(0.29, 0.22, 0.1, 0.13, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      const mug = d.mug || '#ef476f';
      ctx.beginPath();
      ctx.moveTo(-0.28, -0.08);
      ctx.lineTo(0.28, -0.08);
      ctx.lineTo(0.27, 0.52);
      ctx.quadraticCurveTo(0, 0.6, -0.27, 0.52);
      ctx.closePath();
      const g = ctx.createLinearGradient(-0.28, 0, 0.28, 0);
      g.addColorStop(0, shade(mug, 0.3));
      g.addColorStop(0.6, mug);
      g.addColorStop(1, shade(mug, -0.2));
      fillStroke(ctx, g, 'rgba(60,30,30,0.4)', 0.007);
      ellipse(ctx, 0, -0.08, 0.28, 0.05);
      fillStroke(ctx, shade(mug, -0.15), 'rgba(60,30,30,0.4)', 0.006);
      ellipse(ctx, 0, -0.07, 0.25, 0.038);
      ctx.fillStyle = '#6b3a22';
      ctx.fill();
      shine(ctx, -0.18, 0.15, 0.03, 0.12, 0.35);
      drawStraw(ctx, d.straw, true);
      // Steam.
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 0.014;
      ctx.lineCap = 'round';
      for (const x of [-0.1, 0.02, 0.13]) {
        ctx.beginPath();
        for (let i = 0; i <= 12; i++) {
          const u = i / 12;
          const px = x + Math.sin(u * 6 + t * 2 + x * 9) * 0.025;
          const py = -0.14 - u * 0.3;
          if (i) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
      drawToppings(ctx, 'drink', d, opts);
      return;
    }

    const liquid = kind.id === 'milkshake' ? byId(SHAKE_FLAVORS, d.flavor).color : kind.color;
    const top = kind.id === 'milkshake' ? -0.3 : -0.22; // the top of the drink
    // The glass behind, then the drink.
    glassPath(ctx);
    fillStroke(ctx, 'rgba(225,242,255,0.5)', null);
    drawStraw(ctx, d.straw, false);
    ctx.save();
    glassPath(ctx, 0.018);
    ctx.clip();
    const lg = ctx.createLinearGradient(0, top, 0, 0.6);
    lg.addColorStop(0, shade(liquid, 0.25));
    lg.addColorStop(1, shade(liquid, -0.12));
    ctx.fillStyle = lg;
    ctx.fillRect(-0.3, top, 0.6, 1);
    ellipse(ctx, 0, top, 0.24, 0.025);
    ctx.fillStyle = shade(liquid, 0.35);
    ctx.fill();
    if (kind.ice) {
      for (const [x, y, r] of [[-0.1, top + 0.08, 0.3], [0.09, top + 0.12, -0.4], [-0.02, top + 0.24, 0.1]]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(r);
        ctx.beginPath();
        ctx.roundRect(-0.055, -0.05, 0.11, 0.1, 0.015);
        fillStroke(ctx, 'rgba(255,255,255,0.38)', 'rgba(255,255,255,0.7)', 0.005);
        ctx.restore();
      }
    }
    if (kind.bubbles) {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 0.004;
      for (let i = 0; i < 16; i++) {
        const x = -0.17 + rnd() * 0.34;
        const speed = 0.08 + rnd() * 0.08;
        const y = 0.55 - (((t * speed + rnd()) % 1) * (0.55 - top));
        circle(ctx, x, y, 0.008 + rnd() * 0.006);
        ctx.stroke();
      }
    }
    ctx.restore();
    if (kind.id === 'milkshake') {
      // A cloud of cream on top.
      for (const [x, y, r] of [[-0.14, -0.36, 0.09], [0.12, -0.37, 0.09], [0, -0.4, 0.11], [-0.05, -0.5, 0.08], [0.06, -0.52, 0.07], [0, -0.6, 0.05]]) {
        circle(ctx, x, y, r);
        fillStroke(ctx, '#fffdf8', 'rgba(150,130,120,0.4)', 0.005);
      }
    }
    // The front of the glass.
    glassPath(ctx);
    fillStroke(ctx, 'rgba(225,242,255,0.18)', 'rgba(110,140,165,0.7)', 0.007);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 0.02;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.19, -0.28);
    ctx.lineTo(-0.155, 0.45);
    ctx.stroke();
    ellipse(ctx, 0, -0.36, 0.25, 0.03);
    ctx.strokeStyle = 'rgba(110,140,165,0.6)';
    ctx.lineWidth = 0.006;
    ctx.stroke();
    drawToppings(ctx, 'drink', d, opts);
  }

  // ---------- toppings ----------

  const DRAW = {};

  // --- shared ---

  DRAW.olive = (ctx) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.034, 0.03, 0, 0, TAU);
    ctx.ellipse(0, 0, 0.013, 0.012, 0, 0, TAU);
    ctx.fillStyle = '#2a2a2e';
    ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 0.003;
    ctx.stroke();
    shine(ctx, -0.014, -0.016, 0.01, 0.005, 0.45);
  };

  DRAW.corn = (ctx, rnd) => {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + rnd();
      const d = i ? 0.03 + rnd() * 0.012 : 0;
      ctx.save();
      ctx.translate(Math.cos(a) * d, Math.sin(a) * d);
      ctx.rotate(rnd() * TAU);
      ctx.beginPath();
      ctx.roundRect(-0.012, -0.011, 0.024, 0.022, 0.008);
      fillStroke(ctx, '#f6cf3f', 'rgba(170,120,20,0.6)', 0.003);
      shine(ctx, -0.004, -0.004, 0.005, 0.003, 0.6);
      ctx.restore();
    }
  };

  // --- pizza ---

  DRAW.pepperoni = (ctx, rnd) => {
    circle(ctx, 0, 0, 0.06);
    const g = ctx.createRadialGradient(-0.01, -0.015, 0.005, 0, 0, 0.06);
    g.addColorStop(0, '#d9503a');
    g.addColorStop(1, '#a92a1f');
    fillStroke(ctx, g, 'rgba(90,20,10,0.5)', 0.004);
    ctx.fillStyle = 'rgba(120,20,15,0.5)';
    for (let i = 0; i < 6; i++) {
      const a = rnd() * TAU;
      const d = rnd() * 0.04;
      circle(ctx, Math.cos(a) * d, Math.sin(a) * d, 0.006 + rnd() * 0.005);
      ctx.fill();
    }
    shine(ctx, -0.022, -0.026, 0.016, 0.007, 0.35);
  };

  DRAW.mushroom = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-0.06, 0.005);
    ctx.bezierCurveTo(-0.06, -0.06, 0.06, -0.06, 0.06, 0.005);
    ctx.quadraticCurveTo(0.04, 0.02, 0.02, 0.016);
    ctx.lineTo(0.022, 0.055);
    ctx.quadraticCurveTo(0, 0.064, -0.022, 0.055);
    ctx.lineTo(-0.02, 0.016);
    ctx.quadraticCurveTo(-0.04, 0.02, -0.06, 0.005);
    ctx.closePath();
    fillStroke(ctx, '#efe2cc', '#9c7a58', 0.006);
    ctx.strokeStyle = 'rgba(150,110,70,0.5)';
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(-0.045, -0.002);
    ctx.quadraticCurveTo(0, -0.04, 0.045, -0.002);
    ctx.stroke();
  };

  DRAW.pepper = (ctx) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2f8a3c';
    ctx.lineWidth = 0.024;
    ctx.beginPath();
    ctx.arc(0, 0.03, 0.05, -Math.PI * 0.9, -Math.PI * 0.1);
    ctx.stroke();
    ctx.strokeStyle = '#5fc068';
    ctx.lineWidth = 0.009;
    ctx.stroke();
  };

  DRAW.onion = (ctx) => {
    ctx.lineCap = 'round';
    for (const [r, w, c] of [[0.05, 0.012, '#9a4f9e'], [0.05, 0.005, '#e7c8eb'], [0.034, 0.008, '#c58ac9']]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(0, 0.015, r, -Math.PI * 1.05, Math.PI * 0.05);
      ctx.stroke();
    }
  };

  DRAW.pineapple = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-0.05, -0.035);
    ctx.quadraticCurveTo(0, -0.055, 0.05, -0.035);
    ctx.lineTo(0.02, 0.045);
    ctx.lineTo(-0.02, 0.045);
    ctx.closePath();
    fillStroke(ctx, '#f8d75a', 'rgba(190,140,30,0.7)', 0.005);
    ctx.strokeStyle = 'rgba(255,250,200,0.8)';
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(0, -0.04);
    ctx.lineTo(0, 0.04);
    ctx.moveTo(-0.025, -0.035);
    ctx.lineTo(-0.01, 0.04);
    ctx.moveTo(0.025, -0.035);
    ctx.lineTo(0.01, 0.04);
    ctx.stroke();
  };

  DRAW.ham = (ctx, rnd) => {
    ctx.beginPath();
    ctx.roundRect(-0.048, -0.042, 0.096, 0.084, 0.018);
    fillStroke(ctx, '#f3a0a6', 'rgba(170,70,80,0.55)', 0.004);
    ctx.strokeStyle = 'rgba(255,230,232,0.8)';
    ctx.lineWidth = 0.005;
    ctx.beginPath();
    ctx.moveTo(-0.03, -0.01 + rnd() * 0.01);
    ctx.quadraticCurveTo(0, 0.02, 0.03, -0.015);
    ctx.stroke();
  };

  DRAW.sausage = (ctx, rnd) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + rnd();
      const d = i ? 0.032 : 0;
      blob(ctx, Math.cos(a) * d, Math.sin(a) * d, 0.02 + rnd() * 0.008, rnd, 0.35);
      fillStroke(ctx, i % 2 ? '#8b4b2a' : '#9c5a35', 'rgba(60,25,10,0.5)', 0.003);
    }
  };

  DRAW.tomato = (ctx) => {
    circle(ctx, 0, 0, 0.058);
    fillStroke(ctx, '#e2412b', 'rgba(130,20,10,0.5)', 0.004);
    circle(ctx, 0, 0, 0.046);
    ctx.fillStyle = '#f2694f';
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      ellipse(ctx, Math.cos(a) * 0.024, Math.sin(a) * 0.024, 0.014, 0.01, a);
      ctx.fillStyle = '#f9b07a';
      ctx.fill();
      ctx.fillStyle = '#f7e08a';
      circle(ctx, Math.cos(a) * 0.026, Math.sin(a) * 0.026, 0.004);
      ctx.fill();
    }
  };

  DRAW.basil = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-0.06, 0);
    ctx.quadraticCurveTo(-0.01, -0.05, 0.06, 0);
    ctx.quadraticCurveTo(-0.01, 0.05, -0.06, 0);
    ctx.closePath();
    fillStroke(ctx, '#2f8f3a', 'rgba(20,60,20,0.5)', 0.004);
    ctx.strokeStyle = 'rgba(200,240,190,0.6)';
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(-0.055, 0);
    ctx.lineTo(0.05, 0);
    ctx.stroke();
  };

  DRAW.jalapeno = (ctx) => {
    circle(ctx, 0, 0, 0.036);
    fillStroke(ctx, '#3f9b43', 'rgba(20,70,20,0.6)', 0.004);
    circle(ctx, 0, 0, 0.026);
    ctx.fillStyle = '#d7ecb5';
    ctx.fill();
    ctx.fillStyle = '#fff6d6';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      circle(ctx, Math.cos(a) * 0.012, Math.sin(a) * 0.012, 0.004);
      ctx.fill();
    }
  };

  DRAW.chicken = (ctx, rnd) => {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + rnd();
      blob(ctx, Math.cos(a) * 0.024, Math.sin(a) * 0.024, 0.022 + rnd() * 0.006, rnd, 0.25);
      fillStroke(ctx, '#f1d9b0', 'rgba(150,100,50,0.6)', 0.003);
      ctx.strokeStyle = 'rgba(190,130,60,0.6)';
      ctx.lineWidth = 0.004;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 0.024 - 0.01, Math.sin(a) * 0.024);
      ctx.lineTo(Math.cos(a) * 0.024 + 0.01, Math.sin(a) * 0.024 - 0.006);
      ctx.stroke();
    }
  };

  DRAW.spinach = (ctx) => {
    for (const [x, y, r] of [[-0.018, 0, -0.5], [0.02, 0.008, 0.7]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r);
      ctx.beginPath();
      ctx.moveTo(0, 0.035);
      ctx.bezierCurveTo(-0.035, 0.01, -0.025, -0.04, 0, -0.045);
      ctx.bezierCurveTo(0.025, -0.04, 0.035, 0.01, 0, 0.035);
      fillStroke(ctx, '#2d6f34', 'rgba(15,45,15,0.6)', 0.003);
      ctx.strokeStyle = 'rgba(190,230,170,0.6)';
      ctx.lineWidth = 0.003;
      ctx.beginPath();
      ctx.moveTo(0, 0.03);
      ctx.lineTo(0, -0.035);
      ctx.stroke();
      ctx.restore();
    }
  };

  DRAW.friedegg = (ctx, rnd) => {
    blob(ctx, 0, 0, 0.062, rnd, 0.22);
    fillStroke(ctx, '#fffdf6', 'rgba(170,150,120,0.5)', 0.004);
    circle(ctx, 0.006, -0.004, 0.026);
    const g = ctx.createRadialGradient(0, -0.01, 0.004, 0.006, -0.004, 0.026);
    g.addColorStop(0, '#ffd55a');
    g.addColorStop(1, '#f5a623');
    fillStroke(ctx, g, 'rgba(190,120,20,0.5)', 0.003);
    shine(ctx, -0.004, -0.014, 0.008, 0.004, 0.7);
  };

  DRAW.anchovy = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-0.06, 0);
    ctx.quadraticCurveTo(-0.01, -0.022, 0.05, -0.004);
    ctx.lineTo(0.068, -0.016);
    ctx.lineTo(0.064, 0.012);
    ctx.lineTo(0.05, 0.004);
    ctx.quadraticCurveTo(-0.01, 0.022, -0.06, 0);
    ctx.closePath();
    fillStroke(ctx, '#8a6d5c', 'rgba(60,40,30,0.6)', 0.003);
    ctx.strokeStyle = 'rgba(220,215,225,0.8)';
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(-0.05, 0);
    ctx.quadraticCurveTo(0, -0.01, 0.045, 0);
    ctx.stroke();
  };

  DRAW.redpepper = (ctx) => {
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#c92a2a';
    ctx.lineWidth = 0.024;
    ctx.beginPath();
    ctx.arc(0, 0.03, 0.05, -Math.PI * 0.9, -Math.PI * 0.1);
    ctx.stroke();
    ctx.strokeStyle = '#f06a5a';
    ctx.lineWidth = 0.009;
    ctx.stroke();
  };

  DRAW.parmesan = (ctx, rnd) => {
    for (let i = 0; i < 14; i++) {
      const a = rnd() * TAU;
      const d = Math.sqrt(rnd()) * 0.055;
      ctx.save();
      ctx.translate(Math.cos(a) * d, Math.sin(a) * d);
      ctx.rotate(rnd() * TAU);
      ctx.beginPath();
      ctx.moveTo(-0.008, -0.004);
      ctx.lineTo(0.009, -0.006);
      ctx.lineTo(0.006, 0.006);
      ctx.lineTo(-0.007, 0.005);
      ctx.closePath();
      fillStroke(ctx, '#fff6dc', 'rgba(170,150,100,0.6)', 0.002);
      ctx.restore();
    }
  };

  DRAW.oregano = (ctx, rnd) => {
    for (let i = 0; i < 22; i++) {
      const a = rnd() * TAU;
      const d = Math.sqrt(rnd()) * 0.055;
      ctx.fillStyle = i % 3 ? '#4f7a2a' : '#6d9a3a';
      ellipse(ctx, Math.cos(a) * d, Math.sin(a) * d, 0.004 + rnd() * 0.004, 0.003, rnd() * TAU);
      ctx.fill();
    }
  };

  DRAW.letter = (ctx, rnd, time, t) => {
    // Canvas text is drawn large and scaled down, because tiny font sizes render badly.
    const ink = byId(INKS, t.ink);
    const ch = t.ch || 'A';
    ctx.scale(0.001, 0.001);
    ctx.font = '900 100px ui-rounded, "Arial Rounded MT Bold", "Nunito", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 16;
    ctx.strokeStyle = 'rgba(60,25,10,0.4)';
    ctx.strokeText(ch, 0, 6);
    ctx.fillStyle = ink.color;
    ctx.fillText(ch, 0, 6);
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.rect(-80, -50, 160, 34);
    ctx.clip();
    ctx.fillText(ch, 0, 6);
    ctx.restore();
  };

  // --- salad ---

  DRAW.cherrytomato = (ctx) => {
    circle(ctx, 0, 0, 0.042);
    fillStroke(ctx, '#e43d2c', 'rgba(130,20,10,0.5)', 0.004);
    circle(ctx, 0, 0, 0.032);
    ctx.fillStyle = '#f46a50';
    ctx.fill();
    ctx.fillStyle = '#f8d77e';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      ellipse(ctx, Math.cos(a) * 0.017, Math.sin(a) * 0.017, 0.005, 0.0035, a);
      ctx.fill();
    }
    shine(ctx, -0.016, -0.02, 0.01, 0.005, 0.5);
  };

  DRAW.cucumber = (ctx, rnd) => {
    circle(ctx, 0, 0, 0.05);
    fillStroke(ctx, '#2f7a34', 'rgba(20,60,20,0.6)', 0.004);
    circle(ctx, 0, 0, 0.043);
    ctx.fillStyle = '#cfeaa8';
    ctx.fill();
    circle(ctx, 0, 0, 0.022);
    ctx.fillStyle = '#e8f6cf';
    ctx.fill();
    ctx.fillStyle = '#f7fbe8';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + rnd() * 0.3;
      ellipse(ctx, Math.cos(a) * 0.014, Math.sin(a) * 0.014, 0.005, 0.003, a);
      ctx.fill();
    }
  };

  DRAW.carrot = (ctx, rnd) => {
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a = rnd() * Math.PI;
      const dx = Math.cos(a) * 0.045;
      const dy = Math.sin(a) * 0.045;
      const ox = (rnd() - 0.5) * 0.03;
      const oy = (rnd() - 0.5) * 0.03;
      ctx.strokeStyle = 'rgba(160,70,10,0.6)';
      ctx.lineWidth = 0.016;
      ctx.beginPath();
      ctx.moveTo(ox - dx, oy - dy);
      ctx.quadraticCurveTo(ox, oy + 0.01, ox + dx, oy + dy);
      ctx.stroke();
      ctx.strokeStyle = '#f28b2c';
      ctx.lineWidth = 0.011;
      ctx.stroke();
    }
  };

  DRAW.crouton = (ctx) => {
    ctx.beginPath();
    ctx.roundRect(-0.033, -0.033, 0.066, 0.066, 0.012);
    fillStroke(ctx, '#e0a752', 'rgba(130,70,20,0.6)', 0.004);
    ctx.beginPath();
    ctx.roundRect(-0.022, -0.022, 0.044, 0.044, 0.008);
    ctx.fillStyle = '#f1c77d';
    ctx.fill();
    ctx.fillStyle = 'rgba(150,90,30,0.5)';
    for (const [x, y] of [[-0.01, -0.008], [0.012, 0.004], [-0.004, 0.013]]) {
      circle(ctx, x, y, 0.003);
      ctx.fill();
    }
  };

  DRAW.egg = (ctx) => {
    ellipse(ctx, 0, 0, 0.058, 0.044);
    fillStroke(ctx, '#fffdf7', 'rgba(150,140,120,0.5)', 0.004);
    circle(ctx, 0, 0, 0.025);
    fillStroke(ctx, '#f9c933', 'rgba(200,140,20,0.5)', 0.003);
  };

  DRAW.cheese = (ctx) => {
    ctx.beginPath();
    ctx.roundRect(-0.03, -0.03, 0.06, 0.06, 0.008);
    fillStroke(ctx, '#f7cf47', 'rgba(170,120,20,0.6)', 0.004);
    ctx.beginPath();
    ctx.moveTo(-0.03, -0.012);
    ctx.lineTo(-0.012, -0.03);
    ctx.lineTo(0.03, -0.03);
    ctx.lineTo(0.03, -0.012);
    ctx.fillStyle = 'rgba(255,245,190,0.6)';
    ctx.fill();
  };

  DRAW.avocado = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(-0.06, 0.01);
    ctx.quadraticCurveTo(-0.02, -0.05, 0.06, -0.025);
    ctx.quadraticCurveTo(0.02, 0.01, -0.06, 0.01);
    ctx.closePath();
    fillStroke(ctx, '#c4dc7a', '#3f5c22', 0.008);
    ctx.strokeStyle = 'rgba(255,255,220,0.6)';
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(-0.04, 0);
    ctx.quadraticCurveTo(0, -0.025, 0.04, -0.022);
    ctx.stroke();
  };

  DRAW.strawberry = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(0, 0.05);
    ctx.bezierCurveTo(-0.07, 0.0, -0.045, -0.05, 0, -0.04);
    ctx.bezierCurveTo(0.045, -0.05, 0.07, 0.0, 0, 0.05);
    ctx.closePath();
    fillStroke(ctx, '#e8384f', 'rgba(130,20,30,0.5)', 0.004);
    ctx.beginPath();
    ctx.moveTo(0, 0.035);
    ctx.bezierCurveTo(-0.045, 0.0, -0.03, -0.03, 0, -0.025);
    ctx.bezierCurveTo(0.03, -0.03, 0.045, 0.0, 0, 0.035);
    ctx.fillStyle = '#ff8e9a';
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    for (const [x, y] of [[-0.02, -0.01], [0.02, -0.01], [0, 0.012], [-0.012, 0.025], [0.012, 0.025]]) {
      ellipse(ctx, x, y, 0.003, 0.0045);
      ctx.fill();
    }
  };

  DRAW.blueberry = (ctx) => {
    for (const [x, y] of [[-0.022, 0.012], [0.022, 0.012], [0, -0.02]]) {
      circle(ctx, x, y, 0.024);
      fillStroke(ctx, '#3d4a9c', 'rgba(20,20,60,0.6)', 0.004);
      ctx.strokeStyle = 'rgba(200,210,255,0.6)';
      ctx.lineWidth = 0.003;
      ctx.beginPath();
      ctx.moveTo(x - 0.006, y);
      ctx.lineTo(x + 0.006, y);
      ctx.moveTo(x, y - 0.006);
      ctx.lineTo(x, y + 0.006);
      ctx.stroke();
      shine(ctx, x - 0.01, y - 0.01, 0.006, 0.003, 0.5);
    }
  };

  DRAW.walnut = (ctx, rnd) => {
    blob(ctx, 0, 0, 0.04, rnd, 0.2);
    fillStroke(ctx, '#b07a45', 'rgba(80,40,10,0.6)', 0.004);
    ctx.strokeStyle = 'rgba(90,50,20,0.55)';
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(0, -0.035);
    ctx.lineTo(0, 0.035);
    ctx.moveTo(-0.025, -0.015);
    ctx.quadraticCurveTo(-0.01, 0, -0.025, 0.015);
    ctx.moveTo(0.025, -0.015);
    ctx.quadraticCurveTo(0.01, 0, 0.025, 0.015);
    ctx.stroke();
  };

  // --- dessert ---

  DRAW.sprinkles = (ctx, rnd) => {
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.011;
    for (let i = 0; i < 12; i++) {
      const a = rnd() * TAU;
      const d = Math.sqrt(rnd()) * 0.06;
      const x = Math.cos(a) * d;
      const y = Math.sin(a) * d;
      const r = rnd() * TAU;
      ctx.strokeStyle = RAINBOW[i % RAINBOW.length];
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(r) * 0.012, y - Math.sin(r) * 0.012);
      ctx.lineTo(x + Math.cos(r) * 0.012, y + Math.sin(r) * 0.012);
      ctx.stroke();
    }
  };

  DRAW.cherry = (ctx) => {
    ctx.strokeStyle = '#4f7a2a';
    ctx.lineWidth = 0.009;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -0.03);
    ctx.quadraticCurveTo(0.01, -0.08, 0.045, -0.1);
    ctx.stroke();
    circle(ctx, 0, 0, 0.042);
    const g = ctx.createRadialGradient(-0.015, -0.015, 0.005, 0, 0, 0.045);
    g.addColorStop(0, '#ff5a6e');
    g.addColorStop(1, '#b3102a');
    fillStroke(ctx, g, 'rgba(90,0,20,0.5)', 0.004);
    shine(ctx, -0.015, -0.017, 0.012, 0.006, 0.7);
  };

  DRAW.wafer = (ctx) => {
    ctx.save();
    ctx.rotate(-0.5);
    ctx.beginPath();
    ctx.roundRect(-0.022, -0.11, 0.044, 0.2, 0.02);
    const g = ctx.createLinearGradient(-0.022, 0, 0.022, 0);
    g.addColorStop(0, '#f1c37e');
    g.addColorStop(1, '#c98e44');
    fillStroke(ctx, g, 'rgba(110,60,20,0.6)', 0.004);
    ctx.strokeStyle = 'rgba(130,70,20,0.55)';
    ctx.lineWidth = 0.004;
    for (let y = -0.09; y < 0.09; y += 0.025) {
      ctx.beginPath();
      ctx.moveTo(-0.022, y);
      ctx.lineTo(0.022, y + 0.014);
      ctx.stroke();
    }
    ctx.restore();
  };

  DRAW.cream = (ctx) => {
    const layers = [[0.03, 0.07, 0.028], [0, 0.052, 0.026], [-0.028, 0.034, 0.022]];
    for (const [y, rx, ry] of layers) {
      ellipse(ctx, 0, y, rx, ry);
      fillStroke(ctx, '#fffdf8', 'rgba(150,130,120,0.45)', 0.004);
    }
    ctx.beginPath();
    ctx.moveTo(-0.018, -0.04);
    ctx.quadraticCurveTo(0, -0.085, 0.012, -0.07);
    ctx.quadraticCurveTo(0.02, -0.05, 0.018, -0.04);
    ctx.closePath();
    fillStroke(ctx, '#fffdf8', 'rgba(150,130,120,0.45)', 0.004);
  };

  DRAW.berry = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(0, 0.05);
    ctx.bezierCurveTo(-0.06, 0.01, -0.05, -0.04, 0, -0.035);
    ctx.bezierCurveTo(0.05, -0.04, 0.06, 0.01, 0, 0.05);
    ctx.closePath();
    fillStroke(ctx, '#e8344c', 'rgba(130,20,30,0.5)', 0.004);
    ctx.fillStyle = '#ffe9a6';
    for (const [x, y] of [[-0.02, -0.012], [0.02, -0.012], [0, 0], [-0.012, 0.018], [0.012, 0.018], [0, -0.024]]) {
      ellipse(ctx, x, y, 0.003, 0.0045);
      ctx.fill();
    }
    ctx.fillStyle = '#3f9b43';
    for (const a of [-0.9, 0, 0.9]) {
      ellipse(ctx, Math.sin(a) * 0.016, -0.04 - Math.cos(a) * 0.006, 0.016, 0.007, a);
      ctx.fill();
    }
  };

  DRAW.chips = (ctx, rnd) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + rnd();
      const d = i ? 0.035 : 0;
      ctx.save();
      ctx.translate(Math.cos(a) * d, Math.sin(a) * d);
      ctx.beginPath();
      ctx.moveTo(0, -0.016);
      ctx.quadraticCurveTo(0.016, 0.01, 0.012, 0.012);
      ctx.lineTo(-0.012, 0.012);
      ctx.quadraticCurveTo(-0.016, 0.01, 0, -0.016);
      fillStroke(ctx, '#4a2a18', 'rgba(20,10,5,0.6)', 0.003);
      ctx.restore();
    }
  };

  DRAW.nuts = (ctx, rnd) => {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + rnd();
      const d = i ? 0.03 + rnd() * 0.01 : 0;
      blob(ctx, Math.cos(a) * d, Math.sin(a) * d, 0.012 + rnd() * 0.006, rnd, 0.4);
      fillStroke(ctx, i % 2 ? '#c99a5e' : '#e0b97c', 'rgba(110,70,30,0.6)', 0.003);
    }
  };

  DRAW.mint = (ctx) => {
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.rotate(s * 0.6);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-0.025, -0.03, 0, -0.065);
      ctx.quadraticCurveTo(0.025, -0.03, 0, 0);
      fillStroke(ctx, '#3fae4f', 'rgba(20,70,20,0.6)', 0.004);
      ctx.strokeStyle = 'rgba(220,255,210,0.7)';
      ctx.lineWidth = 0.003;
      ctx.beginPath();
      ctx.moveTo(0, -0.005);
      ctx.lineTo(0, -0.055);
      ctx.stroke();
      ctx.restore();
    }
  };

  DRAW.cookie = (ctx, rnd) => {
    blob(ctx, 0, 0, 0.05, rnd, 0.08);
    fillStroke(ctx, '#d9a25e', 'rgba(110,60,20,0.6)', 0.004);
    ctx.fillStyle = '#4a2a18';
    for (let i = 0; i < 6; i++) {
      const a = rnd() * TAU;
      const d = rnd() * 0.035;
      ellipse(ctx, Math.cos(a) * d, Math.sin(a) * d, 0.007, 0.006, rnd() * TAU);
      ctx.fill();
    }
  };

  DRAW.heart = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(0, 0.04);
    ctx.bezierCurveTo(-0.06, 0, -0.04, -0.05, 0, -0.022);
    ctx.bezierCurveTo(0.04, -0.05, 0.06, 0, 0, 0.04);
    ctx.closePath();
    fillStroke(ctx, '#ff6f9f', 'rgba(150,30,70,0.5)', 0.004);
    shine(ctx, -0.018, -0.018, 0.01, 0.005, 0.6);
  };

  DRAW.star = (ctx) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU;
      const r = i % 2 ? 0.022 : 0.05;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    fillStroke(ctx, '#ffd23f', 'rgba(170,120,10,0.6)', 0.004);
    shine(ctx, -0.01, -0.012, 0.008, 0.004, 0.6);
  };

  DRAW.candle = (ctx, rnd, time) => {
    ctx.beginPath();
    ctx.roundRect(-0.014, -0.14, 0.028, 0.14, 0.006);
    fillStroke(ctx, '#8fd3ff', 'rgba(40,80,120,0.5)', 0.004);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 0.006;
    for (let y = -0.12; y < 0; y += 0.035) {
      ctx.beginPath();
      ctx.moveTo(-0.014, y);
      ctx.lineTo(0.014, y + 0.018);
      ctx.stroke();
    }
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(0, -0.14);
    ctx.lineTo(0, -0.155);
    ctx.stroke();
    const fl = 1 + Math.sin((time || 0) * 9 + rnd() * 6) * 0.08;
    ctx.save();
    ctx.translate(0, -0.158);
    ctx.scale(1, fl);
    ctx.beginPath();
    ctx.moveTo(0, -0.05);
    ctx.quadraticCurveTo(0.024, -0.012, 0, 0.004);
    ctx.quadraticCurveTo(-0.024, -0.012, 0, -0.05);
    ctx.fillStyle = '#ffb703';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -0.03);
    ctx.quadraticCurveTo(0.011, -0.008, 0, 0.002);
    ctx.quadraticCurveTo(-0.011, -0.008, 0, -0.03);
    ctx.fillStyle = '#fff3b0';
    ctx.fill();
    ctx.restore();
  };

  // --- drinks ---

  DRAW.lemon = (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 0.02, 0.06, Math.PI, 0);
    ctx.closePath();
    fillStroke(ctx, '#ffe14d', 'rgba(170,130,10,0.7)', 0.005);
    ctx.beginPath();
    ctx.arc(0, 0.02, 0.048, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#fff4a8';
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,200,60,0.9)';
    ctx.lineWidth = 0.004;
    for (let i = 1; i < 5; i++) {
      const a = Math.PI + (i / 5) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(0, 0.02);
      ctx.lineTo(Math.cos(a) * 0.046, 0.02 + Math.sin(a) * 0.046);
      ctx.stroke();
    }
  };

  DRAW.orangeslice = (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 0.02, 0.062, Math.PI, 0);
    ctx.closePath();
    fillStroke(ctx, '#ff9a2e', 'rgba(170,80,10,0.7)', 0.005);
    ctx.beginPath();
    ctx.arc(0, 0.02, 0.05, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#ffc56a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,0.9)';
    ctx.lineWidth = 0.004;
    for (let i = 1; i < 5; i++) {
      const a = Math.PI + (i / 5) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(0, 0.02);
      ctx.lineTo(Math.cos(a) * 0.048, 0.02 + Math.sin(a) * 0.048);
      ctx.stroke();
    }
  };

  DRAW.umbrella = (ctx) => {
    ctx.strokeStyle = '#b98b5a';
    ctx.lineWidth = 0.008;
    ctx.beginPath();
    ctx.moveTo(0, -0.06);
    ctx.lineTo(0.03, 0.08);
    ctx.stroke();
    const cols = ['#ff5d73', '#ffd23f', '#4d96ff', '#5cc96b'];
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -0.13);
      ctx.arc(0, -0.06, 0.09, Math.PI + (i / 4) * Math.PI, Math.PI + ((i + 1) / 4) * Math.PI);
      ctx.closePath();
      fillStroke(ctx, cols[i], 'rgba(60,30,30,0.35)', 0.003);
    }
  };

  DRAW.ice = (ctx) => {
    ctx.beginPath();
    ctx.roundRect(-0.045, -0.045, 0.09, 0.09, 0.016);
    fillStroke(ctx, 'rgba(220,240,255,0.75)', 'rgba(140,180,210,0.9)', 0.005);
    shine(ctx, -0.018, -0.02, 0.016, 0.008, 0.85);
  };

  DRAW.marshmallow = (ctx) => {
    ctx.beginPath();
    ctx.roundRect(-0.04, -0.035, 0.08, 0.07, 0.022);
    fillStroke(ctx, '#fffdf8', 'rgba(160,140,140,0.6)', 0.004);
    ctx.beginPath();
    ctx.roundRect(0.0, -0.03, 0.065, 0.06, 0.02);
    fillStroke(ctx, '#ffd9e6', 'rgba(170,120,140,0.6)', 0.004);
  };

  function toppingInfo(dish, type) {
    return (TOPPING_BY_ID[dish] || {})[type] || { r: 0.05, cy: 0 };
  }

  function toppingReach(dish, t) {
    const info = toppingInfo(dish, t.type);
    const s = (t.size || 1) * (TOPPING_SCALE[dish] || 1);
    return { r: info.r * s, cy: (info.cy || 0) * s };
  }

  /** Draw one topping. scale: 0..1 for popping in. */
  function drawTopping(ctx, t, time, scale, dish) {
    const fn = DRAW[t.type];
    if (!fn || scale <= 0) return;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(t.rot || 0);
    const s = (t.size || 1) * (scale == null ? 1 : scale) * (TOPPING_SCALE[dish] || 1);
    ctx.scale(s, s);
    fn(ctx, seededRandom(t.seed || 7), time, t);
    ctx.restore();
  }

  function drawToppings(ctx, dish, item, opts) {
    if (opts.toppings === false) return;
    for (const t of item.toppings || []) {
      drawTopping(ctx, t, opts.time, opts.toppingScale ? opts.toppingScale(t) : 1, dish);
    }
  }

  /** Draw any dish. opts: { time, plate (default true), toppings (default true), toppingScale(t) } */
  function drawDish(ctx, item, opts) {
    if (item.dish === 'drink') drawDrink(ctx, item, opts);
    else if (item.dish === 'salad') drawSalad(ctx, item, opts);
    else if (item.dish === 'dessert') drawDessert(ctx, item, opts);
    else drawPizza(ctx, item, opts);
  }

  global.Pizzeria = {
    RAINBOW,
    DISHES,
    CRUSTS,
    SHAPES,
    INKS,
    SAUCES,
    CHEESES,
    BOWL_PATTERNS,
    GREENS,
    BREADS,
    DRESSINGS,
    CONTAINERS,
    FLAVORS,
    DESSERT_SAUCES,
    DESSERT_KINDS,
    CAKE_FLAVORS,
    CANNOLI_ENDS,
    COOKIES,
    DRINKS,
    SHAKE_FLAVORS,
    TOPPINGS,
    TOPPING_BY_ID,
    BOUNDS,
    toppingReach,
    drawDish,
    drawTopping,
    shade,
  };
})(window);

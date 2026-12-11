/*
 * Drawing for the sushi bar: nigiri, maki rolls, appetizers, desserts and
 * drinks, each on a plate.
 *
 * Everything is drawn in "unit" coordinates with (0, 0) near the middle of
 * the plate, seen a little from above. A plate is about 1.5 units across.
 * y grows downwards. Garnishes store their position in the same units, so
 * a dish can be drawn at any size.
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const RICE = '#fbfaf3';
  const NORI = '#22362a';
  const OUTLINE = 'rgba(60,40,30,0.35)';

  // ---------- what can be made ----------

  const DISHES = [
    { id: 'nigiri', label: 'Nigiri', many: 'Nigiri', icon: '🍣' },
    { id: 'maki', label: 'Maki roll', many: 'Maki rolls', icon: '🍥' },
    { id: 'appetizer', label: 'Appetizer', many: 'Appetizers', icon: '🥟' },
    { id: 'dessert', label: 'Dessert', many: 'Desserts', icon: '🍡' },
    { id: 'drink', label: 'Drink', many: 'Drinks', icon: '🍵' },
  ];

  const PLATES = [
    { id: 'round', label: 'Round' },
    { id: 'square', label: 'Square' },
    { id: 'long', label: 'Long' },
    { id: 'board', label: 'Wood board' },
    { id: 'boat', label: 'Sushi boat' },
    { id: 'leaf', label: 'Leaf' },
  ];
  const COLORED_PLATES = ['round', 'square', 'long'];

  const FISH = [
    { id: 'tuna', label: 'Tuna', color: '#d42f45' },
    { id: 'salmon', label: 'Salmon', color: '#ff8a5b' },
    { id: 'yellowtail', label: 'Yellowtail', color: '#f7d6c8' },
    { id: 'shrimp', label: 'Shrimp', color: '#ff7a4d' },
    { id: 'eel', label: 'Eel', color: '#8a4a22' },
    { id: 'egg', label: 'Egg', color: '#ffd84a' },
    { id: 'octopus', label: 'Octopus', color: '#b8405f' },
    { id: 'scallop', label: 'Scallop', color: '#fff1dc' },
    { id: 'roe', label: 'Salmon roe', color: '#ff6a1f' },
    { id: 'avocado', label: 'Avocado', color: '#9fcf5a' },
  ];

  const ROLLS = [
    { id: 'hoso', label: 'Thin', r: 0.12 },
    { id: 'ura', label: 'Inside out', r: 0.15 },
    { id: 'futo', label: 'Big', r: 0.19 },
  ];

  const COATINGS = [
    { id: 'plain', label: 'Plain rice' },
    { id: 'sesame', label: 'Sesame' },
    { id: 'black', label: 'Black sesame' },
    { id: 'tobiko', label: 'Orange roe' },
    { id: 'green', label: 'Green roe' },
  ];

  const MAKI_SAUCES = [
    { id: 'none', label: 'None' },
    { id: 'mayo', label: 'Spicy mayo', color: '#ff9a52' },
    { id: 'eel', label: 'Sweet sauce', color: '#5a2a14' },
    { id: 'both', label: 'Both' },
  ];

  const FILLINGS = [
    { id: 'cucumber', label: 'Cucumber', color: '#4f9a3a' },
    { id: 'avocado', label: 'Avocado', color: '#a6d15a' },
    { id: 'tuna', label: 'Tuna', color: '#d42f45' },
    { id: 'salmon', label: 'Salmon', color: '#ff8a5b' },
    { id: 'crab', label: 'Crab', color: '#e8473a' },
    { id: 'egg', label: 'Egg', color: '#ffd84a' },
    { id: 'carrot', label: 'Carrot', color: '#ff8c1a' },
    { id: 'shrimp', label: 'Shrimp tempura', color: '#e7a548' },
    { id: 'cheese', label: 'Cream cheese', color: '#fffaf0' },
    { id: 'mango', label: 'Mango', color: '#ffb52e' },
  ];

  const APPETIZERS = [
    { id: 'gyoza', label: 'Gyoza' },
    { id: 'tempura', label: 'Tempura' },
    { id: 'edamame', label: 'Edamame' },
    { id: 'miso', label: 'Miso soup' },
    { id: 'takoyaki', label: 'Takoyaki' },
    { id: 'seaweed', label: 'Seaweed salad' },
  ];

  const GYOZA_STYLES = [
    { id: 'fried', label: 'Pan fried' },
    { id: 'steamed', label: 'Steamed' },
  ];

  const TEMPURA = [
    { id: 'shrimp', label: 'Shrimp', color: '#ff7a4d' },
    { id: 'sweetpotato', label: 'Sweet potato', color: '#8a3f8f' },
    { id: 'pumpkin', label: 'Pumpkin', color: '#ff9f1c' },
    { id: 'pepper', label: 'Green pepper', color: '#4f9a3a' },
    { id: 'mushroom', label: 'Mushroom', color: '#7a4a2e' },
  ];

  const DESSERTS = [
    { id: 'icecream', label: 'Ice cream' },
    { id: 'fruit', label: 'Seasonal fruit' },
    { id: 'mochi', label: 'Mochi' },
    { id: 'dango', label: 'Dango' },
    { id: 'dorayaki', label: 'Dorayaki' },
    { id: 'taiyaki', label: 'Taiyaki' },
    { id: 'tempuraice', label: 'Tempura ice cream' },
  ];

  const ICE_FLAVORS = [
    { id: 'greentea', label: 'Green tea', color: '#a3c96b' },
    { id: 'blacksesame', label: 'Black sesame', color: '#6a6663' },
    { id: 'redbean', label: 'Red bean', color: '#cfa0a0' },
    { id: 'vanilla', label: 'Vanilla', color: '#fff4d6' },
    { id: 'mango', label: 'Mango', color: '#ffc24b' },
    { id: 'yuzu', label: 'Yuzu', color: '#fff07a' },
    { id: 'sakura', label: 'Cherry blossom', color: '#ffc6d9' },
    { id: 'hojicha', label: 'Roasted tea', color: '#bf916a' },
  ];

  const MOCHI_FLAVORS = [
    { id: 'strawberry', label: 'Strawberry', color: '#ffb3c8' },
    { id: 'greentea', label: 'Green tea', color: '#b6d98a' },
    { id: 'vanilla', label: 'Vanilla', color: '#fdf7ea' },
    { id: 'mango', label: 'Mango', color: '#ffd36b' },
    { id: 'chocolate', label: 'Chocolate', color: '#9a6a4c' },
    { id: 'ube', label: 'Purple yam', color: '#b99be6' },
  ];

  const SEASONS = [
    { id: 'spring', label: 'Spring' },
    { id: 'summer', label: 'Summer' },
    { id: 'autumn', label: 'Autumn' },
    { id: 'winter', label: 'Winter' },
  ];

  const DANGO = [
    { id: 'hanami', label: 'Pink, white, green' },
    { id: 'mitarashi', label: 'Sweet glaze' },
    { id: 'anko', label: 'Red bean' },
  ];

  const STAMPS = [
    { id: 'none', label: 'Plain' },
    { id: 'smile', label: 'Smile' },
    { id: 'cat', label: 'Cat' },
    { id: 'heart', label: 'Heart' },
    { id: 'star', label: 'Star' },
  ];

  const TAIYAKI_FILLINGS = [
    { id: 'redbean', label: 'Red bean', color: '#6e2b2b' },
    { id: 'custard', label: 'Custard', color: '#ffd96b' },
    { id: 'chocolate', label: 'Chocolate', color: '#5a3320' },
    { id: 'greentea', label: 'Green tea cream', color: '#a3c96b' },
  ];

  const DESSERT_SAUCES = [
    { id: 'chocolate', label: 'Chocolate', color: '#5a3320' },
    { id: 'caramel', label: 'Caramel', color: '#c9813a' },
    { id: 'strawberry', label: 'Strawberry', color: '#e2334f' },
    { id: 'honey', label: 'Honey', color: '#f2b631' },
  ];

  const DRINKS = [
    { id: 'greentea', label: 'Green tea' },
    { id: 'matcha', label: 'Matcha' },
    { id: 'barley', label: 'Iced barley tea' },
    { id: 'ramune', label: 'Ramune soda' },
    { id: 'melonsoda', label: 'Melon soda float' },
  ];

  const RAMUNE = [
    { id: 'original', label: 'Original', color: '#d9f1ff' },
    { id: 'strawberry', label: 'Strawberry', color: '#ffb3c8' },
    { id: 'melon', label: 'Melon', color: '#a8e88a' },
    { id: 'grape', label: 'Grape', color: '#c4a6f0' },
    { id: 'peach', label: 'Peach', color: '#ffd0b0' },
  ];

  // Garnishes go on any dish: tap to add, drag to move. r is how far a tap reaches.
  const GARNISHES = [
    { id: 'wasabi', label: 'Wasabi', r: 0.06 },
    { id: 'ginger', label: 'Ginger', r: 0.08 },
    { id: 'baran', label: 'Bamboo leaf', r: 0.12 },
    { id: 'shiso', label: 'Shiso leaf', r: 0.09 },
    { id: 'lemon', label: 'Lemon', r: 0.06 },
    { id: 'soy', label: 'Soy sauce', r: 0.09 },
    { id: 'chopsticks', label: 'Chopsticks', r: 0.12 },
    { id: 'sesame', label: 'Sesame', r: 0.06 },
    { id: 'onion', label: 'Green onion', r: 0.05 },
    { id: 'sakura', label: 'Cherry blossom', r: 0.05 },
    { id: 'maple', label: 'Maple leaf', r: 0.06 },
    { id: 'kiku', label: 'Flower', r: 0.05 },
    { id: 'heart', label: 'Heart', r: 0.05 },
    { id: 'star', label: 'Star', r: 0.05 },
  ];
  const TOPPINGS = {};
  const TOPPING_BY_ID = {};
  for (const d of DISHES) {
    TOPPINGS[d.id] = GARNISHES;
    TOPPING_BY_ID[d.id] = {};
    for (const g of GARNISHES) TOPPING_BY_ID[d.id][g.id] = g;
  }
  const TOPPING_SCALE = 1.3;

  // The part of the unit plane each dish uses.
  const BOUNDS = {};
  for (const d of DISHES) BOUNDS[d.id] = { x0: -0.82, x1: 0.82, y0: -0.62, y1: 0.56 };

  // ---------- helpers ----------

  const byId = (list, id) => list.find((x) => x.id === id) || list[0];

  function hexToRgb(hex) {
    const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(String(hex));
    if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /** Lighten (amt > 0) or darken (amt < 0) a color. */
  function shade(hex, amt) {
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
    ctx.arc(x, y, Math.max(0.0001, r), 0, TAU);
  }

  function ellipse(ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.0001, rx), Math.max(0.0001, ry), rot || 0, 0, TAU);
  }

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  /** A lumpy round shape. */
  function blob(ctx, x, y, r, rnd, wob, ry) {
    const w = wob == null ? 0.18 : wob;
    const p1 = rnd() * TAU;
    const p2 = rnd() * TAU;
    const k = 2 + Math.floor(rnd() * 3);
    const sy = ry ? ry / r : 1;
    ctx.beginPath();
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * TAU;
      const rr = r * (1 + w * 0.55 * Math.sin(a * k + p1) + w * 0.35 * Math.sin(a * (k + 3) + p2));
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr * sy;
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

  function shine(ctx, x, y, rx, ry, alpha, rot) {
    ctx.fillStyle = `rgba(255,255,255,${alpha == null ? 0.5 : alpha})`;
    ellipse(ctx, x, y, rx, ry, rot == null ? -0.5 : rot);
    ctx.fill();
  }

  function shadow(ctx, x, y, rx, ry, a) {
    ctx.fillStyle = `rgba(60,30,20,${a == null ? 0.16 : a})`;
    ellipse(ctx, x, y, rx, ry);
    ctx.fill();
  }

  /** Rice grains scattered over the current path's area (call with the path set). */
  function grains(ctx, x0, y0, x1, y1, rnd, n, color) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = color || 'rgba(215,210,195,0.9)';
    for (let i = 0; i < n; i++) {
      ellipse(ctx, x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), 0.014, 0.007, rnd() * TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Dots of sesame or roe over the current path's area. */
  function speckle(ctx, x0, y0, x1, y1, rnd, coating) {
    if (coating === 'plain') return;
    ctx.save();
    ctx.clip();
    const n = coating === 'tobiko' || coating === 'green' ? 90 : 40;
    for (let i = 0; i < n; i++) {
      const x = x0 + rnd() * (x1 - x0);
      const y = y0 + rnd() * (y1 - y0);
      if (coating === 'tobiko' || coating === 'green') {
        ctx.fillStyle = coating === 'tobiko' ? '#ff7a1a' : '#6cc24a';
        circle(ctx, x, y, 0.006);
      } else {
        ctx.fillStyle = coating === 'black' || (coating === 'sesame' && i % 3 === 0) ? '#2b2522' : '#f3e3b8';
        ellipse(ctx, x, y, 0.008, 0.004, rnd() * TAU);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * A bowl whose rim is an ellipse at y = 0. fill(ctx) draws what is inside:
   * it can rise above the rim, but stays behind the front wall.
   */
  function drawBowl(ctx, color, rx, depth, fill, foot) {
    const ry = rx * 0.32;
    shadow(ctx, 0.01, depth + 0.01, rx * 0.75, ry * 0.6, 0.2);
    // The outside of the bowl.
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.bezierCurveTo(-rx, depth * 0.75, -rx * 0.55, depth, 0, depth);
    ctx.bezierCurveTo(rx * 0.55, depth, rx, depth * 0.75, rx, 0);
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI, false);
    ctx.closePath();
    const g = ctx.createLinearGradient(-rx, 0, rx, 0);
    g.addColorStop(0, shade(color, 0.25));
    g.addColorStop(0.55, color);
    g.addColorStop(1, shade(color, -0.25));
    fillStroke(ctx, g, OUTLINE, 0.006);
    if (foot) {
      rrect(ctx, -rx * 0.35, depth - 0.012, rx * 0.7, 0.03, 0.01);
      fillStroke(ctx, shade(color, -0.15), OUTLINE, 0.005);
    }
    // The inside.
    ellipse(ctx, 0, 0, rx, ry);
    fillStroke(ctx, shade(color, -0.3), OUTLINE, 0.006);
    ellipse(ctx, 0, 0.004, rx * 0.95, ry * 0.88);
    ctx.fillStyle = shade(color, -0.12);
    ctx.fill();
    if (fill) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-rx * 1.5, -2, rx * 3, 2);
      ctx.ellipse(0, 0, rx * 0.97, ry * 0.9, 0, 0, Math.PI, false);
      ctx.clip();
      fill(ctx);
      ctx.restore();
    }
    // A shine on the front.
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 0.012;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.9, ry * 1.6, 0, Math.PI * 0.62, Math.PI * 0.85);
    ctx.stroke();
  }

  function steam(ctx, xs, y, h, time) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 0.012;
    ctx.lineCap = 'round';
    for (const x of xs) {
      ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const u = i / 12;
        const px = x + Math.sin(u * 6 + time * 1.6 + x * 9) * 0.022;
        const py = y - u * h;
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.globalAlpha = 0.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- plates ----------

  const PLATE_Y = 0.14;

  function woodGrain(ctx, x0, y0, x1, y1, rnd) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(140,85,40,0.25)';
    ctx.lineWidth = 0.004;
    for (let i = 0; i < 9; i++) {
      const y = y0 + ((i + 0.5) / 9) * (y1 - y0);
      const w = (rnd() - 0.5) * 0.02;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.bezierCurveTo(x0 + (x1 - x0) * 0.3, y + w, x0 + (x1 - x0) * 0.7, y - w, x1, y + w * 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlate(ctx, item, rnd) {
    const kind = item.plate || 'round';
    const color = item.plateColor || '#f4f1ea';
    const y = PLATE_Y;
    ctx.save();
    if (kind === 'round') {
      shadow(ctx, 0.02, y + 0.06, 0.72, 0.3);
      ellipse(ctx, 0, y + 0.035, 0.74, 0.32);
      fillStroke(ctx, shade(color, -0.22), OUTLINE, 0.006);
      ellipse(ctx, 0, y, 0.74, 0.32);
      fillStroke(ctx, color, OUTLINE, 0.006);
      ellipse(ctx, 0, y + 0.01, 0.54, 0.22);
      fillStroke(ctx, shade(color, -0.06), 'rgba(60,40,30,0.15)', 0.005);
      shine(ctx, -0.42, y - 0.17, 0.12, 0.025, 0.45, 0.15);
    } else if (kind === 'square' || kind === 'long') {
      const w = kind === 'long' ? 0.8 : 0.7;
      const h = kind === 'long' ? 0.25 : 0.33;
      shadow(ctx, 0.02, y + h + 0.05, w * 0.95, 0.05);
      rrect(ctx, -w, y - h + 0.04, w * 2, h * 2, 0.07);
      fillStroke(ctx, shade(color, -0.22), OUTLINE, 0.006);
      rrect(ctx, -w, y - h, w * 2, h * 2, 0.07);
      fillStroke(ctx, color, OUTLINE, 0.006);
      rrect(ctx, -w + 0.07, y - h + 0.05, w * 2 - 0.14, h * 2 - 0.1, 0.04);
      fillStroke(ctx, shade(color, -0.05), 'rgba(60,40,30,0.15)', 0.005);
      shine(ctx, -w + 0.18, y - h + 0.03, 0.1, 0.012, 0.5, 0);
    } else if (kind === 'board') {
      const wood = '#e2b373';
      shadow(ctx, 0.02, y + 0.36, 0.74, 0.05);
      for (const x of [-0.52, 0.52]) {
        ctx.fillStyle = shade(wood, -0.3);
        ctx.fillRect(x - 0.05, y + 0.27, 0.1, 0.08);
      }
      rrect(ctx, -0.76, y - 0.26 + 0.06, 1.52, 0.54, 0.03);
      fillStroke(ctx, shade(wood, -0.2), OUTLINE, 0.006);
      rrect(ctx, -0.76, y - 0.26, 1.52, 0.54, 0.03);
      fillStroke(ctx, wood, OUTLINE, 0.006);
      rrect(ctx, -0.76, y - 0.26, 1.52, 0.54, 0.03);
      woodGrain(ctx, -0.76, y - 0.26, 0.76, y + 0.28, rnd);
    } else if (kind === 'boat') {
      const wood = '#d9a566';
      shadow(ctx, 0, y + 0.3, 0.75, 0.06);
      // The hull.
      ctx.beginPath();
      ctx.moveTo(-0.82, y - 0.2);
      ctx.quadraticCurveTo(-0.7, y + 0.22, -0.4, y + 0.27);
      ctx.lineTo(0.62, y + 0.27);
      ctx.quadraticCurveTo(0.78, y + 0.2, 0.8, y - 0.02);
      ctx.lineTo(0.8, y + 0.02);
      ctx.closePath();
      fillStroke(ctx, shade(wood, -0.25), OUTLINE, 0.006);
      // The deck.
      ctx.beginPath();
      ctx.moveTo(-0.82, y - 0.24);
      ctx.quadraticCurveTo(-0.6, y - 0.24, -0.45, y - 0.2);
      ctx.lineTo(0.66, y - 0.2);
      ctx.quadraticCurveTo(0.8, y - 0.16, 0.8, y - 0.02);
      ctx.quadraticCurveTo(0.8, y + 0.16, 0.6, y + 0.17);
      ctx.lineTo(-0.42, y + 0.17);
      ctx.quadraticCurveTo(-0.66, y + 0.12, -0.82, y - 0.24);
      ctx.closePath();
      fillStroke(ctx, wood, OUTLINE, 0.006);
      ctx.save();
      woodGrain(ctx, -0.82, y - 0.24, 0.8, y + 0.17, rnd);
      ctx.restore();
      // A rope along the side and a curl at the front.
      ctx.strokeStyle = '#c94f3a';
      ctx.lineWidth = 0.014;
      ctx.beginPath();
      ctx.moveTo(-0.6, y + 0.21);
      ctx.lineTo(0.6, y + 0.21);
      ctx.stroke();
      ctx.strokeStyle = shade(wood, -0.3);
      ctx.lineWidth = 0.03;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-0.82, y - 0.22);
      ctx.quadraticCurveTo(-0.9, y - 0.38, -0.8, y - 0.42);
      ctx.stroke();
    } else if (kind === 'leaf') {
      shadow(ctx, 0.02, y + 0.06, 0.74, 0.26);
      ctx.beginPath();
      ctx.moveTo(-0.82, y + 0.02);
      ctx.bezierCurveTo(-0.5, y - 0.36, 0.45, y - 0.36, 0.8, y);
      ctx.bezierCurveTo(0.45, y + 0.36, -0.5, y + 0.36, -0.82, y + 0.02);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, y - 0.3, 0, y + 0.3);
      g.addColorStop(0, '#7cc25a');
      g.addColorStop(1, '#3f8a3a');
      fillStroke(ctx, g, 'rgba(30,70,20,0.6)', 0.007);
      ctx.strokeStyle = 'rgba(220,245,190,0.6)';
      ctx.lineWidth = 0.008;
      ctx.beginPath();
      ctx.moveTo(-0.8, y + 0.02);
      ctx.lineTo(0.78, y);
      for (let i = 1; i < 8; i++) {
        const x = -0.7 + i * 0.18;
        ctx.moveTo(x, y + 0.01);
        ctx.lineTo(x + 0.12, y - 0.19);
        ctx.moveTo(x, y + 0.01);
        ctx.lineTo(x + 0.12, y + 0.2);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /** A wooden coaster for drinks. */
  function drawCoaster(ctx) {
    shadow(ctx, 0.01, 0.43, 0.42, 0.11);
    ellipse(ctx, 0, 0.42, 0.42, 0.12);
    fillStroke(ctx, '#b98045', OUTLINE, 0.006);
    ellipse(ctx, 0, 0.4, 0.42, 0.12);
    fillStroke(ctx, '#d9a566', OUTLINE, 0.006);
    ellipse(ctx, 0, 0.4, 0.32, 0.085);
    ctx.strokeStyle = 'rgba(140,85,40,0.35)';
    ctx.lineWidth = 0.005;
    ctx.stroke();
  }

  // ---------- nigiri ----------

  /** The top of a piece of fish, laid over the rice. */
  function fishPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.19, -0.075);
    ctx.bezierCurveTo(-0.15, -0.2, 0.15, -0.2, 0.2, -0.07);
    ctx.bezierCurveTo(0.18, -0.04, 0.1, -0.035, 0, -0.04);
    ctx.bezierCurveTo(-0.1, -0.035, -0.18, -0.04, -0.19, -0.075);
    ctx.closePath();
  }

  function stripes(ctx, color, n, width, slant) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    for (let i = 0; i < n; i++) {
      const x = -0.22 + ((i + 0.5) / n) * 0.44;
      ctx.beginPath();
      ctx.moveTo(x - slant, -0.22);
      ctx.lineTo(x + slant, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function riceBlock(ctx, rnd, x0, x1, y0, y1) {
    rrect(ctx, x0, y0, x1 - x0, y1 - y0, Math.min(0.06, (y1 - y0) / 2));
    fillStroke(ctx, RICE, OUTLINE, 0.005);
    rrect(ctx, x0, y0, x1 - x0, y1 - y0, Math.min(0.06, (y1 - y0) / 2));
    grains(ctx, x0, y0, x1, y1, rnd, 40);
  }

  function noriBand(ctx, top, bottom) {
    ctx.fillStyle = NORI;
    ctx.beginPath();
    ctx.moveTo(-0.03, top);
    ctx.lineTo(0.03, top);
    ctx.lineTo(0.035, bottom);
    ctx.lineTo(-0.035, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(120,160,130,0.35)';
    ctx.fillRect(-0.02, top + 0.01, 0.008, bottom - top - 0.02);
  }

  /** One piece of nigiri, standing on y = 0, about 0.4 wide. */
  function drawNigiri(ctx, fishId, rnd) {
    const f = byId(FISH, fishId);
    shadow(ctx, 0.01, 0.005, 0.18, 0.03);
    if (f.id === 'roe') {
      // A boat of nori, heaped with roe.
      rrect(ctx, -0.15, -0.15, 0.3, 0.15, 0.03);
      fillStroke(ctx, NORI, OUTLINE, 0.005);
      ctx.fillStyle = 'rgba(120,160,130,0.25)';
      ctx.fillRect(-0.12, -0.13, 0.02, 0.11);
      ellipse(ctx, 0, -0.15, 0.15, 0.045);
      fillStroke(ctx, shade(NORI, 0.15), OUTLINE, 0.005);
      for (let i = 0; i < 34; i++) {
        const a = rnd() * TAU;
        const r = Math.sqrt(rnd());
        const x = Math.cos(a) * 0.13 * r;
        const y = -0.16 + Math.sin(a) * 0.035 * r - (1 - r) * 0.04;
        circle(ctx, x, y, 0.017);
        fillStroke(ctx, f.color, 'rgba(150,40,0,0.5)', 0.003);
        shine(ctx, x - 0.005, y - 0.006, 0.005, 0.003, 0.8);
      }
      return;
    }
    const tall = f.id === 'egg';
    riceBlock(ctx, rnd, -0.15, 0.15, -0.1, 0);
    if (tall) {
      // A block of sweet egg.
      rrect(ctx, -0.18, -0.2, 0.36, 0.12, 0.03);
      fillStroke(ctx, f.color, 'rgba(150,100,0,0.5)', 0.005);
      ctx.fillStyle = 'rgba(200,140,20,0.35)';
      for (let i = 1; i < 4; i++) ctx.fillRect(-0.17, -0.2 + i * 0.03, 0.34, 0.004);
      rrect(ctx, -0.18, -0.2, 0.36, 0.03, 0.02);
      ctx.fillStyle = shade(f.color, 0.3);
      ctx.fill();
      noriBand(ctx, -0.2, 0);
      return;
    }
    const top = f.id === 'eel' ? shade(f.color, 0.05) : f.color;
    fishPath(ctx);
    const g = ctx.createLinearGradient(0, -0.2, 0, -0.04);
    g.addColorStop(0, shade(top, 0.15));
    g.addColorStop(1, shade(top, -0.08));
    fillStroke(ctx, g, 'rgba(90,30,20,0.4)', 0.005);
    if (f.id === 'salmon') {
      fishPath(ctx);
      stripes(ctx, 'rgba(255,235,220,0.85)', 6, 0.012, 0.05);
    } else if (f.id === 'tuna') {
      fishPath(ctx);
      stripes(ctx, 'rgba(255,140,150,0.25)', 5, 0.01, 0.04);
    } else if (f.id === 'yellowtail') {
      ctx.save();
      fishPath(ctx);
      ctx.clip();
      ctx.fillStyle = 'rgba(225,120,120,0.55)';
      ctx.fillRect(-0.22, -0.075, 0.44, 0.05);
      ctx.restore();
    } else if (f.id === 'shrimp') {
      fishPath(ctx);
      fillStroke(ctx, '#fff1e6', 'rgba(90,30,20,0.4)', 0.005);
      fishPath(ctx);
      stripes(ctx, f.color, 5, 0.022, 0);
      // The tail.
      ctx.beginPath();
      ctx.moveTo(0.17, -0.1);
      ctx.lineTo(0.27, -0.16);
      ctx.lineTo(0.25, -0.09);
      ctx.lineTo(0.28, -0.04);
      ctx.closePath();
      fillStroke(ctx, '#e8402a', 'rgba(90,20,10,0.5)', 0.005);
    } else if (f.id === 'eel') {
      ctx.save();
      fishPath(ctx);
      ctx.clip();
      ctx.strokeStyle = 'rgba(50,20,5,0.45)';
      ctx.lineWidth = 0.008;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(-0.2 + i * 0.065, -0.2);
        ctx.lineTo(-0.2 + i * 0.065, 0);
        ctx.stroke();
      }
      ctx.restore();
      shine(ctx, -0.06, -0.15, 0.07, 0.012, 0.45, -0.1);
      noriBand(ctx, -0.17, 0);
    } else if (f.id === 'octopus') {
      fishPath(ctx);
      fillStroke(ctx, '#fbeee8', 'rgba(90,30,40,0.4)', 0.005);
      ctx.save();
      fishPath(ctx);
      ctx.clip();
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(0, -0.25, 0.3, 0.12, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
      for (let i = 0; i < 4; i++) {
        circle(ctx, -0.12 + i * 0.08, -0.155 + Math.abs(i - 1.5) * 0.012, 0.013);
        fillStroke(ctx, '#f6cfd8', 'rgba(120,30,50,0.5)', 0.003);
      }
    } else if (f.id === 'scallop') {
      ellipse(ctx, 0, -0.12, 0.15, 0.06);
      fillStroke(ctx, f.color, 'rgba(120,90,60,0.4)', 0.005);
      ellipse(ctx, 0, -0.14, 0.12, 0.035);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fill();
    } else if (f.id === 'avocado') {
      ctx.save();
      fishPath(ctx);
      ctx.clip();
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#b6dc6e' : f.color;
        ctx.fillRect(-0.22 + i * 0.09, -0.22, 0.09, 0.2);
        ctx.fillStyle = '#3d6b22';
        ctx.fillRect(-0.22 + i * 0.09, -0.22, 0.09, 0.02);
      }
      ctx.restore();
      fishPath(ctx);
      ctx.strokeStyle = 'rgba(40,70,20,0.5)';
      ctx.lineWidth = 0.005;
      ctx.stroke();
    }
    if (f.id !== 'eel' && f.id !== 'scallop') shine(ctx, -0.06, -0.155, 0.06, 0.01, 0.4, -0.1);
  }

  function drawNigiriPlate(ctx, item, rnd) {
    const pieces = item.pieces && item.pieces.length ? item.pieces : ['salmon'];
    const n = pieces.length;
    const sc = n > 3 ? 1.3 : 1.5;
    const gap = n > 3 ? 0.34 : 0.48;
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate((i - (n - 1) / 2) * gap, PLATE_Y + 0.12 + (i % 2 ? 0.03 : 0));
      ctx.scale(sc, sc);
      drawNigiri(ctx, pieces[i], seededRandom((item.seed || 1) + i * 17));
      ctx.restore();
    }
  }

  // ---------- maki ----------

  function drawFilling(ctx, id, s, rnd) {
    const f = byId(FILLINGS, id);
    ctx.save();
    if (id === 'cucumber') {
      rrect(ctx, -s, -s, s * 2, s * 2, s * 0.3);
      fillStroke(ctx, f.color, null);
      rrect(ctx, -s * 0.7, -s * 0.7, s * 1.4, s * 1.4, s * 0.3);
      ctx.fillStyle = '#d7efb8';
      ctx.fill();
      ctx.fillStyle = 'rgba(120,160,80,0.6)';
      for (let i = 0; i < 4; i++) {
        ellipse(ctx, (i - 1.5) * s * 0.35, 0, s * 0.08, s * 0.14);
        ctx.fill();
      }
    } else if (id === 'avocado') {
      ctx.beginPath();
      ctx.arc(0, s * 0.4, s * 1.1, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(0, s * 0.9, s * 1.1, Math.PI * 1.85, Math.PI * 1.15, true);
      ctx.closePath();
      fillStroke(ctx, f.color, '#3d6b22', s * 0.15);
    } else if (id === 'crab') {
      rrect(ctx, -s * 1.1, -s * 0.5, s * 2.2, s, s * 0.2);
      fillStroke(ctx, '#fffaf2', null);
      rrect(ctx, -s * 1.1, -s * 0.5, s * 2.2, s * 0.35, s * 0.2);
      ctx.fillStyle = f.color;
      ctx.fill();
    } else if (id === 'carrot') {
      for (const dx of [-0.45, 0.45]) {
        rrect(ctx, dx * s - s * 0.35, -s * 0.9, s * 0.7, s * 1.8, s * 0.2);
        fillStroke(ctx, f.color, null);
      }
    } else if (id === 'shrimp') {
      blob(ctx, 0, 0, s, rnd, 0.3);
      fillStroke(ctx, f.color, null);
      ellipse(ctx, 0, 0, s * 0.55, s * 0.45);
      ctx.fillStyle = '#ff9f80';
      ctx.fill();
      ctx.fillStyle = '#fff1e6';
      ellipse(ctx, 0, 0, s * 0.3, s * 0.25);
      ctx.fill();
    } else if (id === 'salmon') {
      rrect(ctx, -s, -s, s * 2, s * 2, s * 0.2);
      fillStroke(ctx, f.color, null);
      ctx.strokeStyle = 'rgba(255,235,220,0.85)';
      ctx.lineWidth = s * 0.18;
      for (const d of [-0.5, 0.1, 0.7]) {
        ctx.beginPath();
        ctx.moveTo(-s, d * s - s * 0.3);
        ctx.lineTo(s, d * s + s * 0.3);
        ctx.stroke();
      }
    } else {
      rrect(ctx, -s, -s, s * 2, s * 2, s * 0.25);
      fillStroke(ctx, f.color, id === 'cheese' ? 'rgba(180,170,150,0.6)' : null, s * 0.08);
      if (id === 'egg') {
        ctx.fillStyle = 'rgba(200,140,20,0.35)';
        for (let i = 1; i < 3; i++) ctx.fillRect(-s, -s + i * s * 0.66, s * 2, s * 0.08);
      }
    }
    ctx.restore();
  }

  /** The cut face of a roll, in a circle of radius r (drawn unsquashed). */
  function rollFace(ctx, item, r, rnd) {
    const roll = item.roll || 'hoso';
    const fillings = item.fillings && item.fillings.length ? item.fillings : ['cucumber'];
    let fr;
    if (roll === 'ura') {
      circle(ctx, 0, 0, r);
      fillStroke(ctx, RICE, OUTLINE, 0.006);
      circle(ctx, 0, 0, r);
      speckle(ctx, -r, -r, r, r, rnd, item.coating || 'sesame');
      circle(ctx, 0, 0, r * 0.82);
      ctx.fillStyle = RICE;
      ctx.fill();
      circle(ctx, 0, 0, r * 0.82);
      grains(ctx, -r, -r, r, r, rnd, 30);
      circle(ctx, 0, 0, r * 0.52);
      ctx.strokeStyle = NORI;
      ctx.lineWidth = r * 0.07;
      ctx.stroke();
      fr = r * 0.49;
    } else {
      circle(ctx, 0, 0, r);
      fillStroke(ctx, NORI, OUTLINE, 0.006);
      circle(ctx, 0, 0, r * 0.88);
      ctx.fillStyle = RICE;
      ctx.fill();
      circle(ctx, 0, 0, r * 0.88);
      grains(ctx, -r, -r, r, r, rnd, roll === 'futo' ? 50 : 30);
      fr = roll === 'futo' ? r * 0.58 : r * 0.4;
    }
    ctx.save();
    circle(ctx, 0, 0, fr);
    ctx.clip();
    const k = Math.min(fillings.length, 3);
    for (let i = 0; i < k; i++) {
      let x = 0;
      let y = 0;
      let s = fr * 0.85;
      if (k === 2) {
        x = (i ? 1 : -1) * fr * 0.45;
        s = fr * 0.5;
      } else if (k === 3) {
        const a = -Math.PI / 2 + (i * TAU) / 3;
        x = Math.cos(a) * fr * 0.48;
        y = Math.sin(a) * fr * 0.48;
        s = fr * 0.46;
      }
      ctx.save();
      ctx.translate(x, y);
      drawFilling(ctx, fillings[i], s, rnd);
      ctx.restore();
    }
    ctx.restore();
  }

  /** One slice of roll standing on y = 0, its cut face up. */
  function drawMakiPiece(ctx, item, r, rnd) {
    const roll = item.roll || 'hoso';
    const h = r * 0.75;
    const ry = r * 0.5;
    shadow(ctx, 0.01, 0.01, r * 1.05, ry * 0.9);
    ctx.beginPath();
    ctx.moveTo(-r, -h);
    ctx.lineTo(-r, 0);
    ctx.ellipse(0, 0, r, ry, 0, Math.PI, 0, true);
    ctx.lineTo(r, -h);
    ctx.closePath();
    if (roll === 'ura') {
      fillStroke(ctx, RICE, OUTLINE, 0.006);
      ctx.beginPath();
      ctx.moveTo(-r, -h);
      ctx.lineTo(-r, 0);
      ctx.ellipse(0, 0, r, ry, 0, Math.PI, 0, true);
      ctx.lineTo(r, -h);
      ctx.closePath();
      speckle(ctx, -r, -h - ry, r, ry, rnd, item.coating || 'sesame');
    } else {
      const g = ctx.createLinearGradient(-r, 0, r, 0);
      g.addColorStop(0, '#3c5646');
      g.addColorStop(0.4, NORI);
      g.addColorStop(1, '#14221a');
      fillStroke(ctx, g, OUTLINE, 0.006);
    }
    ctx.save();
    ctx.translate(0, -h);
    ctx.scale(1, 0.5);
    rollFace(ctx, item, r, rnd);
    // Sauce on top.
    const sauce = item.sauce || 'none';
    const lines = sauce === 'both' ? ['mayo', 'eel'] : sauce === 'none' ? [] : [sauce];
    lines.forEach((id, j) => {
      ctx.strokeStyle = byId(MAKI_SAUCES, id).color;
      ctx.lineWidth = r * 0.12;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 4; i++) {
        const x = -r * 0.7 + (i / 4) * r * 1.4;
        const y = (i % 2 ? r * 0.35 : -r * 0.35) + (j ? r * 0.2 : -r * 0.1);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawMakiPlate(ctx, item) {
    const roll = byId(ROLLS, item.roll);
    const n = Number(item.count) || 6;
    const cols = Math.ceil(n / 2);
    const r = Math.min(roll.r * 1.2, (1.3 / cols - 0.03) / 2);
    const gap = r * 2 + 0.035;
    for (let row = 0; row < 2; row++) {
      const inRow = row === 0 ? cols : n - cols;
      for (let i = 0; i < inRow; i++) {
        ctx.save();
        ctx.translate((i - (inRow - 1) / 2) * gap + (row ? gap * 0.25 : -gap * 0.15), PLATE_Y - 0.03 + row * (r * 0.8 + 0.07));
        drawMakiPiece(ctx, item, r, seededRandom((item.seed || 1) + row * 31 + i * 7));
        ctx.restore();
      }
    }
  }

  // ---------- appetizers ----------

  function dipDish(ctx, x, y, color, extra) {
    ctx.save();
    ctx.translate(x, y);
    shadow(ctx, 0.01, 0.035, 0.12, 0.035);
    ellipse(ctx, 0, 0.02, 0.12, 0.04);
    fillStroke(ctx, '#e9e4da', OUTLINE, 0.005);
    ellipse(ctx, 0, 0, 0.12, 0.04);
    fillStroke(ctx, '#ffffff', OUTLINE, 0.005);
    ellipse(ctx, 0, 0.003, 0.095, 0.028);
    ctx.fillStyle = color;
    ctx.fill();
    shine(ctx, -0.04, -0.005, 0.03, 0.006, 0.4, 0);
    if (extra) extra(ctx);
    ctx.restore();
  }

  function drawGyoza(ctx, fried, rnd) {
    // A dumpling seen from the side: flat bottom, pleated top.
    ctx.beginPath();
    ctx.moveTo(-0.15, 0);
    ctx.quadraticCurveTo(-0.16, -0.1, -0.06, -0.13);
    ctx.quadraticCurveTo(0.06, -0.16, 0.15, -0.06);
    ctx.quadraticCurveTo(0.17, -0.01, 0.13, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -0.15, 0, 0);
    g.addColorStop(0, fried ? '#fbf0d8' : '#fbf6ea');
    g.addColorStop(fried ? 0.65 : 1, fried ? '#f3dfb4' : '#ece2cc');
    if (fried) g.addColorStop(1, '#c47a2c');
    fillStroke(ctx, g, 'rgba(120,80,40,0.45)', 0.005);
    ctx.strokeStyle = 'rgba(150,110,60,0.55)';
    ctx.lineWidth = 0.005;
    for (let i = 0; i < 5; i++) {
      const x = -0.08 + i * 0.045;
      ctx.beginPath();
      ctx.moveTo(x, -0.13 + Math.abs(i - 1.5) * 0.004);
      ctx.quadraticCurveTo(x + 0.02, -0.1, x + 0.005, -0.075);
      ctx.stroke();
    }
    if (!fried) shine(ctx, -0.04, -0.09, 0.04, 0.012, 0.6, -0.3);
  }

  function tempuraPiece(ctx, id, rnd) {
    const batter = (w, h) => {
      blob(ctx, 0, 0, w, rnd, 0.22, h);
      fillStroke(ctx, '#f1c069', 'rgba(150,90,20,0.5)', 0.005);
      ctx.fillStyle = 'rgba(255,240,190,0.8)';
      for (let i = 0; i < 14; i++) {
        blob(ctx, (rnd() - 0.5) * w * 1.6, (rnd() - 0.5) * h * 1.4, 0.008 + rnd() * 0.01, rnd, 0.4);
        ctx.fill();
      }
    };
    if (id === 'shrimp') {
      ctx.save();
      ctx.rotate(-0.25);
      batter(0.2, 0.05);
      ctx.beginPath();
      ctx.moveTo(0.17, -0.01);
      ctx.lineTo(0.27, -0.06);
      ctx.lineTo(0.25, 0);
      ctx.lineTo(0.27, 0.05);
      ctx.closePath();
      fillStroke(ctx, '#e8402a', 'rgba(90,20,10,0.5)', 0.005);
      ctx.restore();
    } else if (id === 'sweetpotato' || id === 'pumpkin') {
      batter(0.1, 0.075);
      ellipse(ctx, 0, -0.005, 0.075, 0.055);
      fillStroke(ctx, id === 'pumpkin' ? '#3d7a35' : '#8a3f8f', null);
      ellipse(ctx, 0, -0.005, 0.063, 0.045);
      ctx.fillStyle = id === 'pumpkin' ? '#ffab2e' : '#ffd86b';
      ctx.fill();
    } else if (id === 'pepper') {
      ctx.save();
      ctx.rotate(0.3);
      batter(0.13, 0.04);
      ellipse(ctx, 0, 0, 0.1, 0.025);
      ctx.fillStyle = 'rgba(79,154,58,0.8)';
      ctx.fill();
      ctx.fillStyle = '#3d6b22';
      ctx.fillRect(-0.15, -0.01, 0.04, 0.02);
      ctx.restore();
    } else {
      batter(0.09, 0.065);
      ctx.beginPath();
      ctx.arc(0, 0.01, 0.065, Math.PI, 0);
      ctx.closePath();
      fillStroke(ctx, 'rgba(122,74,46,0.85)', null);
    }
  }

  function drawAppetizer(ctx, item, rnd, time) {
    const kind = item.kind || 'gyoza';
    const y = PLATE_Y;
    if (kind === 'gyoza') {
      const n = Number(item.count) || 5;
      const fried = (item.style || 'fried') === 'fried';
      for (let i = 0; i < n; i++) {
        ctx.save();
        ctx.translate(-0.4 + (i / Math.max(1, n - 1)) * 0.68 * Math.min(1, n / 5), y + 0.12 - (i % 2) * 0.05);
        ctx.rotate(-0.12);
        ctx.scale(1.6, 1.6);
        drawGyoza(ctx, fried, rnd);
        ctx.restore();
      }
      dipDish(ctx, 0.52, y + 0.12, '#5a2c18', (c) => {
        c.fillStyle = 'rgba(230,60,30,0.7)';
        for (let i = 0; i < 6; i++) {
          circle(c, -0.05 + i * 0.02, (i % 2) * 0.01, 0.006);
          c.fill();
        }
      });
    } else if (kind === 'tempura') {
      // Paper, then the pieces leaning on each other.
      ctx.beginPath();
      ctx.moveTo(-0.5, y - 0.15);
      ctx.lineTo(0.32, y - 0.2);
      ctx.lineTo(0.38, y + 0.18);
      ctx.lineTo(-0.44, y + 0.2);
      ctx.closePath();
      fillStroke(ctx, '#ffffff', 'rgba(150,140,120,0.5)', 0.005);
      const list = item.tempura && item.tempura.length ? item.tempura : ['shrimp'];
      const pieces = [];
      for (const id of list) {
        pieces.push(id);
        if (id === 'shrimp') pieces.push(id);
      }
      pieces.forEach((id, i) => {
        ctx.save();
        const n = pieces.length;
        ctx.translate(-0.32 + (i / Math.max(1, n - 1)) * 0.5 * Math.min(1, n / 4), y + 0.02 + (i % 2) * 0.06 - (n > 1 ? 0.02 : 0));
        ctx.scale(1.5, 1.5);
        tempuraPiece(ctx, id, rnd);
        ctx.restore();
      });
      dipDish(ctx, 0.53, y + 0.1, '#8a5a2c', (c) => {
        blob(c, 0.02, -0.012, 0.03, rnd, 0.3, 0.018);
        fillStroke(c, '#fbf8ef', 'rgba(150,140,120,0.5)', 0.003);
      });
    } else if (kind === 'edamame' || kind === 'seaweed') {
      ctx.save();
      ctx.translate(0, y - 0.02);
      drawBowl(ctx, item.bowlColor || '#2f4f6f', 0.42, 0.2, (c) => {
        if (kind === 'edamame') {
          for (let i = 0; i < 22; i++) {
            const a = rnd() * TAU;
            const r = Math.sqrt(rnd());
            const px = Math.cos(a) * 0.3 * r;
            const py = -0.03 + Math.sin(a) * 0.08 * r - (1 - r) * 0.12;
            c.save();
            c.translate(px, py);
            c.rotate((rnd() - 0.5) * 1.6);
            c.beginPath();
            for (let k = 0; k < 3; k++) c.ellipse(-0.04 + k * 0.04, 0, 0.026, 0.02, 0, 0, TAU);
            fillStroke(c, '#7dbb3f', 'rgba(40,80,20,0.6)', 0.004);
            c.restore();
          }
          c.fillStyle = 'rgba(255,255,255,0.9)';
          for (let i = 0; i < 40; i++) {
            c.fillRect((rnd() - 0.5) * 0.5, -0.2 + rnd() * 0.17, 0.006, 0.006);
          }
        } else {
          c.lineCap = 'round';
          for (let i = 0; i < 60; i++) {
            const x = (rnd() - 0.5) * 0.55;
            const yy = -0.02 - rnd() * 0.16 * (1 - Math.abs(x) * 1.3);
            c.strokeStyle = i % 3 ? '#4fc24a' : '#2f9a3a';
            c.lineWidth = 0.01;
            c.beginPath();
            c.moveTo(x, yy);
            c.bezierCurveTo(x + 0.04, yy - 0.04, x + 0.06, yy + 0.03, x + 0.1 * (rnd() - 0.3), yy - 0.02);
            c.stroke();
          }
          c.strokeStyle = '#e2334f';
          c.lineWidth = 0.004;
          for (let i = 0; i < 8; i++) {
            const x = (rnd() - 0.5) * 0.4;
            const yy = -0.06 - rnd() * 0.1;
            c.beginPath();
            c.moveTo(x, yy);
            c.lineTo(x + 0.04, yy - 0.01);
            c.stroke();
          }
          c.fillStyle = '#f3e3b8';
          for (let i = 0; i < 30; i++) {
            ellipse(c, (rnd() - 0.5) * 0.45, -0.04 - rnd() * 0.14, 0.007, 0.004, rnd() * TAU);
            c.fill();
          }
        }
      }, true);
      ctx.restore();
    } else if (kind === 'miso') {
      ctx.save();
      ctx.translate(0, y - 0.06);
      drawBowl(ctx, item.bowlColor || '#9b2a22', 0.4, 0.28, (c) => {
        ellipse(c, 0, 0.012, 0.37, 0.11);
        const g = c.createRadialGradient(0, 0, 0.02, 0, 0.01, 0.37);
        g.addColorStop(0, '#d9a55c');
        g.addColorStop(1, '#a8702e');
        c.fillStyle = g;
        c.fill();
        for (let i = 0; i < 5; i++) {
          const px = -0.2 + i * 0.1 + (rnd() - 0.5) * 0.04;
          const py = 0.01 + (rnd() - 0.5) * 0.06;
          c.beginPath();
          c.moveTo(px - 0.022, py - 0.01);
          c.lineTo(px + 0.018, py - 0.016);
          c.lineTo(px + 0.026, py + 0.008);
          c.lineTo(px - 0.016, py + 0.014);
          c.closePath();
          fillStroke(c, '#fffdf4', 'rgba(150,140,110,0.6)', 0.003);
        }
        c.fillStyle = 'rgba(40,80,40,0.85)';
        for (let i = 0; i < 6; i++) {
          blob(c, (rnd() - 0.5) * 0.5, 0.01 + (rnd() - 0.5) * 0.12, 0.025, rnd, 0.4, 0.012);
          c.fill();
        }
        for (let i = 0; i < 10; i++) {
          circle(c, (rnd() - 0.5) * 0.5, 0.01 + (rnd() - 0.5) * 0.12, 0.009);
          fillStroke(c, '#7cc25a', '#3f8a3a', 0.003);
        }
      });
      ctx.restore();
      steam(ctx, [-0.12, 0.02, 0.15], y - 0.12, 0.3, time);
    } else if (kind === 'takoyaki') {
      // A paper boat with six balls.
      ctx.beginPath();
      ctx.moveTo(-0.55, y - 0.12);
      ctx.lineTo(0.55, y - 0.12);
      ctx.lineTo(0.47, y + 0.16);
      ctx.lineTo(-0.47, y + 0.16);
      ctx.closePath();
      fillStroke(ctx, '#d9b48a', OUTLINE, 0.006);
      const balls = [[-0.3, y - 0.06], [0, y - 0.07], [0.3, y - 0.06], [-0.3, y + 0.07], [0, y + 0.07], [0.3, y + 0.07]];
      for (const [bx, by] of balls) {
        circle(ctx, bx, by - 0.05, 0.13);
        const g = ctx.createRadialGradient(bx - 0.04, by - 0.1, 0.01, bx, by - 0.05, 0.13);
        g.addColorStop(0, '#e9a85a');
        g.addColorStop(1, '#a8652a');
        fillStroke(ctx, g, 'rgba(90,40,10,0.5)', 0.005);
        ellipse(ctx, bx, by - 0.1, 0.1, 0.06);
        ctx.fillStyle = 'rgba(70,30,10,0.85)';
        ctx.fill();
        shine(ctx, bx - 0.04, by - 0.13, 0.025, 0.01, 0.4);
      }
      ctx.strokeStyle = '#fff6d6';
      ctx.lineWidth = 0.012;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const x = -0.42 + (i / 16) * 0.84;
        const yy = y - 0.13 + (i % 2 ? 0.05 : -0.02) + (i > 8 ? 0.11 : 0);
        if (i) ctx.lineTo(x, yy);
        else ctx.moveTo(x, yy);
      }
      ctx.stroke();
      ctx.fillStyle = '#4f9a3a';
      for (let i = 0; i < 50; i++) {
        ctx.fillRect(-0.4 + rnd() * 0.8, y - 0.22 + rnd() * 0.24, 0.007, 0.007);
      }
      // Bonito flakes that wave in the warm air.
      for (let i = 0; i < 9; i++) {
        const bx = -0.36 + rnd() * 0.72;
        const by = y - 0.17 + rnd() * 0.14;
        const wav = Math.sin(time * 3 + i * 1.7) * 0.4;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(wav);
        ctx.beginPath();
        ctx.moveTo(-0.03, 0);
        ctx.quadraticCurveTo(0, -0.03 - wav * 0.02, 0.03, 0);
        ctx.quadraticCurveTo(0, 0.01, -0.03, 0);
        fillStroke(ctx, '#e7b8a0', 'rgba(150,80,50,0.5)', 0.003);
        ctx.restore();
      }
    }
  }

  // ---------- desserts ----------

  function scoop(ctx, x, y, r, color, rnd, beans) {
    blob(ctx, x, y, r, rnd, 0.08, r * 0.9);
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1);
    g.addColorStop(0, shade(color, 0.3));
    g.addColorStop(1, shade(color, -0.08));
    fillStroke(ctx, g, 'rgba(80,50,40,0.35)', 0.005);
    // A frilly edge where it was scooped.
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const px = x - r * 0.9 + u * r * 1.8;
      const py = y + r * 0.5 + Math.sin(u * Math.PI) * r * 0.25 + (i % 2) * 0.012;
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.strokeStyle = shade(color, -0.15);
    ctx.lineWidth = 0.008;
    ctx.stroke();
    if (beans) {
      ctx.fillStyle = beans;
      for (let i = 0; i < 9; i++) {
        ellipse(ctx, x + (rnd() - 0.5) * r * 1.3, y + (rnd() - 0.5) * r * 1.1, 0.011, 0.008, rnd() * TAU);
        ctx.fill();
      }
    }
  }

  function strawberry(ctx, x, y, s, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 0.07);
    ctx.bezierCurveTo(-0.08, 0.02, -0.07, -0.06, 0, -0.05);
    ctx.bezierCurveTo(0.07, -0.06, 0.08, 0.02, 0, 0.07);
    fillStroke(ctx, '#e8344a', 'rgba(110,10,20,0.5)', 0.004);
    ctx.fillStyle = '#ffe28a';
    for (const [a, b] of [[-0.03, -0.02], [0.02, -0.025], [0, 0.01], [-0.025, 0.02], [0.03, 0.015], [0.005, 0.04]]) {
      ellipse(ctx, a, b, 0.004, 0.006);
      ctx.fill();
    }
    ctx.fillStyle = '#3f8a3a';
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(0, -0.055);
      ctx.rotate((i - 2) * 0.55);
      ellipse(ctx, 0, -0.012, 0.009, 0.02);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawFruit(ctx, season, rnd) {
    const y = PLATE_Y;
    if (season === 'spring') {
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(-0.32 + i * 0.13, y + (i % 2) * 0.05 - 0.02);
        ctx.beginPath();
        ctx.arc(0, 0, 0.09, 0, TAU);
        fillStroke(ctx, '#7a5a2a', 'rgba(60,40,10,0.6)', 0.004);
        circle(ctx, 0, 0, 0.08);
        ctx.fillStyle = '#8cc63f';
        ctx.fill();
        circle(ctx, 0, 0, 0.025);
        ctx.fillStyle = '#f3f7d0';
        ctx.fill();
        ctx.fillStyle = '#2a2a1a';
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * TAU;
          circle(ctx, Math.cos(a) * 0.042, Math.sin(a) * 0.042, 0.005);
          ctx.fill();
        }
        ctx.restore();
      }
      for (let i = 0; i < 4; i++) strawberry(ctx, 0.12 + i * 0.11, y + (i % 2 ? 0.07 : -0.03), 1.4, (i - 1.5) * 0.3);
    } else if (season === 'summer') {
      // A watermelon wedge and melon cubes.
      ctx.beginPath();
      ctx.moveTo(-0.55, y + 0.05);
      ctx.lineTo(-0.05, y + 0.05);
      ctx.lineTo(-0.3, y - 0.32);
      ctx.closePath();
      fillStroke(ctx, '#ff4d5e', 'rgba(110,10,20,0.5)', 0.005);
      ctx.fillStyle = '#fff3e0';
      ctx.fillRect(-0.55, y + 0.05, 0.5, 0.02);
      ctx.fillStyle = '#3f8a3a';
      ctx.fillRect(-0.56, y + 0.07, 0.52, 0.035);
      ctx.fillStyle = '#2b1a14';
      for (const [a, b] of [[-0.3, -0.18], [-0.36, -0.06], [-0.24, -0.06], [-0.42, 0.0], [-0.3, 0.0], [-0.18, 0.0]]) {
        ellipse(ctx, a, y + b, 0.008, 0.014);
        ctx.fill();
      }
      for (let i = 0; i < 6; i++) {
        const x = 0.1 + (i % 3) * 0.14;
        const yy = y - 0.08 + Math.floor(i / 3) * 0.13;
        rrect(ctx, x, yy, 0.11, 0.1, 0.02);
        fillStroke(ctx, i % 2 ? '#c8ec8a' : '#ffb96b', 'rgba(90,90,30,0.4)', 0.004);
        shine(ctx, x + 0.03, yy + 0.025, 0.02, 0.008, 0.5, 0);
      }
    } else if (season === 'autumn') {
      // Apple bunnies, grapes and persimmon.
      for (let i = 0; i < 2; i++) {
        ctx.save();
        ctx.translate(-0.42 + i * 0.22, y + 0.02 + i * 0.04);
        ctx.beginPath();
        ctx.moveTo(-0.1, 0.03);
        ctx.quadraticCurveTo(0, -0.12, 0.1, 0.03);
        ctx.closePath();
        fillStroke(ctx, '#fff6dc', 'rgba(120,90,40,0.5)', 0.004);
        ctx.beginPath();
        ctx.moveTo(-0.08, 0.0);
        ctx.quadraticCurveTo(-0.02, -0.09, 0.04, -0.06);
        ctx.lineTo(-0.02, -0.02);
        ctx.lineTo(0.1, 0.03);
        ctx.quadraticCurveTo(0.03, -0.0, -0.08, 0.0);
        fillStroke(ctx, '#e0323f', 'rgba(110,10,20,0.4)', 0.004);
        ctx.restore();
      }
      for (let i = 0; i < 9; i++) {
        const row = i < 4 ? 0 : i < 7 ? 1 : 2;
        const k = i < 4 ? i : i < 7 ? i - 4 : i - 7;
        const x = 0.12 + k * 0.06 + row * 0.03;
        const yy = y - 0.12 + row * 0.055;
        circle(ctx, x, yy, 0.035);
        fillStroke(ctx, '#7a4bb0', 'rgba(40,20,60,0.5)', 0.004);
        shine(ctx, x - 0.01, yy - 0.012, 0.008, 0.005, 0.6);
      }
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(0.2 + i * 0.12, y + 0.12);
        ctx.rotate(-0.3 + i * 0.3);
        ctx.beginPath();
        ctx.moveTo(-0.06, 0.02);
        ctx.quadraticCurveTo(0, -0.08, 0.06, 0.02);
        ctx.closePath();
        fillStroke(ctx, '#ff8c1a', 'rgba(150,70,0,0.5)', 0.004);
        ctx.restore();
      }
    } else {
      // A little mikan orange, some peeled segments, and strawberries.
      circle(ctx, -0.3, y - 0.06, 0.15);
      const g = ctx.createRadialGradient(-0.35, y - 0.12, 0.02, -0.3, y - 0.06, 0.15);
      g.addColorStop(0, '#ffc25a');
      g.addColorStop(1, '#f2850f');
      fillStroke(ctx, g, 'rgba(150,70,0,0.5)', 0.005);
      ctx.fillStyle = 'rgba(200,100,0,0.35)';
      for (let i = 0; i < 20; i++) {
        circle(ctx, -0.3 + (rnd() - 0.5) * 0.22, y - 0.06 + (rnd() - 0.5) * 0.22, 0.004);
        ctx.fill();
      }
      ctx.fillStyle = '#3f8a3a';
      ellipse(ctx, -0.27, y - 0.2, 0.04, 0.015, -0.3);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.translate(-0.05 + i * 0.07, y + 0.1 - Math.abs(i - 2) * 0.015);
        ctx.rotate((i - 2) * 0.25);
        ellipse(ctx, 0, 0, 0.035, 0.06);
        fillStroke(ctx, '#ffad3a', 'rgba(170,90,10,0.5)', 0.004);
        ctx.restore();
      }
      for (let i = 0; i < 3; i++) strawberry(ctx, 0.15 + i * 0.13, y - 0.1 + (i % 2) * 0.03, 1.4, (i - 1) * 0.3);
    }
  }

  function drawMochi(ctx, x, y, color, rnd) {
    shadow(ctx, x + 0.01, y + 0.005, 0.13, 0.03);
    ctx.beginPath();
    ctx.moveTo(x - 0.13, y);
    ctx.bezierCurveTo(x - 0.15, y - 0.16, x + 0.15, y - 0.16, x + 0.13, y);
    ctx.quadraticCurveTo(x, y + 0.025, x - 0.13, y);
    const g = ctx.createRadialGradient(x - 0.04, y - 0.1, 0.01, x, y - 0.05, 0.16);
    g.addColorStop(0, shade(color, 0.35));
    g.addColorStop(1, color);
    fillStroke(ctx, g, 'rgba(80,50,50,0.35)', 0.005);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 18; i++) {
      circle(ctx, x + (rnd() - 0.5) * 0.2, y - 0.02 - rnd() * 0.09, 0.004);
      ctx.fill();
    }
  }

  function drawDango(ctx, style, rnd) {
    ctx.strokeStyle = '#d8b27a';
    ctx.lineWidth = 0.014;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.38, 0.03);
    ctx.lineTo(0.38, -0.03);
    ctx.stroke();
    const cols = style === 'hanami' ? ['#ffb3c8', '#fbf8ef', '#a8d47a'] : style === 'anko' ? ['#6e2b2b', '#6e2b2b', '#6e2b2b'] : ['#f3e4c6', '#f3e4c6', '#f3e4c6'];
    for (let i = 0; i < 3; i++) {
      const x = -0.17 + i * 0.13;
      const y = 0.012 - i * 0.0075;
      circle(ctx, x, y, 0.072);
      fillStroke(ctx, cols[i], 'rgba(80,50,40,0.4)', 0.005);
      if (style === 'mitarashi') {
        ctx.beginPath();
        ctx.arc(x, y, 0.07, Math.PI * 1.05, Math.PI * 1.95);
        ctx.quadraticCurveTo(x, y + 0.03, x - 0.068, y - 0.015);
        ctx.fillStyle = 'rgba(160,90,30,0.85)';
        ctx.fill();
        ctx.fillStyle = 'rgba(120,60,20,0.6)';
        ellipse(ctx, x + 0.03, y + 0.02, 0.012, 0.006);
        ctx.fill();
      }
      if (style === 'anko') {
        ctx.fillStyle = 'rgba(40,10,10,0.5)';
        for (let k = 0; k < 6; k++) {
          ellipse(ctx, x + (rnd() - 0.5) * 0.09, y + (rnd() - 0.5) * 0.09, 0.009, 0.006, rnd() * TAU);
          ctx.fill();
        }
      }
      shine(ctx, x - 0.025, y - 0.03, 0.02, 0.01, 0.55);
    }
  }

  function stampMark(ctx, stamp) {
    ctx.save();
    ctx.strokeStyle = 'rgba(90,40,10,0.75)';
    ctx.fillStyle = 'rgba(90,40,10,0.75)';
    ctx.lineWidth = 0.012;
    ctx.lineCap = 'round';
    if (stamp === 'smile') {
      circle(ctx, -0.05, -0.025, 0.014);
      ctx.fill();
      circle(ctx, 0.05, -0.025, 0.014);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0.0, 0.055, 0.25, Math.PI - 0.25);
      ctx.stroke();
    } else if (stamp === 'cat') {
      circle(ctx, 0, 0, 0.075);
      ctx.stroke();
      poly(ctx, [[-0.065, -0.04], [-0.06, -0.11], [-0.02, -0.07]]);
      ctx.fill();
      poly(ctx, [[0.065, -0.04], [0.06, -0.11], [0.02, -0.07]]);
      ctx.fill();
      circle(ctx, -0.028, -0.01, 0.01);
      ctx.fill();
      circle(ctx, 0.028, -0.01, 0.01);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-0.1, 0.02);
      ctx.lineTo(-0.04, 0.025);
      ctx.moveTo(0.1, 0.02);
      ctx.lineTo(0.04, 0.025);
      ctx.stroke();
    } else if (stamp === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, 0.06);
      ctx.bezierCurveTo(-0.11, -0.01, -0.06, -0.09, 0, -0.035);
      ctx.bezierCurveTo(0.06, -0.09, 0.11, -0.01, 0, 0.06);
      ctx.fill();
    } else if (stamp === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 0.035 : 0.08;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function taiyakiPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.2, 0);
    ctx.bezierCurveTo(-0.2, -0.12, 0.05, -0.15, 0.12, -0.04);
    ctx.lineTo(0.24, -0.12);
    ctx.quadraticCurveTo(0.22, 0, 0.24, 0.12);
    ctx.lineTo(0.12, 0.04);
    ctx.bezierCurveTo(0.05, 0.15, -0.2, 0.12, -0.2, 0);
    ctx.closePath();
  }

  function drawTaiyaki(ctx, filling, bite) {
    ctx.save();
    if (bite) {
      // A bite out of the head: leave that part out.
      ctx.beginPath();
      ctx.rect(-1, -1, 2, 2);
      ctx.arc(-0.24, -0.07, 0.07, 0, TAU);
      ctx.clip('evenodd');
    }
    taiyakiPath(ctx);
    const g = ctx.createRadialGradient(-0.05, -0.04, 0.02, 0, 0, 0.25);
    g.addColorStop(0, '#f2c06e');
    g.addColorStop(1, '#c47a2c');
    fillStroke(ctx, g, 'rgba(110,60,10,0.6)', 0.006);
    // Scales, an eye and a fin.
    ctx.strokeStyle = 'rgba(130,70,15,0.6)';
    ctx.lineWidth = 0.006;
    for (let i = 0; i < 3; i++) {
      for (let j = -1; j <= 1; j++) {
        ctx.beginPath();
        ctx.arc(-0.06 + i * 0.05, j * 0.04, 0.022, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
    }
    circle(ctx, -0.14, -0.03, 0.016);
    ctx.fillStyle = 'rgba(110,60,10,0.8)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-0.2, 0.025, 0.03, -0.6, 0.6);
    ctx.stroke();
    if (bite) {
      // Around the bite, the filling shows.
      taiyakiPath(ctx);
      ctx.clip();
      circle(ctx, -0.24, -0.07, 0.1);
      ctx.fillStyle = '#f7dfae';
      ctx.fill();
      circle(ctx, -0.24, -0.07, 0.088);
      ctx.fillStyle = byId(TAIYAKI_FILLINGS, filling).color;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDessert(ctx, item, rnd, time) {
    const kind = item.kind || 'icecream';
    const y = PLATE_Y;
    if (kind === 'icecream') {
      const flavors = item.scoops && item.scoops.length ? item.scoops : ['greentea'];
      ctx.save();
      ctx.translate(0, y + 0.02);
      drawBowl(ctx, item.bowlColor || '#2f4f6f', 0.36, 0.2, (c) => {
        const pos = flavors.length === 1 ? [[0, -0.13]] : flavors.length === 2 ? [[-0.13, -0.11], [0.13, -0.11]] : [[-0.14, -0.08], [0.14, -0.08], [0, -0.25]];
        flavors.forEach((id, i) => {
          const f = byId(ICE_FLAVORS, id);
          scoop(c, pos[i][0], pos[i][1], 0.135, f.color, rnd, id === 'redbean' ? '#7a2a2a' : id === 'blacksesame' ? '#2b2522' : null);
        });
      }, true);
      ctx.restore();
    } else if (kind === 'fruit') {
      drawFruit(ctx, item.season || 'spring', rnd);
    } else if (kind === 'mochi') {
      const list = item.mochi && item.mochi.length ? item.mochi : ['strawberry'];
      const n = list.length;
      list.forEach((id, i) => {
        ctx.save();
        ctx.translate((i - (n - 1) / 2) * (n > 3 ? 0.33 : 0.4), y + 0.12 + (i % 2) * 0.04);
        ctx.scale(1.55, 1.55);
        drawMochi(ctx, 0, 0, byId(MOCHI_FLAVORS, id).color, rnd);
        ctx.restore();
      });
    } else if (kind === 'dango') {
      const n = Number(item.skewers) || 2;
      for (let i = 0; i < n; i++) {
        ctx.save();
        ctx.translate(0.03 * i, y - 0.02 + i * 0.15 - (n - 1) * 0.1);
        ctx.scale(1.55, 1.55);
        drawDango(ctx, item.dango || 'hanami', rnd);
        ctx.restore();
      }
    } else if (kind === 'dorayaki') {
      ctx.save();
      ctx.translate(0, y + 0.02);
      ctx.scale(1.3, 1.3);
      // Two pancakes with red bean between.
      ellipse(ctx, 0, 0.04, 0.3, 0.1);
      fillStroke(ctx, '#b8662a', 'rgba(90,40,10,0.5)', 0.005);
      ellipse(ctx, 0, 0.0, 0.3, 0.1);
      ctx.fillStyle = '#6e2b2b';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, -0.03, 0.3, 0.1, 0, 0, Math.PI);
      ctx.lineTo(-0.3, -0.06);
      ctx.ellipse(0, -0.06, 0.3, 0.1, 0, Math.PI, 0);
      ctx.closePath();
      fillStroke(ctx, '#f2d9a8', 'rgba(90,40,10,0.4)', 0.005);
      ellipse(ctx, 0, -0.06, 0.3, 0.1);
      const g = ctx.createRadialGradient(0, -0.07, 0.02, 0, -0.06, 0.3);
      g.addColorStop(0, '#d7843a');
      g.addColorStop(0.8, '#b8662a');
      g.addColorStop(1, '#e8b878');
      fillStroke(ctx, g, 'rgba(90,40,10,0.5)', 0.005);
      ctx.save();
      ctx.translate(0, -0.06);
      ctx.scale(1, 0.38);
      stampMark(ctx, item.stamp || 'none');
      ctx.restore();
      ctx.restore();
    } else if (kind === 'taiyaki') {
      ctx.save();
      ctx.translate(-0.18, y - 0.02);
      ctx.scale(1.35, 1.35);
      ctx.rotate(-0.15);
      drawTaiyaki(ctx, item.filling, false);
      ctx.restore();
      ctx.save();
      ctx.translate(0.24, y + 0.08);
      ctx.scale(1.35, 1.35);
      ctx.rotate(0.1);
      drawTaiyaki(ctx, item.filling, true);
      ctx.restore();
    } else if (kind === 'tempuraice') {
      ctx.save();
      ctx.translate(0, y + 0.1);
      ctx.scale(1.4, 1.4);
      shadow(ctx, 0.01, 0.01, 0.22, 0.05);
      blob(ctx, 0, -0.16, 0.2, rnd, 0.14, 0.17);
      const g = ctx.createRadialGradient(-0.06, -0.24, 0.02, 0, -0.16, 0.22);
      g.addColorStop(0, '#f7d58a');
      g.addColorStop(1, '#d28a33');
      fillStroke(ctx, g, 'rgba(120,70,10,0.5)', 0.006);
      ctx.fillStyle = 'rgba(255,240,190,0.75)';
      for (let i = 0; i < 18; i++) {
        blob(ctx, (rnd() - 0.5) * 0.3, -0.16 + (rnd() - 0.5) * 0.24, 0.012, rnd, 0.4);
        ctx.fill();
      }
      const sauce = byId(DESSERT_SAUCES, item.sauce);
      ctx.strokeStyle = sauce.color;
      ctx.lineWidth = 0.018;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const x = -0.16 + i * 0.053;
        const yy = -0.26 + (i % 2) * 0.09 + Math.abs(i - 3) * 0.01;
        if (i) ctx.lineTo(x, yy);
        else ctx.moveTo(x, yy);
      }
      ctx.stroke();
      for (const [x, yy] of [[-0.25, 0.02], [0.27, 0.0]]) {
        circle(ctx, x, yy, 0.025);
        ctx.fillStyle = sauce.color;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ---------- drinks ----------

  function drawDrink(ctx, item, rnd, time) {
    const kind = item.kind || 'greentea';
    drawCoaster(ctx);
    const cup = item.cupColor || '#5c8a6a';
    if (kind === 'greentea') {
      // A tall cup with no handle.
      const top = -0.2;
      ctx.beginPath();
      ctx.moveTo(-0.2, top);
      ctx.lineTo(-0.18, 0.38);
      ctx.quadraticCurveTo(0, 0.45, 0.18, 0.38);
      ctx.lineTo(0.2, top);
      ctx.closePath();
      const g = ctx.createLinearGradient(-0.2, 0, 0.2, 0);
      g.addColorStop(0, shade(cup, 0.25));
      g.addColorStop(0.6, cup);
      g.addColorStop(1, shade(cup, -0.25));
      fillStroke(ctx, g, OUTLINE, 0.006);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 0.01;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let i = 0; i <= 16; i++) {
          const x = -0.19 + (i / 16) * 0.38;
          const yy = 0.08 + k * 0.1 + Math.sin(i * 0.9) * 0.015;
          if (i) ctx.lineTo(x, yy);
          else ctx.moveTo(x, yy);
        }
        ctx.stroke();
      }
      ellipse(ctx, 0, top, 0.2, 0.05);
      fillStroke(ctx, shade(cup, -0.2), OUTLINE, 0.006);
      ellipse(ctx, 0, top + 0.012, 0.17, 0.035);
      ctx.fillStyle = '#c9d96a';
      ctx.fill();
      steam(ctx, [-0.06, 0.06], top - 0.03, 0.28, time);
    } else if (kind === 'matcha') {
      ctx.save();
      ctx.translate(-0.08, 0.12);
      drawBowl(ctx, cup, 0.3, 0.24, (c) => {
        ellipse(c, 0, 0.015, 0.28, 0.08);
        c.fillStyle = '#9cc94f';
        c.fill();
        c.fillStyle = 'rgba(220,240,170,0.8)';
        for (let i = 0; i < 30; i++) {
          circle(c, (rnd() - 0.5) * 0.4, 0.015 + (rnd() - 0.5) * 0.1, 0.006 + rnd() * 0.006);
          c.fill();
        }
      }, true);
      ctx.restore();
      // A bamboo whisk beside it.
      ctx.save();
      ctx.translate(0.34, 0.2);
      ctx.fillStyle = '#e8cf92';
      ctx.fillRect(-0.025, -0.3, 0.05, 0.18);
      ctx.beginPath();
      ctx.moveTo(-0.025, -0.12);
      ctx.quadraticCurveTo(-0.09, -0.02, -0.06, 0.12);
      ctx.lineTo(0.06, 0.12);
      ctx.quadraticCurveTo(0.09, -0.02, 0.025, -0.12);
      ctx.closePath();
      fillStroke(ctx, '#f2dfa8', 'rgba(120,90,40,0.5)', 0.004);
      ctx.strokeStyle = 'rgba(150,110,50,0.6)';
      ctx.lineWidth = 0.004;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(-0.02 + i * 0.007, -0.12);
        ctx.lineTo(-0.055 + i * 0.018, 0.12);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // A glass, or a ramune bottle.
      const glassy = 'rgba(220,240,255,0.35)';
      if (kind === 'ramune') {
        const color = byId(RAMUNE, item.ramune).color;
        ctx.beginPath();
        ctx.moveTo(-0.045, -0.56);
        ctx.lineTo(0.045, -0.56);
        ctx.lineTo(0.045, -0.4);
        ctx.bezierCurveTo(0.12, -0.36, 0.06, -0.26, 0.15, -0.18);
        ctx.lineTo(0.15, 0.36);
        ctx.quadraticCurveTo(0, 0.42, -0.15, 0.36);
        ctx.lineTo(-0.15, -0.18);
        ctx.bezierCurveTo(-0.06, -0.26, -0.12, -0.36, -0.045, -0.4);
        ctx.closePath();
        fillStroke(ctx, glassy, 'rgba(90,140,170,0.8)', 0.007);
        ctx.save();
        ctx.clip();
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(-0.2, -0.12, 0.4, 0.6);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 0.004;
        for (let i = 0; i < 12; i++) {
          const x = -0.11 + rnd() * 0.22;
          const speed = 0.06 + rnd() * 0.06;
          const yy = 0.36 - ((time * speed + rnd()) % 1) * 0.46;
          circle(ctx, x, yy, 0.007);
          ctx.stroke();
        }
        ctx.restore();
        // The marble in the neck, and the cap.
        circle(ctx, 0, -0.33, 0.045);
        fillStroke(ctx, 'rgba(200,235,255,0.8)', 'rgba(90,140,170,0.8)', 0.005);
        shine(ctx, -0.015, -0.345, 0.012, 0.008, 0.9);
        rrect(ctx, -0.055, -0.6, 0.11, 0.05, 0.015);
        fillStroke(ctx, '#4d96ff', OUTLINE, 0.005);
        shine(ctx, -0.1, 0.05, 0.018, 0.16, 0.5, 0);
        return;
      }
      const top = -0.22;
      ctx.beginPath();
      ctx.moveTo(-0.2, top);
      ctx.lineTo(-0.17, 0.38);
      ctx.quadraticCurveTo(0, 0.42, 0.17, 0.38);
      ctx.lineTo(0.2, top);
      ctx.closePath();
      fillStroke(ctx, glassy, null);
      ctx.save();
      ctx.clip();
      const liquid = kind === 'barley' ? '#c9843a' : '#62d26f';
      const ltop = kind === 'barley' ? -0.12 : -0.1;
      ctx.fillStyle = liquid;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(-0.25, ltop, 0.5, 0.6);
      ctx.globalAlpha = 1;
      for (const [x, yy, r] of [[-0.08, ltop + 0.07, 0.3], [0.08, ltop + 0.1, -0.4], [0, ltop + 0.21, 0.1]]) {
        ctx.save();
        ctx.translate(x, yy);
        ctx.rotate(r);
        rrect(ctx, -0.05, -0.045, 0.1, 0.09, 0.014);
        fillStroke(ctx, 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0.75)', 0.004);
        ctx.restore();
      }
      if (kind === 'melonsoda') {
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 0.004;
        for (let i = 0; i < 12; i++) {
          const x = -0.14 + rnd() * 0.28;
          const yy = 0.36 - ((time * (0.06 + rnd() * 0.06) + rnd()) % 1) * 0.44;
          circle(ctx, x, yy, 0.007);
          ctx.stroke();
        }
      }
      ctx.restore();
      if (kind === 'melonsoda') {
        // A scoop of vanilla and a cherry on top.
        scoop(ctx, 0, -0.24, 0.15, '#fff6e0', rnd);
        circle(ctx, 0.03, -0.4, 0.04);
        fillStroke(ctx, '#e0233c', 'rgba(100,0,20,0.5)', 0.004);
        shine(ctx, 0.017, -0.413, 0.01, 0.007, 0.8);
        ctx.strokeStyle = '#3f8a3a';
        ctx.lineWidth = 0.008;
        ctx.beginPath();
        ctx.moveTo(0.03, -0.44);
        ctx.quadraticCurveTo(0.05, -0.5, 0.09, -0.52);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-0.2, top);
      ctx.lineTo(-0.17, 0.38);
      ctx.quadraticCurveTo(0, 0.42, 0.17, 0.38);
      ctx.lineTo(0.2, top);
      ctx.strokeStyle = 'rgba(90,140,170,0.8)';
      ctx.lineWidth = 0.007;
      ctx.stroke();
      ellipse(ctx, 0, top, 0.2, 0.03);
      ctx.stroke();
      shine(ctx, -0.14, 0.05, 0.016, 0.2, 0.55, 0.05);
    }
  }

  // ---------- garnishes ----------

  const DRAW = {};

  DRAW.wasabi = (ctx, rnd) => {
    blob(ctx, 0, 0, 0.055, rnd, 0.25, 0.04);
    fillStroke(ctx, '#9ccc4a', 'rgba(60,100,20,0.6)', 0.004);
    ctx.fillStyle = 'rgba(70,120,30,0.5)';
    for (let i = 0; i < 6; i++) {
      circle(ctx, (rnd() - 0.5) * 0.07, (rnd() - 0.5) * 0.04, 0.004);
      ctx.fill();
    }
    shine(ctx, -0.015, -0.015, 0.015, 0.007, 0.5);
  };

  DRAW.ginger = (ctx) => {
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i - 1.5) * 0.35);
      ellipse(ctx, 0, -0.03, 0.035, 0.05);
      fillStroke(ctx, i % 2 ? '#ffc6d0' : '#ffb3c1', 'rgba(170,90,110,0.5)', 0.003);
      ctx.restore();
    }
  };

  function leafShape(ctx, len, wid) {
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.quadraticCurveTo(0, -wid * 2, len, 0);
    ctx.quadraticCurveTo(0, wid * 2, -len, 0);
    ctx.closePath();
  }

  DRAW.baran = (ctx) => {
    leafShape(ctx, 0.14, 0.05);
    fillStroke(ctx, '#2e9a46', 'rgba(20,70,30,0.6)', 0.004);
    ctx.strokeStyle = 'rgba(200,240,200,0.7)';
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(-0.13, 0);
    ctx.lineTo(0.13, 0);
    for (let i = 0; i < 5; i++) {
      const x = -0.08 + i * 0.04;
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 0.02, i % 2 ? -0.04 : 0.04);
    }
    ctx.stroke();
  };

  DRAW.shiso = (ctx) => {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * TAU;
      const r = (i % 2 ? 0.062 : 0.07) * (1 - 0.35 * Math.abs(Math.sin(a)));
      ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3);
    }
    ctx.closePath();
    fillStroke(ctx, '#4caf50', 'rgba(20,70,30,0.6)', 0.004);
    ctx.strokeStyle = 'rgba(200,240,200,0.7)';
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(-0.08, 0);
    ctx.lineTo(0.08, 0);
    ctx.stroke();
  };

  DRAW.lemon = (ctx) => {
    circle(ctx, 0, 0, 0.055);
    fillStroke(ctx, '#ffe14d', 'rgba(170,130,10,0.7)', 0.004);
    circle(ctx, 0, 0, 0.045);
    ctx.fillStyle = '#fff4a8';
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,200,60,0.9)';
    ctx.lineWidth = 0.004;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 0.043, Math.sin(a) * 0.043);
      ctx.stroke();
    }
  };

  DRAW.soy = (ctx) => {
    ellipse(ctx, 0, 0.012, 0.09, 0.035);
    fillStroke(ctx, '#dcd6ca', OUTLINE, 0.004);
    ellipse(ctx, 0, 0, 0.09, 0.035);
    fillStroke(ctx, '#ffffff', OUTLINE, 0.004);
    ellipse(ctx, 0, 0.003, 0.07, 0.024);
    ctx.fillStyle = '#3a1c10';
    ctx.fill();
    shine(ctx, -0.03, -0.003, 0.02, 0.005, 0.5, 0);
  };

  DRAW.chopsticks = (ctx) => {
    // A little rest, then two sticks across it.
    ellipse(ctx, 0.1, 0.02, 0.025, 0.014);
    fillStroke(ctx, '#7aa8d8', OUTLINE, 0.003);
    for (const dy of [-0.012, 0.012]) {
      ctx.beginPath();
      ctx.moveTo(-0.2, dy + 0.012);
      ctx.lineTo(0.2, dy * 0.6);
      ctx.lineTo(0.2, dy * 0.6 - 0.014);
      ctx.lineTo(-0.2, dy - 0.004);
      ctx.closePath();
      fillStroke(ctx, '#c9813a', 'rgba(90,40,10,0.6)', 0.003);
    }
    ctx.fillStyle = '#c62f3a';
    ctx.fillRect(0.14, -0.022, 0.06, 0.035);
  };

  DRAW.sesame = (ctx, rnd) => {
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 3 ? '#f3e3b8' : '#2b2522';
      ellipse(ctx, (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.07, 0.009, 0.005, rnd() * TAU);
      ctx.fill();
    }
  };

  DRAW.onion = (ctx, rnd) => {
    for (let i = 0; i < 5; i++) {
      circle(ctx, (rnd() - 0.5) * 0.07, (rnd() - 0.5) * 0.05, 0.013);
      fillStroke(ctx, '#bfe59a', '#3f8a3a', 0.005);
    }
  };

  DRAW.sakura = (ctx) => {
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i / 5) * TAU);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-0.03, -0.03, -0.012, -0.05);
      ctx.lineTo(0, -0.042);
      ctx.lineTo(0.012, -0.05);
      ctx.quadraticCurveTo(0.03, -0.03, 0, 0);
      fillStroke(ctx, '#ffc6d9', 'rgba(200,90,130,0.6)', 0.003);
      ctx.restore();
    }
    circle(ctx, 0, 0, 0.01);
    ctx.fillStyle = '#e2557a';
    ctx.fill();
  };

  DRAW.maple = (ctx) => {
    ctx.beginPath();
    const pts = 5;
    for (let i = 0; i < pts * 2; i++) {
      const a = -Math.PI / 2 + (i / (pts * 2)) * TAU;
      const r = i % 2 ? 0.022 : 0.06;
      if (i === 5) continue;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    fillStroke(ctx, '#e0482c', 'rgba(110,20,10,0.6)', 0.004);
    ctx.strokeStyle = '#a3301c';
    ctx.lineWidth = 0.005;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 0.07);
    ctx.stroke();
  };

  DRAW.kiku = (ctx) => {
    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.rotate((i / 16) * TAU);
      ellipse(ctx, 0, -0.03, 0.009, 0.024);
      fillStroke(ctx, '#ffd23f', 'rgba(180,120,0,0.5)', 0.002);
      ctx.restore();
    }
    circle(ctx, 0, 0, 0.016);
    ctx.fillStyle = '#f2a91e';
    ctx.fill();
  };

  DRAW.heart = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(0, 0.045);
    ctx.bezierCurveTo(-0.07, -0.005, -0.04, -0.06, 0, -0.025);
    ctx.bezierCurveTo(0.04, -0.06, 0.07, -0.005, 0, 0.045);
    fillStroke(ctx, '#ff6f91', 'rgba(150,30,60,0.5)', 0.004);
    shine(ctx, -0.02, -0.02, 0.01, 0.006, 0.6);
  };

  DRAW.star = (ctx) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 0.022 : 0.052;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    fillStroke(ctx, '#ffd23f', 'rgba(170,120,0,0.6)', 0.004);
  };

  function toppingReach(dish, t) {
    const info = TOPPING_BY_ID[dish][t.type] || { r: 0.05 };
    const s = (t.size || 1) * TOPPING_SCALE;
    return { r: info.r * s, cy: 0 };
  }

  /** Draw one garnish. scale: 0..1 for popping in. */
  function drawTopping(ctx, t, time, scale) {
    const fn = DRAW[t.type];
    if (!fn || scale <= 0) return;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(t.rot || 0);
    const s = (t.size || 1) * (scale == null ? 1 : scale) * TOPPING_SCALE;
    ctx.scale(s, s);
    fn(ctx, seededRandom(t.seed || 7), time, t);
    ctx.restore();
  }

  /** Draw any dish. opts: { time, toppings (default true), toppingScale(t) } */
  function drawDish(ctx, item, opts) {
    opts = opts || {};
    const time = opts.time || 0;
    const rnd = seededRandom(item.seed || 1);
    if (item.dish === 'drink') drawDrink(ctx, item, rnd, time);
    else {
      drawPlate(ctx, item, seededRandom((item.seed || 1) + 5));
      if (item.dish === 'nigiri') drawNigiriPlate(ctx, item, rnd);
      else if (item.dish === 'maki') drawMakiPlate(ctx, item);
      else if (item.dish === 'appetizer') drawAppetizer(ctx, item, rnd, time);
      else drawDessert(ctx, item, rnd, time);
    }
    if (opts.toppings === false) return;
    for (const t of item.toppings || []) drawTopping(ctx, t, time, opts.toppingScale ? opts.toppingScale(t) : 1);
  }

  global.Sushi = {
    DISHES,
    PLATES,
    COLORED_PLATES,
    FISH,
    ROLLS,
    COATINGS,
    MAKI_SAUCES,
    FILLINGS,
    APPETIZERS,
    GYOZA_STYLES,
    TEMPURA,
    DESSERTS,
    ICE_FLAVORS,
    MOCHI_FLAVORS,
    SEASONS,
    DANGO,
    STAMPS,
    TAIYAKI_FILLINGS,
    DESSERT_SAUCES,
    DRINKS,
    RAMUNE,
    TOPPINGS,
    TOPPING_BY_ID,
    BOUNDS,
    toppingReach,
    drawDish,
    drawTopping,
    shade,
  };
})(window);

/*
 * Cupcake drawing.
 *
 * Everything is drawn in "unit" coordinates: the cupcake is about 1 unit
 * wide, with (0, 0) at the middle of the top edge of the paper liner.
 * y grows downwards, so the frosting is at negative y and the liner at
 * positive y. Toppings store their position in the same units, so the
 * cupcake can be drawn at any size.
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const RAINBOW = ['#ff5d73', '#ff9f43', '#ffd23f', '#5cc96b', '#4d96ff', '#9b6bff'];

  const LINER_PATTERNS = [
    { id: 'plain', label: 'Plain' },
    { id: 'stripes', label: 'Stripes' },
    { id: 'dots', label: 'Dots' },
    { id: 'zigzag', label: 'Zigzag' },
  ];

  const FLAVORS = [
    { id: 'vanilla', label: 'Vanilla', color: '#f5d9a0' },
    { id: 'chocolate', label: 'Chocolate', color: '#7a4a2e' },
    { id: 'strawberry', label: 'Strawberry', color: '#f7a8bd' },
    { id: 'lemon', label: 'Lemon', color: '#f9e27d' },
  ];

  const FROSTING_STYLES = [
    { id: 'swirl', label: 'Swirl' },
    { id: 'dome', label: 'Dome' },
    { id: 'rosette', label: 'Rose' },
    { id: 'drip', label: 'Drip' },
  ];

  // r: tap radius. cy: where the middle of the topping is, relative to its point.
  // colored: uses the chosen topping color.
  const TOPPINGS = [
    { id: 'sprinkles', label: 'Sprinkles', r: 0.12, cy: 0, colored: true },
    { id: 'pearls', label: 'Pearls', r: 0.11, cy: 0, colored: true },
    { id: 'cherry', label: 'Cherry', r: 0.08, cy: -0.02, colored: true },
    { id: 'strawberry', label: 'Berry', r: 0.09, cy: 0, colored: false },
    { id: 'heart', label: 'Heart', r: 0.075, cy: 0, colored: true },
    { id: 'star', label: 'Star', r: 0.08, cy: 0, colored: true },
    { id: 'gumdrop', label: 'Gumdrop', r: 0.07, cy: 0, colored: true },
    { id: 'flower', label: 'Flower', r: 0.08, cy: 0, colored: true },
    { id: 'letter', label: 'Letters', r: 0.07, cy: 0, colored: true },
    { id: 'candle', label: 'Candle', r: 0.13, cy: -0.13, colored: true },
  ];
  // Toppings are drawn this much bigger than their shapes below,
  // so they are easy to see and to grab with a finger.
  const TOPPING_SCALE = 1.6;
  for (const t of TOPPINGS) {
    t.r *= TOPPING_SCALE;
    t.cy *= TOPPING_SCALE;
  }
  const TOPPING_BY_ID = Object.fromEntries(TOPPINGS.map((t) => [t.id, t]));

  // ---------- helpers ----------

  function hexToRgb(hex) {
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

  const OUTLINE = 'rgba(70,35,45,0.28)';

  // ---------- plate ----------

  function drawPlate(ctx) {
    ctx.beginPath();
    ctx.ellipse(0, 0.6, 0.62, 0.09, 0, 0, TAU);
    ctx.fillStyle = 'rgba(70,35,45,0.12)';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0.58, 0.6, 0.08, 0, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 0.01;
    ctx.strokeStyle = 'rgba(70,35,45,0.15)';
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0.575, 0.44, 0.05, 0, 0, TAU);
    ctx.strokeStyle = 'rgba(70,35,45,0.08)';
    ctx.stroke();
  }

  // ---------- liner ----------

  function linerPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(-0.44, 0);
    ctx.lineTo(0.44, 0);
    ctx.lineTo(0.31, 0.53);
    ctx.quadraticCurveTo(0.3, 0.57, 0.26, 0.57);
    ctx.lineTo(-0.26, 0.57);
    ctx.quadraticCurveTo(-0.3, 0.57, -0.31, 0.53);
    ctx.closePath();
  }

  function drawLiner(ctx, liner) {
    const color = liner.color;
    linerPath(ctx);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = color;
    ctx.fillRect(-0.5, -0.05, 1, 0.7);

    const pleats = 12;
    const bx = 0.31 / 0.44;
    const pleat = (i) => {
      const a = -0.44 + (0.88 * i) / pleats;
      const b = -0.44 + (0.88 * (i + 1)) / pleats;
      ctx.beginPath();
      ctx.moveTo(a, 0);
      ctx.lineTo(b, 0);
      ctx.lineTo(b * bx, 0.6);
      ctx.lineTo(a * bx, 0.6);
      ctx.closePath();
    };

    if (liner.pattern === 'stripes') {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (let i = 0; i < pleats; i += 2) {
        pleat(i);
        ctx.fill();
      }
    } else if (liner.pattern === 'dots') {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      let row = 0;
      for (let y = 0.1; y < 0.56; y += 0.12, row++) {
        for (let x = -0.5 + (row % 2) * 0.07; x < 0.5; x += 0.14) {
          ctx.beginPath();
          ctx.arc(x, y, 0.026, 0, TAU);
          ctx.fill();
        }
      }
    } else if (liner.pattern === 'zigzag') {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 0.032;
      ctx.lineJoin = 'round';
      for (const y of [0.16, 0.38]) {
        ctx.beginPath();
        let up = true;
        for (let x = -0.5; x <= 0.5; x += 0.07) {
          ctx.lineTo(x, y + (up ? -0.04 : 0.04));
          up = !up;
        }
        ctx.stroke();
      }
    }

    // Pleats.
    for (let i = 0; i < pleats; i++) {
      pleat(i);
      ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.1)';
      ctx.fill();
    }
    // Shadow under the cake and a little shading at the bottom.
    const g = ctx.createLinearGradient(0, 0, 0, 0.57);
    g.addColorStop(0, 'rgba(60,20,30,0.22)');
    g.addColorStop(0.18, 'rgba(60,20,30,0)');
    g.addColorStop(0.8, 'rgba(60,20,30,0)');
    g.addColorStop(1, 'rgba(60,20,30,0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(-0.5, 0, 1, 0.6);
    ctx.restore();

    linerPath(ctx);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.012;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  // ---------- cake ----------

  function drawCake(ctx, flavorId) {
    const flavor = FLAVORS.find((f) => f.id === flavorId) || FLAVORS[0];
    ctx.beginPath();
    ctx.ellipse(0, -0.01, 0.475, 0.11, 0, Math.PI, TAU);
    ctx.quadraticCurveTo(0.47, 0.03, 0.43, 0.03);
    ctx.lineTo(-0.43, 0.03);
    ctx.quadraticCurveTo(-0.47, 0.03, -0.475, -0.01);
    ctx.closePath();
    ctx.fillStyle = flavor.color;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.012;
    ctx.stroke();
    // Crumbs.
    const rnd = seededRandom(9);
    ctx.fillStyle = shade(flavor.color, -0.18);
    for (let i = 0; i < 14; i++) {
      const x = (rnd() * 2 - 1) * 0.42;
      const y = -0.01 - rnd() * 0.07;
      ctx.beginPath();
      ctx.arc(x, y, 0.008 + rnd() * 0.008, 0, TAU);
      ctx.fill();
    }
  }

  // ---------- frosting ----------

  function fillFrosting(ctx, makePath, color, top, bottom) {
    makePath();
    if (color === 'rainbow') {
      ctx.save();
      ctx.clip();
      const bh = (bottom - top) / RAINBOW.length;
      RAINBOW.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(-0.6, top + i * bh, 1.2, bh + 0.01);
      });
      ctx.restore();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
    // Soft shine on top, shadow underneath.
    makePath();
    ctx.save();
    ctx.clip();
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, 'rgba(255,255,255,0.45)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.05)');
    g.addColorStop(1, 'rgba(60,20,30,0.14)');
    ctx.fillStyle = g;
    ctx.fillRect(-0.6, top - 0.05, 1.2, bottom - top + 0.1);
    ctx.restore();
    makePath();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.012;
    ctx.stroke();
  }

  function capsule(ctx, y, rx, ry) {
    ctx.beginPath();
    ctx.moveTo(-rx + ry, y - ry);
    ctx.lineTo(rx - ry, y - ry);
    ctx.arc(rx - ry, y, ry, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(-rx + ry, y + ry);
    ctx.arc(-rx + ry, y, ry, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.closePath();
  }

  function domePath(ctx, top) {
    ctx.beginPath();
    ctx.moveTo(-0.45, -0.03);
    ctx.bezierCurveTo(-0.45, top * 1.33, 0.45, top * 1.33, 0.45, -0.03);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const xa = 0.45 - (0.9 * i) / n;
      const xb = 0.45 - (0.9 * (i + 1)) / n;
      ctx.quadraticCurveTo((xa + xb) / 2, 0.035, xb, -0.03);
    }
    ctx.closePath();
  }

  function drawFrosting(ctx, frosting) {
    const color = frosting.color;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (frosting.style === 'swirl') {
      const tiers = [
        { y: -0.12, rx: 0.46, ry: 0.1 },
        { y: -0.28, rx: 0.37, ry: 0.095 },
        { y: -0.43, rx: 0.27, ry: 0.09 },
        { y: -0.56, rx: 0.16, ry: 0.08 },
      ];
      tiers.forEach((t, i) => {
        const c = color === 'rainbow' ? RAINBOW[i % RAINBOW.length] : color;
        fillFrosting(ctx, () => capsule(ctx, t.y, t.rx, t.ry), c, t.y - t.ry, t.y + t.ry);
        // Piping groove.
        ctx.beginPath();
        ctx.moveTo(-t.rx * 0.7, t.y + t.ry * 0.5);
        ctx.quadraticCurveTo(0, t.y - t.ry * 0.1, t.rx * 0.7, t.y - t.ry * 0.5);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 0.014;
        ctx.stroke();
      });
      const tipColor = color === 'rainbow' ? RAINBOW[4] : color;
      fillFrosting(
        ctx,
        () => {
          ctx.beginPath();
          ctx.moveTo(-0.075, -0.6);
          ctx.bezierCurveTo(-0.075, -0.665, -0.015, -0.69, 0.005, -0.74);
          ctx.bezierCurveTo(0.02, -0.69, 0.075, -0.665, 0.075, -0.6);
          ctx.closePath();
        },
        tipColor,
        -0.74,
        -0.6
      );
    } else if (frosting.style === 'dome') {
      fillFrosting(ctx, () => domePath(ctx, -0.34), color, -0.34, 0.03);
    } else if (frosting.style === 'rosette') {
      fillFrosting(ctx, () => domePath(ctx, -0.4), color, -0.4, 0.03);
      // Rose petals: a spiral of curves, kept inside the frosting.
      const lines = color === 'rainbow' ? 'rgba(255,255,255,0.6)' : shade(color, -0.2);
      ctx.save();
      domePath(ctx, -0.4);
      ctx.clip();
      ctx.lineWidth = 0.02;
      for (let k = 1; k <= 5; k++) {
        const rx = 0.085 * k;
        const ry = rx * 0.45;
        const start = k * 1.3;
        ctx.beginPath();
        ctx.ellipse(0, -0.21, rx, ry, 0, start, start + TAU * 0.8);
        ctx.strokeStyle = lines;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, -0.222, rx, ry, 0, start + 0.3, start + TAU * 0.7);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // drip
      const drips = [
        [0.37, 0.1],
        [0.2, 0.19],
        [0.02, 0.09],
        [-0.17, 0.21],
        [-0.35, 0.13],
      ];
      fillFrosting(
        ctx,
        () => {
          ctx.beginPath();
          ctx.moveTo(-0.47, -0.02);
          ctx.bezierCurveTo(-0.47, -0.3, 0.47, -0.3, 0.47, -0.02);
          for (const [x, len] of drips) {
            ctx.lineTo(x + 0.045, -0.02);
            ctx.lineTo(x + 0.045, len - 0.04);
            ctx.arc(x, len - 0.04, 0.045, 0, Math.PI);
            ctx.lineTo(x - 0.045, -0.02);
          }
          ctx.lineTo(-0.47, -0.02);
          ctx.closePath();
        },
        color,
        -0.24,
        0.2
      );
    }
  }

  // ---------- toppings ----------

  function starPath(ctx, R, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? r : R;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
  }

  function shine(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, -0.5, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fill();
  }

  /**
   * A fill for a topping: the color itself, or a top-to-bottom rainbow
   * when the color is 'rainbow'. y0/y1 are the top and bottom of the shape.
   */
  function paint(ctx, color, y0, y1) {
    if (color !== 'rainbow') return color;
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    RAINBOW.forEach((c, i) => g.addColorStop(i / (RAINBOW.length - 1), c));
    return g;
  }

  /** Tap radius and centre offset of a placed topping, allowing for its size. */
  function toppingReach(t) {
    const info = TOPPING_BY_ID[t.type] || { r: 0.12, cy: 0 };
    const size = t.size || 1;
    return { r: info.r * size, cy: info.cy * size };
  }

  /** Draw one topping. time (seconds) animates the candle flame. */
  function drawTopping(ctx, t, time, scale) {
    const s = scale == null ? 1 : scale;
    if (s <= 0) return;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(t.rot || 0);
    const k = s * TOPPING_SCALE * (t.size || 1);
    ctx.scale(k, k);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.01;
    ctx.strokeStyle = OUTLINE;
    // Older sprinkles and cherries were saved without a color.
    const color = t.color || { sprinkles: 'rainbow', cherry: '#e0213f' }[t.type] || '#ff8fb8';
    const rnd = seededRandom(t.seed || 1);

    switch (t.type) {
      case 'sprinkles': {
        ctx.lineWidth = 0.017;
        for (let i = 0; i < 16; i++) {
          const a = rnd() * TAU;
          const r = Math.sqrt(rnd()) * 0.1;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r * 0.8;
          const ang = rnd() * Math.PI;
          const pickRainbow = RAINBOW[Math.floor(rnd() * RAINBOW.length)];
          const tint = [-0.3, -0.12, 0, 0.18, 0.38][Math.floor(rnd() * 5)];
          // One color in a few light and dark shades, or all the rainbow colors.
          ctx.strokeStyle = color === 'rainbow' ? pickRainbow : shade(color, tint);
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(ang) * 0.018, y - Math.sin(ang) * 0.018);
          ctx.lineTo(x + Math.cos(ang) * 0.018, y + Math.sin(ang) * 0.018);
          ctx.stroke();
        }
        break;
      }
      case 'pearls': {
        for (let i = 0; i < 11; i++) {
          const a = rnd() * TAU;
          const r = Math.sqrt(rnd()) * 0.09;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r * 0.8;
          ctx.beginPath();
          ctx.arc(x, y, 0.017, 0, TAU);
          ctx.fillStyle = color === 'rainbow' ? RAINBOW[i % RAINBOW.length] : color;
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x - 0.005, y - 0.006, 0.006, 0, TAU);
          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          ctx.fill();
        }
        break;
      }
      case 'cherry': {
        ctx.beginPath();
        ctx.moveTo(0.005, -0.05);
        ctx.quadraticCurveTo(0.02, -0.13, 0.08, -0.16);
        ctx.strokeStyle = '#6b8f3a';
        ctx.lineWidth = 0.014;
        ctx.stroke();
        let g;
        if (color === 'rainbow') {
          g = paint(ctx, color, -0.065, 0.065);
        } else {
          g = ctx.createRadialGradient(-0.02, -0.02, 0.005, 0, 0, 0.07);
          g.addColorStop(0, shade(color, 0.3));
          g.addColorStop(1, shade(color, -0.2));
        }
        ctx.beginPath();
        ctx.arc(0, 0, 0.065, 0, TAU);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.01;
        ctx.stroke();
        shine(ctx, -0.025, -0.025, 0.018, 0.01);
        break;
      }
      case 'strawberry': {
        ctx.beginPath();
        ctx.moveTo(0, 0.085);
        ctx.bezierCurveTo(-0.1, 0.02, -0.085, -0.06, 0, -0.05);
        ctx.bezierCurveTo(0.085, -0.06, 0.1, 0.02, 0, 0.085);
        ctx.fillStyle = '#ff4d5e';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe28a';
        for (const [x, y] of [[-0.035, -0.02], [0, -0.02], [0.035, -0.02], [-0.02, 0.015], [0.02, 0.015], [0, 0.045], [-0.045, 0.01], [0.045, 0.01]]) {
          ctx.beginPath();
          ctx.ellipse(x, y, 0.006, 0.009, 0, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = '#5cc96b';
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i - 2) * 0.55;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 0.03, -0.055 + Math.sin(a) * 0.012, 0.03, 0.011, a, 0, TAU);
          ctx.fill();
        }
        break;
      }
      case 'heart': {
        ctx.beginPath();
        ctx.moveTo(0, 0.055);
        ctx.bezierCurveTo(-0.09, 0, -0.065, -0.075, 0, -0.035);
        ctx.bezierCurveTo(0.065, -0.075, 0.09, 0, 0, 0.055);
        ctx.fillStyle = paint(ctx, color, -0.06, 0.055);
        ctx.fill();
        ctx.stroke();
        shine(ctx, -0.03, -0.025, 0.015, 0.008);
        break;
      }
      case 'star': {
        starPath(ctx, 0.078, 0.034);
        ctx.fillStyle = paint(ctx, color, -0.078, 0.065);
        ctx.fill();
        ctx.stroke();
        shine(ctx, -0.015, -0.025, 0.012, 0.007);
        break;
      }
      case 'gumdrop': {
        ctx.beginPath();
        ctx.moveTo(-0.058, 0.04);
        ctx.bezierCurveTo(-0.065, -0.07, 0.065, -0.07, 0.058, 0.04);
        ctx.quadraticCurveTo(0, 0.055, -0.058, 0.04);
        ctx.closePath();
        ctx.fillStyle = paint(ctx, color, -0.05, 0.045);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        for (let i = 0; i < 10; i++) {
          ctx.beginPath();
          ctx.arc((rnd() * 2 - 1) * 0.04, -0.035 + rnd() * 0.065, 0.006, 0, TAU);
          ctx.fill();
        }
        break;
      }
      case 'flower': {
        ctx.fillStyle = paint(ctx, color, -0.075, 0.075);
        for (let i = 0; i < 5; i++) {
          const a = (i * TAU) / 5 - Math.PI / 2;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 0.038, Math.sin(a) * 0.038, 0.034, 0.024, a, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 0.022, 0, TAU);
        ctx.fillStyle = '#ffd23f';
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'letter': {
        // Canvas text is drawn large and scaled down, because tiny font
        // sizes render badly.
        const ch = t.ch || 'A';
        ctx.scale(0.001, 0.001);
        ctx.font = '900 120px ui-rounded, "Arial Rounded MT Bold", "Nunito", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 26;
        ctx.strokeStyle = 'rgba(70,35,45,0.35)';
        ctx.strokeText(ch, 0, 6);
        ctx.lineWidth = 18;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(ch, 0, 6);
        ctx.fillStyle = paint(ctx, color, -50, 60);
        ctx.fillText(ch, 0, 6);
        ctx.save();
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.rect(-80, -60, 160, 40);
        ctx.clip();
        ctx.fillText(ch, 0, 6);
        ctx.restore();
        break;
      }
      case 'candle': {
        // Stick, standing on the point where it was placed.
        ctx.beginPath();
        ctx.rect(-0.022, -0.2, 0.044, 0.2);
        ctx.fillStyle = paint(ctx, color, -0.2, 0);
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 0.014;
        for (let y = -0.22; y < 0.04; y += 0.05) {
          ctx.beginPath();
          ctx.moveTo(-0.03, y + 0.03);
          ctx.lineTo(0.03, y);
          ctx.stroke();
        }
        ctx.restore();
        ctx.beginPath();
        ctx.rect(-0.022, -0.2, 0.044, 0.2);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.01;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -0.2);
        ctx.lineTo(0, -0.225);
        ctx.strokeStyle = '#4a3b35';
        ctx.lineWidth = 0.008;
        ctx.stroke();
        // Gentle flame.
        const f = 1 + Math.sin((time || 0) * 5 + (t.seed % 7)) * 0.06;
        ctx.save();
        ctx.translate(0, -0.225);
        ctx.scale(1 / f, f);
        ctx.beginPath();
        ctx.arc(0, -0.035, 0.06, 0, TAU);
        ctx.fillStyle = 'rgba(255,220,120,0.25)';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -0.08);
        ctx.bezierCurveTo(0.035, -0.04, 0.03, 0.0, 0, 0.0);
        ctx.bezierCurveTo(-0.03, 0.0, -0.035, -0.04, 0, -0.08);
        const g = ctx.createLinearGradient(0, -0.08, 0, 0);
        g.addColorStop(0, '#ffb347');
        g.addColorStop(1, '#ffe66d');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.restore();
        break;
      }
    }
    ctx.restore();
  }

  /**
   * Draw a whole cupcake.
   * opts: { time, plate (default true), toppingScale(t) -> 0..1 for pop-in }
   */
  function drawCupcake(ctx, cup, opts) {
    opts = opts || {};
    if (opts.plate !== false) drawPlate(ctx);
    drawLiner(ctx, cup.liner);
    drawCake(ctx, cup.cake);
    drawFrosting(ctx, cup.frosting);
    if (opts.toppings !== false) {
      for (const t of cup.toppings || []) {
        drawTopping(ctx, t, opts.time, opts.toppingScale ? opts.toppingScale(t) : 1);
      }
    }
  }

  global.Cupcake = {
    RAINBOW,
    LINER_PATTERNS,
    FLAVORS,
    FROSTING_STYLES,
    TOPPINGS,
    TOPPING_BY_ID,
    toppingReach,
    drawCupcake,
    drawTopping,
    shade,
  };
})(window);

/*
 * Princess doll drawing.
 *
 * The doll is drawn in "unit" coordinates: about 2 units tall, centred on
 * (0, 0), with y growing downwards (head near y = -0.6, feet near y = 0.86).
 * Because everything is drawn as shapes, the doll stays sharp at any zoom,
 * so the small details (eyelashes, nails, rings, shoe gems) are worth a look.
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const RAINBOW = ['#ff5d73', '#ff9f43', '#ffd23f', '#5cc96b', '#4d96ff', '#9b6bff'];

  // ---------- options ----------

  const HAIR_LENGTHS = [
    { id: 'short', label: 'Short' },
    { id: 'shoulder', label: 'Shoulder' },
    { id: 'long', label: 'Long' },
    { id: 'extra', label: 'Extra long' },
  ];
  const GOWN_LENGTHS = [
    { id: 'short', label: 'Short' },
    { id: 'midi', label: 'Middle' },
    { id: 'long', label: 'Long' },
  ];
  const SLEEVES = [
    { id: 'none', label: 'None' },
    { id: 'straps', label: 'Straps' },
    { id: 'puff', label: 'Puffy' },
    { id: 'long', label: 'Long' },
  ];
  const PATTERNS = [
    { id: 'plain', label: 'Plain' },
    { id: 'dots', label: 'Dots' },
    { id: 'stripes', label: 'Stripes' },
    { id: 'stars', label: 'Stars' },
    { id: 'flowers', label: 'Flowers' },
    { id: 'sparkles', label: 'Sparkles' },
  ];
  const TIARAS = [
    { id: 'none', label: 'None' },
    { id: 'tiara', label: 'Tiara' },
    { id: 'crown', label: 'Crown' },
    { id: 'flowers', label: 'Flowers' },
  ];
  const EARRINGS = [
    { id: 'none', label: 'None' },
    { id: 'studs', label: 'Studs' },
    { id: 'hoops', label: 'Hoops' },
    { id: 'drops', label: 'Drops' },
  ];
  const RINGS = [
    { id: 'none', label: 'None' },
    { id: 'one', label: 'One hand' },
    { id: 'both', label: 'Both hands' },
  ];
  const NECKLACES = [
    { id: 'none', label: 'None' },
    { id: 'pearls', label: 'Pearls' },
    { id: 'pendant', label: 'Pendant' },
  ];
  const METALS = [
    { id: 'gold', label: 'Gold', color: '#e8b931' },
    { id: 'silver', label: 'Silver', color: '#c9d1d9' },
    { id: 'rose', label: 'Rose gold', color: '#e8a598' },
  ];
  const EXTRAS = [
    { id: 'handbag', label: 'Handbag' },
    { id: 'belt', label: 'Belt' },
    { id: 'scepter', label: 'Scepter' },
    { id: 'bow', label: 'Bow & arrows' },
  ];
  const SHOE_STYLES = [
    { id: 'flats', label: 'Flats' },
    { id: 'heels', label: 'Heels' },
    { id: 'boots', label: 'Boots' },
    { id: 'mermaid', label: 'Mermaid' },
  ];
  const BLING = [
    { id: 'none', label: 'None' },
    { id: 'gems', label: 'Gems' },
    { id: 'bows', label: 'Bows' },
    { id: 'sparkles', label: 'Sparkles' },
  ];

  // Places worth a closer look (centre and zoom), used by the zoom buttons
  // and the little pictures on the option buttons.
  const FOCUS = {
    whole: { x: 0, y: 0, z: 1 },
    face: { x: 0, y: -0.58, z: 3.2 },
    hair: { x: 0, y: -0.3, z: 1.5 },
    eyes: { x: 0, y: -0.565, z: 7 },
    top: { x: 0, y: -0.3, z: 2.6 },
    tiara: { x: 0, y: -0.7, z: 4.5 },
    ear: { x: 0.14, y: -0.54, z: 7 },
    neck: { x: 0, y: -0.36, z: 5 },
    hand: { x: 0.2, y: -0.01, z: 9 },
    hands: { x: 0, y: -0.04, z: 2.8 },
    waist: { x: 0, y: -0.1, z: 2.2 },
    feet: { x: 0, y: 0.84, z: 3.4 },
    sash: { x: 0, y: -0.24, z: 3 },
    platform: { x: 0, y: 0.98, z: 2.2 },
    shoe: { x: 0.08, y: 0.86, z: 7 },
  };

  // ---------- helpers ----------

  function hexToRgb(hex) {
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function shade(hex, amt) {
    if (hex === 'rainbow') hex = RAINBOW[4];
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

  /** A color, or a top-to-bottom rainbow between y0 and y1. */
  function paint(ctx, color, y0, y1) {
    if (color !== 'rainbow') return color;
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    RAINBOW.forEach((c, i) => g.addColorStop(i / (RAINBOW.length - 1), c));
    return g;
  }

  const metalOf = (d) => (METALS.find((m) => m.id === d.jewels.metal) || METALS[0]).color;

  const OUT = 'rgba(60,30,50,0.4)';
  const LW = 0.005;

  function outline(ctx, w) {
    ctx.strokeStyle = OUT;
    ctx.lineWidth = w || LW;
    ctx.stroke();
  }

  function gem(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = paint(ctx, color, y - r, y + r);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,20,40,0.45)';
    ctx.lineWidth = r * 0.22;
    ctx.stroke();
    // facets
    ctx.beginPath();
    ctx.moveTo(x - r * 0.55, y - r * 0.1);
    ctx.lineTo(x, y - r * 0.6);
    ctx.lineTo(x + r * 0.55, y - r * 0.1);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = r * 0.12;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x - r * 0.32, y - r * 0.32, r * 0.25, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
  }

  function twinkle(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function starPath(ctx, x, y, R, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? r : R;
      ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    ctx.closePath();
  }

  function littleFlower(ctx, x, y, r, petal, middle) {
    ctx.fillStyle = petal;
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.45, 0, TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y, r * 0.35, 0, TAU);
    ctx.fillStyle = middle || '#ffd23f';
    ctx.fill();
  }

  function bowShape(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - r, y - r * 0.6);
    ctx.lineTo(x - r, y + r * 0.6);
    ctx.closePath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + r, y - r * 0.6);
    ctx.lineTo(x + r, y + r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,20,40,0.35)';
    ctx.lineWidth = r * 0.12;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r * 0.28, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }

  /** Fill the current clip area with a gown pattern. */
  function fillPattern(ctx, d, x0, y0, x1, y1) {
    const pc = d.gown.pcolor;
    const rnd = seededRandom(11);
    const step = 0.07;
    switch (d.gown.pattern) {
      case 'dots':
        ctx.fillStyle = pc;
        for (let y = y0, row = 0; y < y1; y += step, row++) {
          for (let x = x0 + (row % 2) * step * 0.5; x < x1; x += step) {
            ctx.beginPath();
            ctx.arc(x, y, 0.014, 0, TAU);
            ctx.fill();
          }
        }
        break;
      case 'stripes':
        ctx.fillStyle = pc;
        for (let x = x0; x < x1; x += 0.06) ctx.fillRect(x, y0, 0.022, y1 - y0);
        break;
      case 'stars':
        ctx.fillStyle = pc;
        for (let y = y0, row = 0; y < y1; y += step, row++) {
          for (let x = x0 + (row % 2) * step * 0.5; x < x1; x += step) {
            starPath(ctx, x, y, 0.017, 0.007);
            ctx.fill();
          }
        }
        break;
      case 'flowers':
        for (let y = y0, row = 0; y < y1; y += step * 1.1, row++) {
          for (let x = x0 + (row % 2) * step * 0.55; x < x1; x += step * 1.1) {
            littleFlower(ctx, x, y, 0.022, pc);
          }
        }
        break;
      case 'sparkles':
        for (let i = 0; i < 140; i++) {
          const x = x0 + rnd() * (x1 - x0);
          const y = y0 + rnd() * (y1 - y0);
          twinkle(ctx, x, y, 0.006 + rnd() * 0.01, pc);
        }
        break;
    }
  }

  // ---------- body measurements ----------

  const HEAD_Y = -0.58;
  const HAIR_END = { short: -0.47, shoulder: -0.32, long: -0.02, extra: 0.38 };
  const HAIR_HALF = { short: 0.185, shoulder: 0.2, long: 0.22, extra: 0.23 };
  const SKIRT = {
    short: { hem: 0.22, hw: 0.25 },
    midi: { hem: 0.5, hw: 0.3 },
    long: { hem: 0.84, hw: 0.38 },
  };
  const SHOULDER = (s) => ({ x: s * 0.115, y: -0.345 });
  const ELBOW = (s) => ({ x: s * 0.168, y: -0.2 });
  const WRIST = (s) => ({ x: s * 0.198, y: -0.055 });
  const HAND = (s) => ({ x: s * 0.203, y: -0.02 });
  const ANKLE = (s) => ({ x: s * 0.05, y: 0.835 });

  // ---------- hair ----------

  function backHair(ctx, d) {
    const L = HAIR_END[d.hair.length] != null ? HAIR_END[d.hair.length] : HAIR_END.long;
    const hw = HAIR_HALF[d.hair.length] || 0.22;
    ctx.beginPath();
    ctx.moveTo(-0.16, HEAD_Y + 0.02);
    ctx.bezierCurveTo(-0.19, HEAD_Y - 0.25, 0.19, HEAD_Y - 0.25, 0.16, HEAD_Y + 0.02);
    ctx.bezierCurveTo(0.19, HEAD_Y + 0.1, hw + 0.01, L - 0.12, hw, L);
    const waves = 6;
    for (let i = 0; i < waves; i++) {
      const xa = hw - (2 * hw * i) / waves;
      const xb = hw - (2 * hw * (i + 1)) / waves;
      ctx.quadraticCurveTo((xa + xb) / 2, L + 0.035, xb, L);
    }
    ctx.bezierCurveTo(-hw - 0.01, L - 0.12, -0.19, HEAD_Y + 0.1, -0.16, HEAD_Y + 0.02);
    ctx.closePath();
    ctx.fillStyle = paint(ctx, d.hair.color, HEAD_Y - 0.2, L);
    ctx.fill();
    outline(ctx);
    // A darker inside, behind the neck, for depth.
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(0, HEAD_Y + 0.2, 0.13, Math.max(0.05, (L - HEAD_Y) * 0.6), 0, 0, TAU);
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    ctx.fill();
    // Strands.
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 0.004;
    for (const x of [-0.17, -0.1, 0.1, 0.17]) {
      ctx.beginPath();
      ctx.moveTo(x * 0.8, HEAD_Y);
      ctx.quadraticCurveTo(x * 1.2, (HEAD_Y + L) / 2, x * 1.05, L);
      ctx.stroke();
    }
    ctx.restore();
  }

  function frontHair(ctx, d) {
    const color = d.hair.color;
    const L = HAIR_END[d.hair.length] != null ? HAIR_END[d.hair.length] : HAIR_END.long;
    const fill = paint(ctx, color, HEAD_Y - 0.2, Math.max(L, HEAD_Y + 0.1));

    // Locks framing the face (not for short hair).
    if (d.hair.length !== 'short') {
      const Lf = Math.min(L, 0.08);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 0.12, HEAD_Y - 0.04);
        ctx.bezierCurveTo(s * 0.19, HEAD_Y + 0.02, s * 0.17, Lf - 0.12, s * 0.2, Lf);
        ctx.quadraticCurveTo(s * 0.175, Lf + 0.015, s * 0.155, Lf - 0.015);
        ctx.bezierCurveTo(s * 0.14, Lf - 0.12, s * 0.135, HEAD_Y + 0.1, s * 0.125, HEAD_Y + 0.02);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        outline(ctx);
      }
    }

    // Top of the head and the fringe.
    ctx.beginPath();
    ctx.moveTo(-0.158, HEAD_Y + 0.03);
    ctx.bezierCurveTo(-0.178, HEAD_Y - 0.24, 0.178, HEAD_Y - 0.24, 0.158, HEAD_Y + 0.03);
    const fringe = [
      [0.12, HEAD_Y - 0.06],
      [0.05, HEAD_Y - 0.075],
      [-0.03, HEAD_Y - 0.065],
      [-0.1, HEAD_Y - 0.08],
      [-0.158, HEAD_Y + 0.03],
    ];
    let px = 0.158;
    let py = HEAD_Y + 0.03;
    for (const [x, y] of fringe) {
      ctx.quadraticCurveTo((px + x) / 2 + 0.01, Math.min(py, y) - 0.03, x, y);
      px = x;
      py = y;
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    outline(ctx);
    // Shine.
    ctx.beginPath();
    ctx.ellipse(-0.05, HEAD_Y - 0.13, 0.07, 0.022, -0.25, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fill();
  }

  // ---------- face ----------

  function face(ctx, d, opts) {
    const skin = d.skin;
    // Ears.
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 0.143, HEAD_Y + 0.005, 0.022, 0.032, 0, 0, TAU);
      ctx.fillStyle = skin;
      ctx.fill();
      outline(ctx);
    }
    // Head.
    ctx.beginPath();
    ctx.ellipse(0, HEAD_Y, 0.145, 0.165, 0, 0, TAU);
    ctx.fillStyle = skin;
    ctx.fill();
    outline(ctx);

    // Cheeks.
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 0.088, HEAD_Y + 0.07, 0.03, 0.018, 0, 0, TAU);
      ctx.fillStyle = 'rgba(255,110,140,0.3)';
      ctx.fill();
    }

    // Eyebrows.
    ctx.strokeStyle = d.hair.color === 'rainbow' ? '#6b4a3a' : shade(d.hair.color, -0.35);
    ctx.lineWidth = 0.008;
    ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 0.03, HEAD_Y - 0.045);
      ctx.quadraticCurveTo(s * 0.06, HEAD_Y - 0.065, s * 0.088, HEAD_Y - 0.05);
      ctx.stroke();
    }

    // Eyes (they blink now and then).
    const t = opts.time || 0;
    const blink = opts.time != null && t % 5.5 > 5.35;
    for (const s of [-1, 1]) eye(ctx, s * 0.058, HEAD_Y + 0.015, d.eyes, s, blink);

    // Nose.
    ctx.beginPath();
    ctx.moveTo(-0.008, HEAD_Y + 0.07);
    ctx.quadraticCurveTo(0, HEAD_Y + 0.078, 0.008, HEAD_Y + 0.07);
    ctx.strokeStyle = 'rgba(120,60,60,0.45)';
    ctx.lineWidth = 0.005;
    ctx.stroke();

    // Smile.
    ctx.beginPath();
    ctx.moveTo(-0.032, HEAD_Y + 0.1);
    ctx.quadraticCurveTo(0, HEAD_Y + 0.135, 0.032, HEAD_Y + 0.1);
    ctx.quadraticCurveTo(0, HEAD_Y + 0.118, -0.032, HEAD_Y + 0.1);
    ctx.fillStyle = '#e8607f';
    ctx.fill();
    ctx.strokeStyle = 'rgba(140,40,70,0.6)';
    ctx.lineWidth = 0.004;
    ctx.stroke();
  }

  function eye(ctx, x, y, color, s, closed) {
    if (closed) {
      ctx.beginPath();
      ctx.moveTo(x - 0.03, y);
      ctx.quadraticCurveTo(x, y + 0.018, x + 0.03, y);
      ctx.strokeStyle = '#2b1d24';
      ctx.lineWidth = 0.006;
      ctx.stroke();
      return;
    }
    // White.
    ctx.beginPath();
    ctx.ellipse(x, y, 0.03, 0.035, 0, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Iris with a soft ring.
    const g = ctx.createRadialGradient(x, y + 0.004, 0.004, x, y + 0.004, 0.025);
    g.addColorStop(0, shade(color, 0.35));
    g.addColorStop(0.75, color);
    g.addColorStop(1, shade(color, -0.45));
    ctx.beginPath();
    ctx.arc(x, y + 0.004, 0.024, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    // Little flecks you can see up close.
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 0.0015;
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 0.013, y + 0.004 + Math.sin(a) * 0.013);
      ctx.lineTo(x + Math.cos(a) * 0.021, y + 0.004 + Math.sin(a) * 0.021);
      ctx.stroke();
    }
    // Pupil and sparkles.
    ctx.beginPath();
    ctx.arc(x, y + 0.004, 0.011, 0, TAU);
    ctx.fillStyle = '#1b1218';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 0.008, y - 0.006, 0.0065, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 0.009, y + 0.012, 0.0032, 0, TAU);
    ctx.fill();
    // Eyelid shadow.
    ctx.fillStyle = 'rgba(80,40,60,0.12)';
    ctx.fillRect(x - 0.04, y - 0.04, 0.08, 0.012);
    ctx.restore();
    // Lash line and lashes.
    ctx.beginPath();
    ctx.ellipse(x, y, 0.031, 0.036, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = '#2b1d24';
    ctx.lineWidth = 0.007;
    ctx.stroke();
    ctx.lineWidth = 0.004;
    for (const k of [0, 1, 2]) {
      const a = Math.PI * (s > 0 ? 1.7 + k * 0.11 : 1.3 - k * 0.11);
      const bx = x + Math.cos(a) * 0.031;
      const by = y + Math.sin(a) * 0.036;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a) * 0.014 + s * 0.006, by + Math.sin(a) * 0.014);
      ctx.stroke();
    }
  }

  // ---------- body ----------

  function legs(ctx, d) {
    for (const s of [-1, 1]) {
      const a = ANKLE(s);
      ctx.beginPath();
      ctx.moveTo(s * 0.045, 0.05);
      ctx.lineTo(a.x, a.y);
      ctx.lineCap = 'round';
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 0.05;
      ctx.stroke();
      ctx.strokeStyle = d.skin;
      ctx.lineWidth = 0.041;
      ctx.stroke();
    }
  }

  function mermaidTail(ctx, d) {
    const c = d.shoes.color;
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(-0.085, -0.02);
      ctx.bezierCurveTo(-0.11, 0.3, -0.06, 0.6, -0.025, 0.74);
      ctx.bezierCurveTo(-0.08, 0.79, -0.16, 0.85, -0.19, 0.94);
      ctx.quadraticCurveTo(-0.09, 0.9, 0, 0.85);
      ctx.quadraticCurveTo(0.09, 0.9, 0.19, 0.94);
      ctx.bezierCurveTo(0.16, 0.85, 0.08, 0.79, 0.025, 0.74);
      ctx.bezierCurveTo(0.06, 0.6, 0.11, 0.3, 0.085, -0.02);
      ctx.closePath();
    };
    path();
    ctx.fillStyle = paint(ctx, c, 0, 0.94);
    ctx.fill();
    ctx.save();
    path();
    ctx.clip();
    // Scales.
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 0.004;
    for (let y = 0.0, row = 0; y < 0.76; y += 0.03, row++) {
      for (let x = -0.12 + (row % 2) * 0.02; x < 0.12; x += 0.04) {
        ctx.beginPath();
        ctx.arc(x, y, 0.02, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      }
    }
    // Fin lines.
    for (const s of [-1, 1]) {
      for (let k = 1; k <= 4; k++) {
        ctx.beginPath();
        ctx.moveTo(s * 0.01, 0.78);
        ctx.quadraticCurveTo(s * 0.04 * k, 0.84, s * 0.045 * k, 0.9 + k * 0.006);
        ctx.stroke();
      }
    }
    const g = ctx.createLinearGradient(-0.12, 0, 0.12, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.12)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0.15)');
    ctx.fillStyle = g;
    ctx.fillRect(-0.2, -0.05, 0.4, 1.0);
    ctx.restore();
    path();
    outline(ctx);
    // Bling on the fin.
    const b = d.shoes.bling;
    const bc = d.shoes.blingColor;
    if (b === 'gems') {
      gem(ctx, 0, 0.8, 0.018, bc);
      gem(ctx, -0.09, 0.88, 0.012, bc);
      gem(ctx, 0.09, 0.88, 0.012, bc);
    } else if (b === 'bows') {
      bowShape(ctx, 0, 0.75, 0.03, bc);
    } else if (b === 'sparkles') {
      const rnd = seededRandom(5);
      for (let i = 0; i < 24; i++) {
        twinkle(ctx, (rnd() * 2 - 1) * 0.15, 0.75 + rnd() * 0.17, 0.006 + rnd() * 0.007, bc);
      }
    }
  }

  function shoe(ctx, d, s) {
    const style = d.shoes.style;
    const c = d.shoes.color;
    const a = ANKLE(s);
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.scale(s, 1); // toes point outwards
    const fill = paint(ctx, c, -0.13, 0.07);
    let path;
    if (style === 'heels') {
      path = () => {
        ctx.beginPath();
        ctx.moveTo(-0.022, -0.012);
        ctx.lineTo(-0.024, 0.02);
        ctx.lineTo(-0.021, 0.062);
        ctx.lineTo(-0.013, 0.062);
        ctx.lineTo(-0.009, 0.03);
        ctx.quadraticCurveTo(0.02, 0.04, 0.046, 0.062);
        ctx.lineTo(0.062, 0.064);
        ctx.quadraticCurveTo(0.075, 0.06, 0.068, 0.047);
        ctx.quadraticCurveTo(0.052, 0.026, 0.03, 0.008);
        ctx.lineTo(0.018, -0.004);
        ctx.closePath();
      };
    } else {
      path = () => {
        ctx.beginPath();
        if (style === 'boots') {
          ctx.moveTo(-0.027, -0.14);
          ctx.lineTo(0.027, -0.14);
          ctx.lineTo(0.028, 0.0);
        } else {
          ctx.moveTo(-0.022, -0.006);
          ctx.lineTo(0.022, -0.004);
        }
        ctx.quadraticCurveTo(0.045, 0.004, 0.064, 0.018);
        ctx.quadraticCurveTo(0.074, 0.03, 0.062, 0.037);
        ctx.lineTo(-0.012, 0.037);
        ctx.quadraticCurveTo(-0.027, 0.036, -0.027, 0.02);
        ctx.lineTo(style === 'boots' ? -0.027 : -0.022, style === 'boots' ? -0.14 : -0.006);
        ctx.closePath();
      };
    }
    path();
    ctx.fillStyle = fill;
    ctx.fill();
    // Shine.
    ctx.save();
    path();
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(0.03, 0.012, 0.025, 0.007, 0.35, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
    if (style === 'boots') {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(-0.03, -0.145, 0.06, 0.022);
    }
    ctx.restore();
    path();
    outline(ctx, 0.004);
    if (style === 'flats') {
      // Strap.
      ctx.beginPath();
      ctx.moveTo(-0.02, 0.004);
      ctx.quadraticCurveTo(0.005, -0.008, 0.024, 0.0);
      ctx.strokeStyle = shade(c, -0.25);
      ctx.lineWidth = 0.006;
      ctx.stroke();
    }

    // Bling.
    const b = d.shoes.bling;
    const bc = d.shoes.blingColor;
    const top = style === 'heels' ? { x: 0.036, y: 0.026 } : { x: 0.036, y: 0.012 };
    if (b === 'gems') {
      gem(ctx, top.x, top.y, 0.009, bc);
      gem(ctx, top.x - 0.022, top.y - 0.006, 0.006, bc);
      if (style === 'boots') {
        gem(ctx, 0, -0.1, 0.008, bc);
        gem(ctx, 0, -0.06, 0.008, bc);
      }
    } else if (b === 'bows') {
      bowShape(ctx, style === 'boots' ? 0 : top.x - 0.008, style === 'boots' ? -0.12 : top.y - 0.004, 0.016, bc);
    } else if (b === 'sparkles') {
      ctx.save();
      path();
      ctx.clip();
      const rnd = seededRandom(3);
      for (let i = 0; i < 16; i++) {
        twinkle(ctx, -0.03 + rnd() * 0.1, -0.15 + rnd() * 0.22, 0.003 + rnd() * 0.004, bc);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function skirtPath(ctx, len) {
    const k = SKIRT[len] || SKIRT.long;
    const { hem, hw } = k;
    ctx.beginPath();
    ctx.moveTo(-0.075, -0.13);
    ctx.bezierCurveTo(-0.14, -0.06, -hw * 0.95, hem - 0.25, -hw, hem);
    const n = 9;
    for (let i = 0; i < n; i++) {
      const xa = -hw + (2 * hw * i) / n;
      const xb = -hw + (2 * hw * (i + 1)) / n;
      ctx.quadraticCurveTo((xa + xb) / 2, hem + 0.03, xb, hem);
    }
    ctx.bezierCurveTo(hw * 0.95, hem - 0.25, 0.14, -0.06, 0.075, -0.13);
    ctx.closePath();
    return k;
  }

  function skirt(ctx, d) {
    const k = skirtPath(ctx, d.gown.length);
    ctx.fillStyle = paint(ctx, d.gown.color, -0.13, k.hem);
    ctx.fill();
    ctx.save();
    skirtPath(ctx, d.gown.length);
    ctx.clip();
    fillPattern(ctx, d, -k.hw - 0.05, -0.15, k.hw + 0.05, k.hem + 0.05);
    // Soft folds.
    for (const f of [-0.75, -0.4, -0.1, 0.2, 0.5, 0.8]) {
      ctx.beginPath();
      ctx.moveTo(f * 0.06, -0.12);
      ctx.quadraticCurveTo(f * k.hw * 0.7, k.hem * 0.5, f * k.hw, k.hem + 0.03);
      ctx.strokeStyle = 'rgba(60,20,50,0.1)';
      ctx.lineWidth = 0.018;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(f * 0.06 + 0.012, -0.12);
      ctx.quadraticCurveTo(f * k.hw * 0.7 + 0.015, k.hem * 0.5, f * k.hw + 0.02, k.hem + 0.03);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 0.01;
      ctx.stroke();
    }
    // Ruffle along the hem.
    ctx.beginPath();
    ctx.moveTo(-k.hw - 0.05, k.hem - 0.005);
    ctx.lineTo(k.hw + 0.05, k.hem - 0.005);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 0.03;
    ctx.stroke();
    ctx.restore();
    skirtPath(ctx, d.gown.length);
    outline(ctx);
  }

  function torso(ctx, d) {
    // Skin of the shoulders and chest.
    ctx.beginPath();
    ctx.moveTo(-0.04, -0.39);
    ctx.quadraticCurveTo(-0.105, -0.39, -0.128, -0.35);
    ctx.lineTo(-0.115, -0.28);
    ctx.lineTo(-0.075, -0.13);
    ctx.lineTo(0.075, -0.13);
    ctx.lineTo(0.115, -0.28);
    ctx.lineTo(0.128, -0.35);
    ctx.quadraticCurveTo(0.105, -0.39, 0.04, -0.39);
    ctx.closePath();
    ctx.fillStyle = d.skin;
    ctx.fill();
    outline(ctx);
    // Neck.
    ctx.beginPath();
    ctx.rect(-0.032, HEAD_Y + 0.12, 0.064, 0.09);
    ctx.fillStyle = d.skin;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.032, HEAD_Y + 0.12);
    ctx.lineTo(-0.032, HEAD_Y + 0.2);
    ctx.moveTo(0.032, HEAD_Y + 0.12);
    ctx.lineTo(0.032, HEAD_Y + 0.2);
    outline(ctx);
    ctx.beginPath();
    ctx.ellipse(0, HEAD_Y + 0.15, 0.034, 0.02, 0, 0, TAU);
    ctx.fillStyle = 'rgba(80,30,40,0.12)';
    ctx.fill();
  }

  function bodicePath(ctx, sleeves) {
    ctx.beginPath();
    if (sleeves === 'long') {
      ctx.moveTo(-0.128, -0.355);
      ctx.lineTo(-0.05, -0.375);
      ctx.quadraticCurveTo(0, -0.315, 0.05, -0.375);
      ctx.lineTo(0.128, -0.355);
    } else {
      ctx.moveTo(-0.117, -0.305);
      ctx.quadraticCurveTo(-0.06, -0.345, 0, -0.3);
      ctx.quadraticCurveTo(0.06, -0.345, 0.117, -0.305);
    }
    ctx.lineTo(0.112, -0.27);
    ctx.lineTo(0.076, -0.13);
    ctx.quadraticCurveTo(0, -0.11, -0.076, -0.13);
    ctx.lineTo(-0.112, -0.27);
    ctx.closePath();
  }

  function bodice(ctx, d) {
    bodicePath(ctx, d.gown.sleeves);
    ctx.fillStyle = paint(ctx, d.gown.color, -0.38, -0.12);
    ctx.fill();
    ctx.save();
    bodicePath(ctx, d.gown.sleeves);
    ctx.clip();
    fillPattern(ctx, d, -0.15, -0.4, 0.15, -0.1);
    const g = ctx.createLinearGradient(-0.12, 0, 0.12, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.1)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(-0.15, -0.4, 0.3, 0.3);
    // Waist seam.
    ctx.beginPath();
    ctx.moveTo(-0.08, -0.135);
    ctx.quadraticCurveTo(0, -0.115, 0.08, -0.135);
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 0.008;
    ctx.stroke();
    ctx.restore();
    bodicePath(ctx, d.gown.sleeves);
    outline(ctx);
  }

  function arm(ctx, d, s) {
    const sh = SHOULDER(s);
    const el = ELBOW(s);
    const wr = WRIST(s);
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.quadraticCurveTo(el.x + s * 0.01, el.y - 0.04, el.x, el.y);
      ctx.lineTo(wr.x, wr.y);
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    path();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 0.05;
    ctx.stroke();
    path();
    ctx.strokeStyle = d.skin;
    ctx.lineWidth = 0.041;
    ctx.stroke();
    if (d.gown.sleeves === 'long') {
      path();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 0.056;
      ctx.stroke();
      path();
      ctx.strokeStyle = paint(ctx, d.gown.color, -0.36, -0.05);
      ctx.lineWidth = 0.047;
      ctx.stroke();
      // Cuff.
      ctx.beginPath();
      ctx.moveTo(wr.x - 0.026, wr.y - 0.012);
      ctx.lineTo(wr.x + 0.026, wr.y - 0.002);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 0.012;
      ctx.stroke();
    }
  }

  function shoulderBits(ctx, d) {
    const c = paint(ctx, d.gown.color, -0.4, -0.28);
    if (d.gown.sleeves === 'puff') {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(s * 0.128, -0.335, 0.058, 0.048, s * 0.4, 0, TAU);
        ctx.fillStyle = c;
        ctx.fill();
        outline(ctx);
        ctx.strokeStyle = 'rgba(60,20,50,0.15)';
        ctx.lineWidth = 0.004;
        for (const k of [-0.5, 0, 0.5]) {
          ctx.beginPath();
          ctx.moveTo(s * (0.128 + k * 0.03), -0.375);
          ctx.quadraticCurveTo(s * (0.128 + k * 0.045), -0.335, s * (0.128 + k * 0.03), -0.293);
          ctx.stroke();
        }
      }
    } else if (d.gown.sleeves === 'straps') {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 0.085, -0.322);
        ctx.lineTo(s * 0.082, -0.388);
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 0.017;
        ctx.stroke();
        ctx.strokeStyle = c;
        ctx.lineWidth = 0.011;
        ctx.stroke();
      }
    }
  }

  function hand(ctx, d, s, holding) {
    const h = HAND(s);
    const skin = d.skin;
    ctx.lineCap = 'round';
    // Fingers.
    const fingers = holding
      ? [[-0.012, 0.0], [-0.004, 0.006], [0.004, 0.008], [0.012, 0.006]]
      : [[-0.013, 0.03], [-0.004, 0.036], [0.005, 0.035], [0.013, 0.028]];
    const tips = [];
    for (const [fx, len] of fingers) {
      const x0 = h.x + s * fx;
      const y0 = h.y + 0.012;
      const x1 = holding ? x0 - s * 0.012 : x0;
      const y1 = y0 + (holding ? 0.012 : len);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 0.0125;
      ctx.stroke();
      ctx.strokeStyle = skin;
      ctx.lineWidth = 0.0085;
      ctx.stroke();
      tips.push([x1, y1]);
    }
    // Palm.
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, 0.024, 0.026, 0, 0, TAU);
    ctx.fillStyle = skin;
    ctx.fill();
    outline(ctx, 0.0035);
    // Thumb, on the side towards the body.
    ctx.beginPath();
    ctx.moveTo(h.x - s * 0.016, h.y - 0.008);
    ctx.lineTo(h.x - s * 0.028, h.y + 0.012);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 0.0135;
    ctx.stroke();
    ctx.strokeStyle = skin;
    ctx.lineWidth = 0.009;
    ctx.stroke();
    // Pink nails, for a close look.
    if (!holding) {
      ctx.fillStyle = '#ff8fb8';
      for (const [x, y] of tips) {
        ctx.beginPath();
        ctx.ellipse(x, y - 0.001, 0.003, 0.0035, 0, 0, TAU);
        ctx.fill();
      }
    }
    return tips;
  }

  function ring(ctx, d, s) {
    const h = HAND(s);
    const x = h.x + s * 0.005;
    const y = h.y + 0.026;
    ctx.beginPath();
    ctx.rect(x - 0.0065, y - 0.0025, 0.013, 0.005);
    ctx.fillStyle = metalOf(d);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,40,0.4)';
    ctx.lineWidth = 0.0012;
    ctx.stroke();
    gem(ctx, x, y - 0.004, 0.0055, d.jewels.gem);
  }

  // ---------- jewelry ----------

  function tiara(ctx, d) {
    const metal = metalOf(d);
    const gemColor = d.jewels.gem;
    const style = d.jewels.tiara;
    if (style === 'tiara') {
      const cy = HEAD_Y - 0.03;
      const rx = 0.14;
      const ry = 0.13;
      const a0 = Math.PI * 1.18;
      const a1 = Math.PI * 1.82;
      const at = (a, out) => ({ x: Math.cos(a) * (rx + out), y: cy + Math.sin(a) * (ry + out) });
      // Points.
      ctx.beginPath();
      const n = 7;
      for (let i = 0; i <= n * 2; i++) {
        const a = a0 + ((a1 - a0) * i) / (n * 2);
        const mid = 1 - Math.abs(i - n) / n;
        const out = i % 2 ? 0.035 + mid * 0.04 : 0.006;
        const p = at(a, out);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      for (let i = 20; i >= 0; i--) {
        const p = at(a0 + ((a1 - a0) * i) / 20, -0.008);
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.fillStyle = metal;
      ctx.fill();
      outline(ctx, 0.003);
      const top = at((a0 + a1) / 2, 0.035);
      gem(ctx, top.x, top.y + 0.012, 0.014, gemColor);
      for (const k of [-2, 2]) {
        const p = at((a0 + a1) / 2 + k * 0.13, 0.012);
        gem(ctx, p.x, p.y, 0.008, gemColor);
      }
    } else if (style === 'crown') {
      const y = HEAD_Y - 0.15;
      ctx.beginPath();
      ctx.moveTo(-0.09, y + 0.02);
      ctx.lineTo(-0.1, y - 0.07);
      ctx.lineTo(-0.05, y - 0.03);
      ctx.lineTo(0, y - 0.1);
      ctx.lineTo(0.05, y - 0.03);
      ctx.lineTo(0.1, y - 0.07);
      ctx.lineTo(0.09, y + 0.02);
      ctx.quadraticCurveTo(0, y + 0.04, -0.09, y + 0.02);
      ctx.closePath();
      ctx.fillStyle = metal;
      ctx.fill();
      outline(ctx, 0.004);
      ctx.beginPath();
      ctx.moveTo(-0.09, y + 0.0);
      ctx.quadraticCurveTo(0, y + 0.02, 0.09, y + 0.0);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 0.006;
      ctx.stroke();
      for (const [x, yy] of [[-0.1, y - 0.07], [0, y - 0.1], [0.1, y - 0.07]]) {
        ctx.beginPath();
        ctx.arc(x, yy, 0.012, 0, TAU);
        ctx.fillStyle = metal;
        ctx.fill();
        outline(ctx, 0.003);
      }
      gem(ctx, 0, y - 0.01, 0.015, gemColor);
      gem(ctx, -0.055, y + 0.005, 0.01, gemColor);
      gem(ctx, 0.055, y + 0.005, 0.01, gemColor);
    } else if (style === 'flowers') {
      const cy = HEAD_Y - 0.02;
      for (let i = 0; i < 9; i++) {
        const a = Math.PI * (1.12 + (0.76 * i) / 8);
        const x = Math.cos(a) * 0.16;
        const y = cy + Math.sin(a) * 0.15;
        ctx.beginPath();
        ctx.ellipse(x + 0.012, y + 0.004, 0.012, 0.006, a, 0, TAU);
        ctx.fillStyle = '#5cc96b';
        ctx.fill();
        littleFlower(ctx, x, y, 0.026, i % 2 ? '#ffffff' : paint(ctx, gemColor, y - 0.02, y + 0.02), '#ffd23f');
      }
    }
  }

  function earrings(ctx, d) {
    const style = d.jewels.earrings;
    if (style === 'none') return;
    const metal = metalOf(d);
    for (const s of [-1, 1]) {
      const x = s * 0.148;
      const y = HEAD_Y + 0.035;
      if (style === 'studs') {
        gem(ctx, x, y, 0.01, d.jewels.gem);
      } else if (style === 'hoops') {
        ctx.beginPath();
        ctx.arc(x, y + 0.022, 0.022, 0, TAU);
        ctx.strokeStyle = 'rgba(60,30,40,0.4)';
        ctx.lineWidth = 0.008;
        ctx.stroke();
        ctx.strokeStyle = metal;
        ctx.lineWidth = 0.005;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 0.025);
        ctx.strokeStyle = metal;
        ctx.lineWidth = 0.003;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y + 0.022);
        ctx.quadraticCurveTo(x + 0.014, y + 0.045, x, y + 0.055);
        ctx.quadraticCurveTo(x - 0.014, y + 0.045, x, y + 0.022);
        ctx.fillStyle = paint(ctx, d.jewels.gem, y + 0.02, y + 0.055);
        ctx.fill();
        outline(ctx, 0.002);
        ctx.beginPath();
        ctx.arc(x - 0.003, y + 0.04, 0.003, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, 0.005, 0, TAU);
        ctx.fillStyle = metal;
        ctx.fill();
      }
    }
  }

  function necklace(ctx, d) {
    const style = d.jewels.necklace;
    if (style === 'pearls') {
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI * (0.15 + (0.7 * i) / 12);
        const x = Math.cos(a) * 0.06;
        const y = -0.4 + Math.sin(a) * 0.06;
        ctx.beginPath();
        ctx.arc(x, y, 0.0075, 0, TAU);
        ctx.fillStyle = '#fbf7f0';
        ctx.fill();
        ctx.strokeStyle = 'rgba(60,30,40,0.3)';
        ctx.lineWidth = 0.0015;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x - 0.002, y - 0.002, 0.0025, 0, TAU);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
    } else if (style === 'pendant') {
      ctx.beginPath();
      ctx.arc(0, -0.41, 0.07, Math.PI * 0.18, Math.PI * 0.82);
      ctx.strokeStyle = metalOf(d);
      ctx.lineWidth = 0.003;
      ctx.stroke();
      gem(ctx, 0, -0.335, 0.014, d.jewels.gem);
    }
  }

  // ---------- name and sash ----------

  const SASHES = [
    { id: 'none', label: 'No sash' },
    { id: 'sash', label: 'Sash' },
  ];

  /** Dark or light writing, whichever shows up better on this color. */
  function inkFor(color) {
    if (color === 'rainbow') return '#ffffff';
    const [r, g, b] = hexToRgb(color);
    return 0.299 * r + 0.587 * g + 0.114 * b > 165 ? '#3f2d55' : '#ffffff';
  }

  /** Write text centred at (x, y), as big as fits: no taller than h, no wider than w. */
  function fitText(ctx, text, x, y, w, h, color, weight) {
    const font = (px) => `${weight || 700} ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    // Measure at a big size, then scale down (canvas text is in doll units here).
    ctx.font = font(100);
    const k = Math.min(h / 100, w / Math.max(1, ctx.measureText(text).width));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.font = font(100);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (color === '#ffffff') {
      ctx.lineWidth = 10;
      ctx.strokeStyle = 'rgba(60,30,60,0.35)';
      ctx.strokeText(text, 0, 4);
    }
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 4);
    ctx.restore();
  }

  const SASH_FROM = { x: -0.135, y: -0.36 };
  const SASH_TO = { x: 0.095, y: -0.115 };
  const SASH_W = 0.052;

  function sash(ctx, d) {
    const sa = d.sash || {};
    if (sa.style !== 'sash') return;
    const color = sa.color || '#ffffff';
    const dx = SASH_TO.x - SASH_FROM.x;
    const dy = SASH_TO.y - SASH_FROM.y;
    const len = Math.hypot(dx, dy);
    ctx.save();
    ctx.translate(SASH_FROM.x, SASH_FROM.y);
    ctx.rotate(Math.atan2(dy, dx));
    // The band, a little rounded where it goes over her shoulder.
    ctx.beginPath();
    ctx.moveTo(0.012, -SASH_W / 2);
    ctx.lineTo(len, -SASH_W / 2);
    ctx.lineTo(len, SASH_W / 2);
    ctx.lineTo(0, SASH_W / 2);
    ctx.quadraticCurveTo(-0.006, 0, 0.012, -SASH_W / 2);
    ctx.closePath();
    ctx.fillStyle = paint(ctx, color, -SASH_W / 2, SASH_W / 2);
    ctx.fill();
    const g = ctx.createLinearGradient(0, -SASH_W / 2, 0, SASH_W / 2);
    g.addColorStop(0, 'rgba(255,255,255,0.3)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.1)');
    ctx.fillStyle = g;
    ctx.fill();
    outline(ctx, 0.003);
    // Gold edges.
    for (const e of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0.01, e * SASH_W * 0.36);
      ctx.lineTo(len, e * SASH_W * 0.36);
      ctx.strokeStyle = 'rgba(232,185,49,0.9)';
      ctx.lineWidth = 0.003;
      ctx.stroke();
    }
    const words = (sa.text || '').trim();
    if (words) fitText(ctx, words, len / 2 + 0.005, 0, len * 0.86, SASH_W * 0.56, inkFor(color));
    ctx.restore();

    // A bow at her hip, with two tails.
    const bx = SASH_TO.x;
    const by = SASH_TO.y;
    for (const [tx, ty] of [[0.035, 0.1], [0.075, 0.075]]) {
      ctx.beginPath();
      ctx.moveTo(bx - 0.008, by);
      ctx.lineTo(bx + tx - 0.012, by + ty);
      ctx.lineTo(bx + tx, by + ty - 0.01);
      ctx.lineTo(bx + tx + 0.012, by + ty + 0.004);
      ctx.lineTo(bx + 0.012, by);
      ctx.closePath();
      ctx.fillStyle = paint(ctx, color, by, by + ty);
      ctx.fill();
      outline(ctx, 0.003);
    }
    bowShape(ctx, bx, by, 0.028, color === 'rainbow' ? '#ff70a6' : color);
  }

  // The platform she stands on, with her name on the front.
  const PLAT = { y: 0.915, rx: 0.43, ry: 0.055, h: 0.13 };

  function platformTop(ctx, rx, y, ry) {
    ctx.beginPath();
    ctx.ellipse(0, y, rx, ry, 0, 0, TAU);
    const g = ctx.createLinearGradient(0, y - ry, 0, y + ry);
    g.addColorStop(0, '#fffaff');
    g.addColorStop(1, '#f1e2ff');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#e8b931';
    ctx.lineWidth = Math.max(0.006, ry * 0.12);
    ctx.stroke();
  }

  function platform(ctx, d) {
    const { y, rx, ry, h } = PLAT;
    // Front.
    ctx.beginPath();
    ctx.moveTo(-rx, y);
    ctx.lineTo(-rx, y + h);
    ctx.ellipse(0, y + h, rx, ry, 0, Math.PI, 0, true);
    ctx.lineTo(rx, y);
    ctx.closePath();
    const g = ctx.createLinearGradient(-rx, 0, rx, 0);
    g.addColorStop(0, '#d9b8ff');
    g.addColorStop(0.35, '#f1e2ff');
    g.addColorStop(1, '#c9a7ff');
    ctx.fillStyle = g;
    ctx.fill();
    outline(ctx, 0.004);
    // A gold band along the bottom.
    ctx.beginPath();
    ctx.ellipse(0, y + h - 0.012, rx, ry, 0, 0.04, Math.PI - 0.04);
    ctx.strokeStyle = '#e8b931';
    ctx.lineWidth = 0.01;
    ctx.stroke();
    platformTop(ctx, rx, y, ry);
    // Her name, or a few sparkles if she has none yet.
    const name = (d.name || '').trim();
    const ny = y + ry + (h - 0.012) / 2;
    if (name) fitText(ctx, name, 0, ny, rx * 1.7, h * 0.58, '#5a3a85');
    else for (const x of [-0.07, 0, 0.07]) twinkle(ctx, x, ny, x ? 0.014 : 0.02, '#e8b931');
  }

  // ---------- extras ----------

  function quiver(ctx, d) {
    ctx.save();
    ctx.translate(0.11, -0.4);
    ctx.rotate(0.4);
    // Arrows poking out.
    for (const k of [-0.012, 0, 0.012]) {
      ctx.beginPath();
      ctx.moveTo(k, -0.08);
      ctx.lineTo(k, -0.14);
      ctx.strokeStyle = '#8d5524';
      ctx.lineWidth = 0.004;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(k, -0.165);
      ctx.lineTo(k - 0.008, -0.135);
      ctx.lineTo(k, -0.142);
      ctx.lineTo(k + 0.008, -0.135);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      outline(ctx, 0.002);
    }
    ctx.beginPath();
    ctx.rect(-0.024, -0.09, 0.048, 0.2);
    ctx.fillStyle = paint(ctx, d.extras.color, -0.09, 0.11);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = metalOf(d);
    ctx.fillRect(-0.024, -0.09, 0.048, 0.012);
    ctx.restore();
  }

  function bowWeapon(ctx, d) {
    const h = HAND(-1);
    const top = { x: h.x + 0.005, y: h.y - 0.21 };
    const bot = { x: h.x + 0.005, y: h.y + 0.21 };
    // String.
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(bot.x, bot.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 0.0025;
    ctx.stroke();
    // Bow.
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.quadraticCurveTo(h.x - 0.14, h.y, bot.x, bot.y);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 0.016;
    ctx.stroke();
    ctx.strokeStyle = paint(ctx, d.extras.color, top.y, bot.y);
    ctx.lineWidth = 0.011;
    ctx.stroke();
    for (const p of [top, bot]) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 0.007, 0, TAU);
      ctx.fillStyle = metalOf(d);
      ctx.fill();
    }
  }

  function scepter(ctx, d) {
    const h = HAND(1);
    const metal = metalOf(d);
    ctx.beginPath();
    ctx.moveTo(h.x, h.y - 0.3);
    ctx.lineTo(h.x, h.y + 0.22);
    ctx.lineCap = 'round';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 0.017;
    ctx.stroke();
    ctx.strokeStyle = metal;
    ctx.lineWidth = 0.012;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(h.x - 0.002, h.y - 0.29);
    ctx.lineTo(h.x - 0.002, h.y + 0.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 0.003;
    ctx.stroke();
    // Top: a star around a gem.
    starPath(ctx, h.x, h.y - 0.33, 0.05, 0.022);
    ctx.fillStyle = metal;
    ctx.fill();
    outline(ctx, 0.004);
    gem(ctx, h.x, h.y - 0.33, 0.016, d.jewels.gem);
    ctx.beginPath();
    ctx.arc(h.x, h.y + 0.225, 0.01, 0, TAU);
    ctx.fillStyle = metal;
    ctx.fill();
  }

  function belt(ctx, d) {
    ctx.beginPath();
    ctx.moveTo(-0.08, -0.15);
    ctx.quadraticCurveTo(0, -0.13, 0.08, -0.15);
    ctx.lineTo(0.08, -0.12);
    ctx.quadraticCurveTo(0, -0.1, -0.08, -0.12);
    ctx.closePath();
    ctx.fillStyle = paint(ctx, d.extras.color, -0.15, -0.1);
    ctx.fill();
    outline(ctx, 0.003);
    ctx.beginPath();
    ctx.rect(-0.018, -0.15, 0.036, 0.035);
    ctx.fillStyle = metalOf(d);
    ctx.fill();
    outline(ctx, 0.003);
    gem(ctx, 0, -0.1325, 0.009, d.jewels.gem);
  }

  function handbag(ctx, d) {
    const c = d.extras.color;
    // Strap across the body, from one shoulder to the other hip.
    ctx.beginPath();
    ctx.moveTo(0.1, -0.375);
    ctx.lineTo(-0.11, -0.05);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 0.013;
    ctx.stroke();
    ctx.strokeStyle = paint(ctx, c, -0.38, -0.05);
    ctx.lineWidth = 0.008;
    ctx.stroke();
    // Bag.
    const x = -0.125;
    const y = -0.01;
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(x - 0.045, y - 0.03);
      ctx.lineTo(x + 0.045, y - 0.03);
      ctx.quadraticCurveTo(x + 0.055, y + 0.04, x + 0.04, y + 0.045);
      ctx.lineTo(x - 0.04, y + 0.045);
      ctx.quadraticCurveTo(x - 0.055, y + 0.04, x - 0.045, y - 0.03);
      ctx.closePath();
    };
    path();
    ctx.fillStyle = paint(ctx, c, y - 0.03, y + 0.045);
    ctx.fill();
    outline(ctx);
    // Flap and clasp.
    ctx.beginPath();
    ctx.moveTo(x - 0.045, y - 0.03);
    ctx.lineTo(x + 0.045, y - 0.03);
    ctx.quadraticCurveTo(x, y + 0.03, x - 0.045, y - 0.03);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fill();
    outline(ctx, 0.003);
    gem(ctx, x, y + 0.008, 0.009, d.jewels.gem);
  }

  // ---------- the whole doll ----------

  /**
   * Draw the doll. opts: { time } (time makes her blink now and then).
   */
  function drawDoll(ctx, d, opts) {
    opts = opts || {};
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const ex = d.extras || {};
    const mermaid = d.shoes.style === 'mermaid';

    if (opts.platform === 'full') platform(ctx, d);
    else if (opts.platform === 'top') platformTop(ctx, opts.platformRx, PLAT.y, PLAT.ry);

    // Soft shadow on the floor.
    ctx.beginPath();
    ctx.ellipse(0, 0.92, 0.3, 0.035, 0, 0, TAU);
    ctx.fillStyle = 'rgba(80,40,90,0.12)';
    ctx.fill();

    backHair(ctx, d);
    if (ex.bow) quiver(ctx, d);
    if (mermaid) mermaidTail(ctx, d);
    else legs(ctx, d);
    skirt(ctx, d);
    if (!mermaid) {
      shoe(ctx, d, -1);
      shoe(ctx, d, 1);
    }
    torso(ctx, d);
    bodice(ctx, d);
    if (ex.belt) belt(ctx, d);
    sash(ctx, d);
    necklace(ctx, d);
    if (ex.handbag) handbag(ctx, d);
    arm(ctx, d, -1);
    arm(ctx, d, 1);
    shoulderBits(ctx, d);
    if (ex.bow) bowWeapon(ctx, d);
    if (ex.scepter) scepter(ctx, d);
    hand(ctx, d, -1, !!ex.bow);
    hand(ctx, d, 1, !!ex.scepter);
    const rings = d.jewels.rings;
    if (rings === 'one' || rings === 'both') ring(ctx, d, 1);
    if (rings === 'both') ring(ctx, d, -1);
    face(ctx, d, opts);
    frontHair(ctx, d);
    earrings(ctx, d);
    if (d.jewels.tiara !== 'none') tiara(ctx, d);
  }

  global.Doll = {
    RAINBOW,
    HAIR_LENGTHS,
    GOWN_LENGTHS,
    SLEEVES,
    PATTERNS,
    TIARAS,
    EARRINGS,
    RINGS,
    NECKLACES,
    METALS,
    EXTRAS,
    SHOE_STYLES,
    BLING,
    FOCUS,
    SASHES,
    PLATFORM: PLAT,
    drawDoll,
    twinkle,
  };
})(window);

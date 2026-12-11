/*
 * Creature drawing.
 *
 * Every creature is drawn in "unit" coordinates: centred on (0, 0), facing +x,
 * with a body roughly 1 unit long. Creatures.draw() handles position, size,
 * direction and tilt, so each kind only has to know how to draw itself.
 *
 * To add a new animal later (turtle, jellyfish, octopus...), add an entry to
 * KINDS with its own `shapes`, `draw` and `extent` functions.
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;

  const PATTERNS = [
    { id: 'plain', label: 'Plain' },
    { id: 'stripes', label: 'Stripes' },
    { id: 'spots', label: 'Spots' },
    { id: 'fade', label: 'Fade' },
    { id: 'scales', label: 'Scales' },
    { id: 'rainbow', label: 'Rainbow' },
  ];

  const RAINBOW = ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];

  // ---------- small helpers ----------

  function hexToRgb(hex) {
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /** Lighten (amt > 0) or darken (amt < 0) a hex colour. amt in -1..1. */
  function shade(hex, amt) {
    const [r, g, b] = hexToRgb(hex);
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  /** Tiny deterministic random generator, so a fish's spots never move. */
  function seededRandom(seed) {
    let a = seed | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- fish ----------

  // len/h: body length/height. tail/tailH: tail length/height. fin: fin height.
  const FISH_SHAPES = {
    classic: { label: 'Classic', len: 1.0, h: 0.48, tail: 0.34, tailH: 0.46, fin: 0.2 },
    round: { label: 'Round', len: 0.78, h: 0.7, tail: 0.28, tailH: 0.42, fin: 0.22 },
    slim: { label: 'Slim', len: 1.15, h: 0.3, tail: 0.3, tailH: 0.36, fin: 0.13 },
    fancy: { label: 'Fancy', len: 0.85, h: 0.5, tail: 0.6, tailH: 0.86, fin: 0.36 },
  };

  function bodyPath(ctx, s) {
    const n = s.len / 2;
    const hh = s.h / 2;
    ctx.beginPath();
    ctx.moveTo(n, 0);
    ctx.bezierCurveTo(n * 0.92, -hh * 1.18, -n * 0.45, -hh * 1.22, -n, -hh * 0.24);
    ctx.lineTo(-n, hh * 0.24);
    ctx.bezierCurveTo(-n * 0.45, hh * 1.22, n * 0.92, hh * 1.18, n, 0);
    ctx.closePath();
  }

  // Drawn with its base at (0, 0), extending towards -x.
  function tailPath(ctx, s, flowing) {
    const L = s.tail;
    const H = s.tailH / 2;
    const b = s.h * 0.14;
    ctx.beginPath();
    ctx.moveTo(0.05, -b);
    if (flowing) {
      ctx.bezierCurveTo(-L * 0.3, -H * 0.5, -L * 0.65, -H * 1.15, -L, -H);
      ctx.bezierCurveTo(-L * 0.72, -H * 0.35, -L * 0.72, H * 0.35, -L, H);
      ctx.bezierCurveTo(-L * 0.65, H * 1.15, -L * 0.3, H * 0.5, 0.05, b);
    } else {
      ctx.quadraticCurveTo(-L * 0.5, -H * 0.45, -L, -H);
      ctx.quadraticCurveTo(-L * 0.68, 0, -L, H);
      ctx.quadraticCurveTo(-L * 0.5, H * 0.45, 0.05, b);
    }
    ctx.closePath();
  }

  function dorsalPath(ctx, s) {
    const n = s.len / 2;
    const hh = s.h / 2;
    ctx.beginPath();
    ctx.moveTo(n * 0.35, -hh * 0.8);
    ctx.quadraticCurveTo(n * 0.0, -hh - s.fin * 1.5, -n * 0.6, -hh - s.fin * 0.55);
    ctx.lineTo(-n * 0.62, -hh * 0.5);
    ctx.closePath();
  }

  function ventralPath(ctx, s) {
    const n = s.len / 2;
    const hh = s.h / 2;
    ctx.beginPath();
    ctx.moveTo(-n * 0.1, hh * 0.8);
    ctx.quadraticCurveTo(-n * 0.35, hh + s.fin * 0.9, -n * 0.65, hh + s.fin * 0.35);
    ctx.lineTo(-n * 0.65, hh * 0.45);
    ctx.closePath();
  }

  function fillPattern(ctx, c, s) {
    const n = s.len / 2;
    const hh = s.h / 2;
    const x0 = -n - 0.05;
    const w = s.len + 0.1;
    const y0 = -hh - 0.05;
    const h = s.h + 0.1;

    if (c.pattern === 'fade') {
      const g = ctx.createLinearGradient(0, -hh, 0, hh);
      g.addColorStop(0, c.color1);
      g.addColorStop(1, c.color2);
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, h);
      return;
    }
    if (c.pattern === 'rainbow') {
      const bh = h / RAINBOW.length;
      RAINBOW.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(x0, y0 + i * bh, w, bh + 0.01);
      });
      return;
    }

    ctx.fillStyle = c.color1;
    ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = c.color2;
    ctx.strokeStyle = c.color2;

    if (c.pattern === 'stripes') {
      const sw = s.len * 0.09;
      [0.3, 0.53, 0.76].forEach((k) => {
        const cx = n - s.len * k;
        ctx.beginPath();
        ctx.moveTo(cx - sw / 2 + 0.03, y0);
        ctx.quadraticCurveTo(cx - sw / 2 - 0.03, 0, cx - sw / 2 + 0.03, y0 + h);
        ctx.lineTo(cx + sw / 2 + 0.03, y0 + h);
        ctx.quadraticCurveTo(cx + sw / 2 - 0.03, 0, cx + sw / 2 + 0.03, y0);
        ctx.closePath();
        ctx.fill();
      });
    } else if (c.pattern === 'spots') {
      const rnd = seededRandom(c.seed || 1);
      const count = 7;
      for (let i = 0; i < count; i++) {
        const x = (-0.85 + (1.3 * (i + rnd())) / count) * n;
        const y = (rnd() * 1.4 - 0.7) * hh;
        const r = 0.035 + rnd() * 0.045;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      }
    } else if (c.pattern === 'scales') {
      ctx.lineWidth = 0.022;
      const r = 0.065;
      let row = 0;
      for (let y = -hh; y <= hh + r; y += r * 1.1, row++) {
        const off = row % 2 ? r : 0;
        for (let x = -n + off; x < (s.scalesTo != null ? s.scalesTo : n * 0.4); x += r * 2) {
          ctx.beginPath();
          ctx.arc(x, y, r, Math.PI * 0.5, Math.PI * 1.5);
          ctx.stroke();
        }
      }
    }
  }

  function drawFish(ctx, c, pose) {
    const s = FISH_SHAPES[c.shape] || FISH_SHAPES.classic;
    const n = s.len / 2;
    const hh = s.h / 2;
    const wag = pose.wag || 0;
    const finColor = c.pattern === 'plain' ? shade(c.color1, -0.22) : c.color2;
    const outline = 'rgba(20,30,50,0.35)';

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.024;
    ctx.strokeStyle = outline;
    ctx.fillStyle = finColor;

    // Tail (swings from its base).
    ctx.save();
    ctx.translate(-n + 0.02, 0);
    ctx.rotate(Math.sin(wag) * 0.3);
    tailPath(ctx, s, c.shape === 'fancy');
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Top and bottom fins (sway a little).
    ctx.save();
    ctx.rotate(Math.sin(wag + 1) * 0.03);
    dorsalPath(ctx, s);
    ctx.fill();
    ctx.stroke();
    ventralPath(ctx, s);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Body with its pattern.
    bodyPath(ctx, s);
    ctx.save();
    ctx.clip();
    fillPattern(ctx, c, s);
    // Soft shading: light back, slightly darker belly edge.
    const g = ctx.createLinearGradient(0, -hh, 0, hh);
    g.addColorStop(0, 'rgba(255,255,255,0.22)');
    g.addColorStop(0.45, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(-n - 0.1, -hh - 0.1, s.len + 0.2, s.h + 0.2);
    ctx.restore();
    bodyPath(ctx, s);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.024;
    ctx.stroke();

    // Gill line.
    ctx.beginPath();
    ctx.moveTo(n * 0.32, -hh * 0.55);
    ctx.quadraticCurveTo(n * 0.2, 0, n * 0.32, hh * 0.55);
    ctx.strokeStyle = 'rgba(20,30,50,0.2)';
    ctx.stroke();

    // Side fin.
    ctx.save();
    ctx.translate(n * 0.12, hh * 0.28);
    ctx.rotate(0.55 + Math.sin(wag * 1.3) * 0.25);
    ctx.beginPath();
    ctx.ellipse(-0.055, 0, 0.085, 0.036, 0, 0, TAU);
    ctx.fillStyle = finColor;
    ctx.globalAlpha = 0.8;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = outline;
    ctx.stroke();
    ctx.restore();

    // Friendly eye.
    const er = Math.max(0.055, Math.min(0.085, s.h * 0.15));
    const ex = n * 0.58;
    const ey = -hh * 0.18;
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.lineWidth = 0.016;
    ctx.strokeStyle = 'rgba(20,30,50,0.45)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex + er * 0.18, ey, er * 0.58, 0, TAU);
    ctx.fillStyle = '#1d2433';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + er * 0.35, ey - er * 0.25, er * 0.2, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();

    // Little smile.
    ctx.beginPath();
    ctx.moveTo(n * 0.93, hh * 0.16);
    ctx.quadraticCurveTo(n * 0.84, hh * 0.34, n * 0.74, hh * 0.22);
    ctx.strokeStyle = 'rgba(20,30,50,0.55)';
    ctx.lineWidth = 0.02;
    ctx.stroke();
  }

  /**
   * Bounding info in unit coordinates, used for fitting previews and tap targets.
   * front/back: how far it reaches right/left of centre (when facing right).
   * top/bottom: how far it reaches above/below centre.
   * body: the main tappable oval (half width, half height, vertical centre).
   */
  function fishExtent(c) {
    const s = FISH_SHAPES[c.shape] || FISH_SHAPES.classic;
    return {
      front: s.len / 2,
      back: s.len / 2 + s.tail,
      top: s.h / 2 + s.fin,
      bottom: s.h / 2 + s.fin,
      body: { hx: s.len / 2, hy: s.h / 2, cy: 0 },
    };
  }

  // ---------- turtle ----------

  const TURTLE_SHAPES = {
    sea: { label: 'Sea', w: 0.46, h: 0.3, flipper: 0.44 },
    round: { label: 'Round', w: 0.38, h: 0.42, flipper: 0.32 },
  };

  function shellPath(ctx, t) {
    ctx.beginPath();
    ctx.moveTo(-t.w, 0.04);
    ctx.bezierCurveTo(-t.w * 0.95, -t.h * 1.3, t.w * 0.95, -t.h * 1.3, t.w, 0.04);
    ctx.quadraticCurveTo(0, 0.12, -t.w, 0.04);
    ctx.closePath();
  }

  // A flipper attached at (0, 0), sweeping back and down.
  function flipperPath(ctx, L) {
    ctx.beginPath();
    ctx.moveTo(0.05, -0.035);
    ctx.quadraticCurveTo(-L * 0.3, -0.07, -L, L * 0.38);
    ctx.quadraticCurveTo(-L * 0.45, 0.09, 0.05, 0.05);
    ctx.closePath();
  }

  function drawTurtle(ctx, c, pose) {
    const t = TURTLE_SHAPES[c.shape] || TURTLE_SHAPES.sea;
    const wag = pose.wag || 0;
    const skin = c.pattern === 'plain' ? shade(c.color1, -0.22) : c.color2;
    const outline = 'rgba(20,30,50,0.35)';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.024;
    ctx.strokeStyle = outline;

    const limb = (x, y, L, angle, farSide) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      flipperPath(ctx, L);
      ctx.fillStyle = skin;
      ctx.fill();
      if (farSide) {
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.fill();
      }
      ctx.stroke();
      ctx.restore();
    };

    // Far-side flippers (a little darker, behind the shell).
    limb(t.w * 0.3, 0.02, t.flipper, -0.3 + Math.sin(wag + Math.PI) * 0.45, true);
    limb(-t.w * 0.75, 0.04, t.flipper * 0.45, 0.2 + Math.sin(wag) * 0.2, true);

    // Tail.
    ctx.beginPath();
    ctx.moveTo(-t.w + 0.02, 0.0);
    ctx.lineTo(-t.w - 0.1, 0.06);
    ctx.lineTo(-t.w + 0.02, 0.08);
    ctx.closePath();
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.stroke();

    // Head and neck.
    const hx = t.w + 0.13;
    const hy = -0.03 + Math.sin(wag * 0.5) * 0.012;
    ctx.beginPath();
    ctx.moveTo(t.w * 0.7, -0.06);
    ctx.quadraticCurveTo(t.w + 0.02, -0.08, hx, hy - 0.07);
    ctx.lineTo(hx, hy + 0.07);
    ctx.quadraticCurveTo(t.w + 0.02, 0.07, t.w * 0.7, 0.06);
    ctx.closePath();
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(hx, hy, 0.14, 0.1, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();

    // Shell with its pattern.
    shellPath(ctx, t);
    ctx.save();
    ctx.clip();
    ctx.save();
    ctx.translate(0, (-t.h + 0.1) / 2);
    fillPattern(ctx, c, { len: t.w * 2, h: t.h + 0.12, scalesTo: t.w });
    ctx.restore();
    // Shell segments and a lighter rim along the bottom.
    ctx.strokeStyle = 'rgba(20,30,50,0.18)';
    ctx.lineWidth = 0.02;
    ctx.beginPath();
    ctx.moveTo(-t.w * 0.35, 0.06);
    ctx.quadraticCurveTo(-t.w * 0.45, -t.h * 0.5, -t.w * 0.2, -t.h * 0.95);
    ctx.moveTo(t.w * 0.35, 0.06);
    ctx.quadraticCurveTo(t.w * 0.45, -t.h * 0.5, t.w * 0.2, -t.h * 0.95);
    ctx.moveTo(-t.w * 0.8, -t.h * 0.45);
    ctx.quadraticCurveTo(0, -t.h * 0.6, t.w * 0.8, -t.h * 0.45);
    ctx.stroke();
    const g = ctx.createLinearGradient(0, -t.h, 0, 0.1);
    g.addColorStop(0, 'rgba(255,255,255,0.25)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.1)');
    ctx.fillStyle = g;
    ctx.fillRect(-t.w - 0.1, -t.h - 0.1, t.w * 2 + 0.2, t.h + 0.3);
    ctx.beginPath();
    ctx.moveTo(-t.w, 0.04);
    ctx.quadraticCurveTo(0, 0.12, t.w, 0.04);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 0.05;
    ctx.stroke();
    ctx.restore();
    shellPath(ctx, t);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.024;
    ctx.stroke();

    // Near-side flippers.
    limb(t.w * 0.45, 0.05, t.flipper, -0.3 + Math.sin(wag) * 0.45, false);
    limb(-t.w * 0.6, 0.06, t.flipper * 0.45, 0.2 + Math.sin(wag + Math.PI) * 0.2, false);

    // Face.
    const er = 0.035;
    ctx.beginPath();
    ctx.arc(hx + 0.04, hy - 0.025, er, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx + 0.05, hy - 0.025, er * 0.65, 0, TAU);
    ctx.fillStyle = '#1d2433';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx + 0.06, hy - 0.035, er * 0.22, 0, TAU);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx + 0.12, hy + 0.03);
    ctx.quadraticCurveTo(hx + 0.07, hy + 0.07, hx + 0.02, hy + 0.04);
    ctx.strokeStyle = 'rgba(20,30,50,0.55)';
    ctx.lineWidth = 0.018;
    ctx.stroke();
  }

  function turtleExtent(c) {
    const t = TURTLE_SHAPES[c.shape] || TURTLE_SHAPES.sea;
    return {
      front: t.w + 0.28,
      back: t.w + 0.12,
      top: t.h + 0.02,
      bottom: 0.1 + t.flipper * 0.4,
      body: { hx: t.w + 0.1, hy: t.h / 2 + 0.06, cy: -t.h / 2 + 0.04 },
    };
  }

  // ---------- jellyfish ----------

  const JELLY_SHAPES = {
    bell: { label: 'Bell', w: 0.34, h: 0.42, tent: 0.75 },
    moon: { label: 'Moon', w: 0.46, h: 0.26, tent: 0.5 },
  };
  const JELLY_RIM = -0.1; // y of the bottom edge of the bell

  function bellPath(ctx, w, h) {
    const y0 = JELLY_RIM;
    ctx.beginPath();
    ctx.moveTo(-w, y0);
    ctx.bezierCurveTo(-w, y0 - h * 1.33, w, y0 - h * 1.33, w, y0);
    const scallops = 5;
    for (let i = 0; i < scallops; i++) {
      const xa = w - (2 * w * i) / scallops;
      const xb = w - (2 * w * (i + 1)) / scallops;
      ctx.quadraticCurveTo((xa + xb) / 2, y0 + 0.05, xb, y0);
    }
    ctx.closePath();
  }

  function drawJelly(ctx, c, pose) {
    const j = JELLY_SHAPES[c.shape] || JELLY_SHAPES.bell;
    const wag = pose.wag || 0;
    const p = Math.sin(wag); // the pulse
    const w = j.w * (1 - 0.08 * p);
    const h = j.h * (1 + 0.08 * p);
    const y0 = JELLY_RIM;
    const limbColor = c.pattern === 'plain' ? shade(c.color1, -0.15) : c.color2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Frilly middle arms.
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = limbColor;
    ctx.lineWidth = 0.07;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * w * 0.15, y0);
      for (let k = 1; k <= 6; k++) {
        const yy = y0 + (j.tent * 0.6 * k) / 6;
        const xx = side * w * 0.15 + Math.sin(wag * 0.8 - k * 1.1 + side) * 0.035;
        ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }

    // Long thin tentacles, with a faint outline so light colors still show.
    const n = 6;
    for (let i = 0; i < n; i++) {
      const x0 = -w * 0.8 + (1.6 * w * i) / (n - 1);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      const len = j.tent * (0.8 + 0.2 * ((i * 7) % 3) / 2);
      for (let k = 1; k <= 8; k++) {
        const yy = y0 + (len * k) / 8;
        const xx = x0 + Math.sin(wag * 0.9 - k * 0.8 + i * 1.3) * 0.045 * (k / 8 + 0.3);
        ctx.lineTo(xx, yy);
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(20,30,50,0.28)';
      ctx.lineWidth = 0.036;
      ctx.stroke();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = limbColor;
      ctx.lineWidth = 0.02;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Bell with its pattern, a little see-through.
    bellPath(ctx, w, h);
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.9;
    ctx.save();
    ctx.translate(0, y0 - h / 2);
    fillPattern(ctx, c, { len: w * 2, h: h + 0.06, scalesTo: w });
    ctx.restore();
    ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(-w * 0.35, y0 - h * 0.75, 0.01, 0, y0 - h * 0.4, w * 1.2);
    g.addColorStop(0, 'rgba(255,255,255,0.45)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.05)');
    g.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = g;
    ctx.fillRect(-w - 0.1, y0 - h - 0.1, w * 2 + 0.2, h + 0.2);
    ctx.restore();
    bellPath(ctx, w, h);
    ctx.strokeStyle = 'rgba(20,30,50,0.3)';
    ctx.lineWidth = 0.022;
    ctx.stroke();

    // Face.
    const ey = y0 - h * 0.38;
    for (const side of [-1, 1]) {
      const ex = side * w * 0.3;
      ctx.beginPath();
      ctx.arc(ex, ey, 0.045, 0, TAU);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex, ey + 0.005, 0.028, 0, TAU);
      ctx.fillStyle = '#1d2433';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 0.01, ey - 0.008, 0.01, 0, TAU);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-0.05, ey + 0.08);
    ctx.quadraticCurveTo(0, ey + 0.12, 0.05, ey + 0.08);
    ctx.strokeStyle = 'rgba(20,30,50,0.55)';
    ctx.lineWidth = 0.018;
    ctx.stroke();
  }

  function jellyExtent(c) {
    const j = JELLY_SHAPES[c.shape] || JELLY_SHAPES.bell;
    return {
      front: j.w + 0.04,
      back: j.w + 0.04,
      top: -JELLY_RIM + j.h * 1.08,
      bottom: JELLY_RIM + j.tent,
      body: { hx: j.w, hy: j.h / 2 + 0.05, cy: JELLY_RIM - j.h / 2 },
    };
  }

  // ---------- registry ----------

  // speed and wagRate are relative to a fish. flips: turns to face its direction.
  // drifts: bobs up and down with pulses instead of swimming level.
  const KINDS = {
    fish: { label: 'Fish', shapes: FISH_SHAPES, draw: drawFish, extent: fishExtent, speed: 1, wagRate: 1, flips: true },
    turtle: { label: 'Turtle', shapes: TURTLE_SHAPES, draw: drawTurtle, extent: turtleExtent, speed: 0.55, wagRate: 0.45, flips: true },
    jellyfish: { label: 'Jellyfish', shapes: JELLY_SHAPES, draw: drawJelly, extent: jellyExtent, speed: 0.35, wagRate: 0.4, flips: false, drifts: true },
  };

  function kindOf(c) {
    return KINDS[c.kind] || KINDS.fish;
  }

  /**
   * Draw a creature.
   * size: pixels per unit. pose: { facing (-1..1), wag (radians), tilt (radians) }.
   */
  function draw(ctx, c, x, y, size, pose) {
    pose = pose || {};
    const facing = pose.facing == null ? 1 : pose.facing;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pose.tilt || 0);
    // Never squash completely flat while turning around.
    const fx = kindOf(c).flips === false ? 1 : Math.sign(facing || 1) * Math.max(0.12, Math.abs(facing));
    ctx.scale(size * fx, size);
    kindOf(c).draw(ctx, c, pose);
    ctx.restore();
  }

  function extent(c) {
    return kindOf(c).extent(c);
  }

  function kindInfo(c) {
    return kindOf(c);
  }

  global.Creatures = {
    PATTERNS,
    KINDS,
    draw,
    extent,
    kindInfo,
    shade,
    seededRandom,
  };
})(window);

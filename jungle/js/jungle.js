/*
 * Jungle drawing: trees and animals.
 *
 * Trees are drawn in "tree units": the tree is 1 unit tall with its base at
 * (0, 0) and y growing downwards, so the top of a tree is near y = -1.
 *
 * Animals are drawn in "animal units": feet on the ground at (0, 0), facing
 * right, about 1 unit tall. The app scales and flips them.
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;

  // ---------- helpers ----------

  function hexToRgb(hex) {
    const m = /^rgb\((\d+),(\d+),(\d+)\)$/.exec(String(hex).replace(/\s/g, ''));
    if (m) return [+m[1], +m[2], +m[3]];
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /** Lighter (amt > 0) or darker (amt < 0) version of a color. */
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

  function ell(ctx, x, y, rx, ry, rot, fill, line) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (line) {
      ctx.strokeStyle = line;
      ctx.stroke();
    }
  }

  function circ(ctx, x, y, r, fill, line) {
    ell(ctx, x, y, r, r, 0, fill, line);
  }

  function poly(ctx, pts, fill, line) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (line) {
      ctx.strokeStyle = line;
      ctx.stroke();
    }
  }

  function heart(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.5);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // ---------- trees ----------

  const TREE_SHAPES = [
    { id: 'coconut', label: 'Coconut palm' },
    { id: 'banana', label: 'Banana' },
    { id: 'kapok', label: 'Jungle tree' },
    { id: 'bamboo', label: 'Bamboo' },
    { id: 'fern', label: 'Fern' },
    { id: 'termite', label: 'Termite mound' },
  ];

  const TREE_LINE = 'rgba(40,30,20,0.28)';
  const CLAY = '#c98b56';

  // How wide the trunk is at its narrowest (animals can hide behind this).
  const TRUNK_HALF = { coconut: 0.035, banana: 0.06, kapok: 0.05, bamboo: 0.09, fern: 0.6, termite: 0.4 };

  // Places a bird can sit, in tree units.
  const PERCHES = {
    coconut: [[0.06, -0.93], [0.3, -0.84], [-0.2, -0.86]],
    banana: [[0.02, -0.98], [0.32, -0.74]],
    kapok: [[0, -1.02], [0.33, -0.76], [-0.31, -0.78]],
    bamboo: [[0.02, -1.0], [-0.12, -0.82]],
    fern: [[0.02, -0.97], [-0.45, -0.62]],
    termite: [[-0.05, -1.0], [0.2, -0.79]],
  };

  const KAPOK_BLOBS = [
    [0, -0.86, 0.2], [-0.24, -0.79, 0.17], [0.24, -0.79, 0.17], [-0.39, -0.71, 0.12],
    [0.39, -0.71, 0.12], [-0.12, -0.96, 0.14], [0.13, -0.95, 0.14],
  ];
  const MOUND_SPIRES = [[-0.05, -1.0, 0.13], [0.2, -0.79, 0.1], [-0.27, -0.72, 0.1]];

  /** Half-width of what the tree hides, at a height (0 = ground, 1 = top). */
  function coverHalf(shape, up) {
    const fromCircles = (list) => {
      let best = 0;
      for (const [cx, cy, r] of list) {
        const dy = -cy - up;
        if (Math.abs(dy) < r) best = Math.max(best, Math.abs(cx) + Math.sqrt(r * r - dy * dy));
      }
      return best;
    };
    switch (shape) {
      case 'coconut':
        if (up < 0.8) return 0.04 - up * 0.012;
        return up < 0.98 ? 0.4 * Math.sin(((up - 0.8) / 0.18) * Math.PI) + 0.03 : 0;
      case 'banana':
        if (up < 0.5) return 0.065;
        return up < 1 ? Math.max(0.05, 0.42 * Math.sin(((up - 0.45) / 0.55) * Math.PI)) : 0;
      case 'kapok': {
        let trunk = 0;
        if (up < 0.15) trunk = 0.2 - up * 0.9;
        else if (up < 0.66) trunk = 0.055;
        return Math.max(trunk, fromCircles(KAPOK_BLOBS));
      }
      case 'bamboo':
        return up < 0.97 ? 0.1 + (up > 0.5 ? (up - 0.5) * 0.25 : 0) : 0;
      case 'fern': {
        if (up < 0.35) return 0.72;
        const dy = (up - 0.35) / 0.65;
        return dy < 1 ? 0.72 * Math.sqrt(1 - dy * dy) : 0;
      }
      case 'termite': {
        let best = up < 0.58 ? 0.48 * Math.sqrt(Math.max(0, 1 - Math.pow(up / 0.58, 2))) : 0;
        for (const [x, top, w] of MOUND_SPIRES) {
          const k = up / -top;
          if (k < 1) best = Math.max(best, Math.abs(x) + w * Math.sqrt(1 - k));
        }
        return best;
      }
      default:
        return 0.05;
    }
  }

  function leafDots(ctx, rnd, n, x, y, rx, ry, color, r) {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU;
      const d = Math.sqrt(rnd());
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, r, r * 0.65, rnd() * TAU, 0, TAU);
      ctx.fill();
    }
  }

  function blobs(ctx, list, fill, grow, dy) {
    ctx.beginPath();
    for (const [x, y, r] of list) {
      ctx.moveTo(x + r + grow, y + (dy || 0));
      ctx.arc(x, y + (dy || 0), r + grow, 0, TAU);
    }
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function flower(ctx, x, y, r, petal, middle) {
    ctx.fillStyle = petal;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = middle;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.35, 0, TAU);
    ctx.fill();
  }

  /** A point on a quadratic curve. */
  function qpt(a, c, b, t) {
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  }

  /**
   * A feathery leaf (palm frond or fern): from a to b, bending through c.
   * w: half-width; feather: how deep the cuts between the leaflets are.
   */
  function frond(ctx, a, c, b, w, color, feather, n) {
    n = n || 14;
    const left = [];
    const right = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = qpt(a, c, b, t);
      const q = qpt(a, c, b, Math.min(1, t + 0.01));
      const p0 = qpt(a, c, b, Math.max(0, t - 0.01));
      let dx = q[0] - p0[0];
      let dy = q[1] - p0[1];
      const d = Math.hypot(dx, dy) || 1;
      dx /= d;
      dy /= d;
      const ww = w * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.7) * (i % 2 ? 1 - feather : 1);
      // Leaflets sweep toward the tip.
      left.push([p[0] - dy * ww + dx * ww * 0.5 * (i % 2 ? 0 : 1), p[1] + dx * ww + dy * ww * 0.5 * (i % 2 ? 0 : 1)]);
      right.push([p[0] + dy * ww + dx * ww * 0.5 * (i % 2 ? 0 : 1), p[1] - dx * ww + dy * ww * 0.5 * (i % 2 ? 0 : 1)]);
    }
    ctx.beginPath();
    ctx.moveTo(left[0][0], left[0][1]);
    for (const p of left) ctx.lineTo(p[0], p[1]);
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,50,20,0.25)';
    ctx.lineWidth = 0.006;
    ctx.stroke();
    // The middle rib.
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
    ctx.strokeStyle = shade(color, -0.35);
    ctx.lineWidth = 0.008;
    ctx.stroke();
  }

  /** A broad, smooth leaf (banana), from a to b bending through c, with a few tears. */
  function paddle(ctx, a, c, b, w, color, rnd) {
    const n = 16;
    const left = [];
    const right = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = qpt(a, c, b, t);
      const q = qpt(a, c, b, Math.min(1, t + 0.01));
      const p0 = qpt(a, c, b, Math.max(0, t - 0.01));
      let dx = q[0] - p0[0];
      let dy = q[1] - p0[1];
      const d = Math.hypot(dx, dy) || 1;
      dx /= d;
      dy /= d;
      const ww = w * Math.pow(Math.sin(Math.PI * (0.08 + t * 0.92)), 0.45) * (t < 0.12 ? t / 0.12 : 1);
      left.push([p[0] - dy * ww, p[1] + dx * ww, dx, dy]);
      right.push([p[0] + dy * ww, p[1] - dx * ww, dx, dy]);
    }
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    for (const p of left) ctx.lineTo(p[0], p[1]);
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,50,20,0.3)';
    ctx.lineWidth = 0.007;
    ctx.stroke();
    // Light on one half.
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    for (const p of left) ctx.lineTo(p[0], p[1]);
    ctx.quadraticCurveTo(c[0], c[1], a[0], a[1]);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    // Side veins and a couple of tears.
    ctx.strokeStyle = shade(color, -0.25);
    ctx.lineWidth = 0.004;
    for (let i = 3; i < n; i += 2) {
      for (const side of [left, right]) {
        const p = qpt(a, c, b, i / n);
        const e = side[i];
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(e[0] + e[2] * 0.03, e[1] + e[3] * 0.03);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = shade(color, -0.4);
    ctx.lineWidth = 0.009;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
    ctx.stroke();
  }

  function coconutPalm(ctx, tree, rnd) {
    const c = tree.color;
    const lean = (rnd() - 0.5) * 0.22;
    const top = [lean, -0.86];
    const mid = [lean * 0.15 - 0.03, -0.45];
    // Fronds at the back.
    const fronds = [
      [-2.7, 0.42, 0.2], [-0.45, 0.42, 0.2], [-2.2, 0.36, 0.05], [-0.95, 0.36, 0.05],
      [-1.57, 0.26, -0.05], [-3.0, 0.4, 0.3], [-0.15, 0.4, 0.3],
    ];
    const frondAt = (ang, len, droop, color) => {
      const tip = [top[0] + Math.cos(ang) * len, top[1] + Math.sin(ang) * len * 0.7 + droop + 0.08];
      const ctl = [top[0] + Math.cos(ang) * len * 0.55, top[1] + Math.sin(ang) * len * 0.55 - 0.1];
      frond(ctx, top, ctl, tip, 0.07, color, 0.55, 16);
    };
    for (const [ang, len, droop] of fronds.slice(0, 4)) frondAt(ang, len * 0.9, droop, shade(c, -0.25));
    // Trunk with rings.
    const N = 14;
    const L = [];
    const R = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = qpt([0, 0], mid, top, t);
      const hw = 0.045 - t * 0.02;
      L.push([p[0] - hw, p[1]]);
      R.push([p[0] + hw, p[1]]);
    }
    ctx.beginPath();
    ctx.moveTo(L[0][0] - 0.02, 0);
    for (const p of L) ctx.lineTo(p[0], p[1]);
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.lineTo(R[0][0] + 0.02, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(-0.05, 0, 0.05, 0);
    g.addColorStop(0, '#c9a06b');
    g.addColorStop(1, '#8f6a43');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = TREE_LINE;
    ctx.lineWidth = 0.008;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(80,50,25,0.45)';
    ctx.lineWidth = 0.007;
    for (let i = 1; i < N; i++) {
      ctx.beginPath();
      ctx.moveTo(L[i][0], L[i][1]);
      ctx.quadraticCurveTo((L[i][0] + R[i][0]) / 2, L[i][1] + 0.012, R[i][0], R[i][1]);
      ctx.stroke();
    }
    // Coconuts.
    for (const [dx, dy] of [[-0.035, 0.03], [0.03, 0.035], [0.0, 0.055], [0.05, 0.005]]) {
      circ(ctx, top[0] + dx, top[1] + dy, 0.036, '#7a4b26', 'rgba(40,25,10,0.4)');
      circ(ctx, top[0] + dx - 0.01, top[1] + dy - 0.012, 0.011, 'rgba(255,255,255,0.25)');
    }
    for (const [ang, len, droop] of fronds.slice(4)) frondAt(ang, len, droop, c);
    frondAt(-2.45, 0.4, 0.12, shade(c, 0.12));
    frondAt(-0.7, 0.4, 0.12, shade(c, 0.12));
  }

  function bananaPlant(ctx, tree, rnd) {
    const c = tree.color;
    const T = [0, -0.5];
    // Stem.
    ctx.beginPath();
    ctx.moveTo(-0.07, 0);
    ctx.quadraticCurveTo(-0.06, -0.3, -0.045, T[1]);
    ctx.lineTo(0.045, T[1]);
    ctx.quadraticCurveTo(0.06, -0.3, 0.07, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(-0.07, 0, 0.07, 0);
    g.addColorStop(0, shade(c, 0.35));
    g.addColorStop(1, shade(c, -0.15));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = TREE_LINE;
    ctx.lineWidth = 0.008;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,80,40,0.3)';
    for (const x of [-0.03, 0.0, 0.03]) {
      ctx.beginPath();
      ctx.moveTo(x * 1.3, -0.02);
      ctx.lineTo(x, T[1] + 0.03);
      ctx.stroke();
    }
    const leaf = (ang, len, w, color) => {
      const tip = [T[0] + Math.cos(ang) * len, T[1] + Math.sin(ang) * len + 0.18 * Math.abs(Math.cos(ang))];
      const ctl = [T[0] + Math.cos(ang) * len * 0.55, T[1] + Math.sin(ang) * len * 0.75 - 0.12];
      paddle(ctx, T, ctl, tip, w, color, rnd);
    };
    leaf(-2.6, 0.5, 0.09, shade(c, -0.2));
    leaf(-0.55, 0.5, 0.09, shade(c, -0.2));
    leaf(-1.85, 0.48, 0.085, shade(c, -0.08));
    // A bunch of bananas and its purple bud.
    const bx = 0.09;
    ctx.beginPath();
    ctx.moveTo(0.02, T[1] + 0.01);
    ctx.quadraticCurveTo(bx + 0.04, T[1] + 0.02, bx + 0.05, -0.2);
    ctx.strokeStyle = '#6b8e3a';
    ctx.lineWidth = 0.014;
    ctx.stroke();
    for (let r = 0; r < 4; r++) {
      const y = T[1] + 0.08 + r * 0.055;
      for (let i = -2; i <= 2; i++) {
        const x = bx + 0.045 + i * 0.022 * (1 - r * 0.12);
        ctx.beginPath();
        ctx.ellipse(x, y, 0.014, 0.04, 0.25 * i - 0.15, 0, TAU);
        ctx.fillStyle = r < 2 ? '#ffd84d' : '#d6e05a';
        ctx.fill();
        ctx.strokeStyle = 'rgba(110,80,10,0.35)';
        ctx.lineWidth = 0.004;
        ctx.stroke();
      }
    }
    ell(ctx, bx + 0.05, -0.19, 0.03, 0.05, 0, '#8e2f6b', 'rgba(50,10,30,0.4)');
    leaf(-1.2, 0.5, 0.09, c);
    leaf(-0.15, 0.42, 0.08, shade(c, 0.1));
    leaf(-2.95, 0.42, 0.08, shade(c, 0.1));
  }

  function kapokTree(ctx, tree, rnd) {
    const c = tree.color;
    const bark = '#9b7b5c';
    // Trunk with big roots that flare out at the bottom.
    ctx.beginPath();
    ctx.moveTo(-0.22, 0);
    ctx.quadraticCurveTo(-0.07, -0.03, -0.055, -0.2);
    ctx.lineTo(-0.045, -0.7);
    ctx.lineTo(0.045, -0.7);
    ctx.lineTo(0.055, -0.2);
    ctx.quadraticCurveTo(0.07, -0.03, 0.22, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(-0.1, 0, 0.1, 0);
    g.addColorStop(0, shade(bark, 0.2));
    g.addColorStop(1, shade(bark, -0.2));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = TREE_LINE;
    ctx.lineWidth = 0.01;
    ctx.stroke();
    // Root ridges.
    ctx.strokeStyle = 'rgba(60,40,25,0.35)';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 0.13, 0);
      ctx.quadraticCurveTo(s * 0.04, -0.03, s * 0.02, -0.18);
      ctx.stroke();
    }
    // Branches.
    ctx.strokeStyle = shade(bark, -0.1);
    ctx.lineWidth = 0.035;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -0.6);
      ctx.quadraticCurveTo(s * 0.12, -0.66, s * 0.27, -0.72);
      ctx.stroke();
    }
    ctx.lineWidth = 0.012;
    // Leaves.
    blobs(ctx, KAPOK_BLOBS, shade(c, -0.3), 0.012, 0.015);
    blobs(ctx, KAPOK_BLOBS, c, 0);
    ctx.save();
    blobs(ctx, KAPOK_BLOBS, 'rgba(0,0,0,0)', 0);
    ctx.clip();
    ctx.fillStyle = shade(c, 0.16);
    ctx.beginPath();
    ctx.ellipse(-0.12, -0.98, 0.3, 0.12, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = shade(c, -0.14);
    ctx.beginPath();
    ctx.ellipse(0.05, -0.62, 0.5, 0.1, 0, 0, TAU);
    ctx.fill();
    leafDots(ctx, rnd, 34, 0, -0.82, 0.48, 0.16, shade(c, 0.28), 0.018);
    leafDots(ctx, rnd, 22, 0.04, -0.78, 0.48, 0.15, shade(c, -0.22), 0.016);
    ctx.restore();
    // Flowers (in the dry season).
    const bloom = tree.bloom || 0;
    if (bloom > 0.01) {
      ctx.globalAlpha = bloom;
      const r2 = seededRandom((tree.seed || 1) + 7);
      for (let i = 0; i < 16; i++) {
        const [bx, by, br] = KAPOK_BLOBS[Math.floor(r2() * KAPOK_BLOBS.length)];
        const a = r2() * TAU;
        const d = Math.sqrt(r2()) * br * 0.85;
        flower(ctx, bx + Math.cos(a) * d, by + Math.sin(a) * d, 0.026, '#ff8fab', '#ffe066');
      }
      ctx.globalAlpha = 1;
    }
    // Vines hanging down.
    for (const [vx, len] of [[-0.31, 0.36], [0.17, 0.3], [0.36, 0.42]]) {
      const y0 = -0.66;
      ctx.beginPath();
      ctx.moveTo(vx, y0);
      ctx.bezierCurveTo(vx + 0.03, y0 + len * 0.3, vx - 0.03, y0 + len * 0.7, vx + 0.01, y0 + len);
      ctx.strokeStyle = '#4e7a32';
      ctx.lineWidth = 0.008;
      ctx.stroke();
      for (let i = 1; i < 5; i++) {
        const y = y0 + (len * i) / 5;
        ell(ctx, vx + (i % 2 ? 0.018 : -0.018), y, 0.016, 0.009, i % 2 ? 0.5 : -0.5, shade(c, 0.1));
      }
    }
  }

  function bambooClump(ctx, tree, rnd) {
    const c = tree.color;
    const stalks = [[-0.075, 0.82, -0.05], [0.07, 0.88, 0.05], [-0.03, 0.97, -0.015], [0.025, 1.0, 0.02], [0.0, 0.76, 0.0]];
    const stalk = shade(c, 0.12);
    for (const [x, h, lean] of stalks) {
      const tx = x + lean;
      ctx.beginPath();
      ctx.moveTo(x - 0.016, 0);
      ctx.lineTo(tx - 0.012, -h);
      ctx.lineTo(tx + 0.012, -h);
      ctx.lineTo(x + 0.016, 0);
      ctx.closePath();
      ctx.fillStyle = stalk;
      ctx.fill();
      ctx.strokeStyle = TREE_LINE;
      ctx.lineWidth = 0.005;
      ctx.stroke();
      // Joints.
      ctx.strokeStyle = shade(c, -0.35);
      ctx.lineWidth = 0.007;
      for (let y = 0.11; y < h - 0.03; y += 0.13) {
        const k = y / h;
        const cx = x + (tx - x) * k;
        ctx.beginPath();
        ctx.moveTo(cx - 0.017, -y);
        ctx.lineTo(cx + 0.017, -y);
        ctx.stroke();
      }
      // Leaves near the top.
      for (let j = 0; j < 4; j++) {
        const y = h * (0.55 + j * 0.13);
        const k = y / h;
        const cx = x + (tx - x) * k;
        const s = j % 2 ? 1 : -1;
        for (let m = 0; m < 3; m++) {
          const a = s > 0 ? 0.25 + m * 0.35 : Math.PI - 0.25 - m * 0.35;
          const L = 0.11 + rnd() * 0.04;
          ctx.save();
          ctx.translate(cx, -y);
          ctx.rotate(a);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(L * 0.5, -0.018, L, 0.008);
          ctx.quadraticCurveTo(L * 0.5, 0.016, 0, 0);
          ctx.fillStyle = m === 1 ? shade(c, -0.12) : c;
          ctx.fill();
          ctx.restore();
        }
      }
    }
  }

  function fernClump(ctx, tree, rnd) {
    const c = tree.color;
    ell(ctx, 0, -0.28, 0.66, 0.3, 0, shade(c, -0.35));
    const n = 11;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      const ang = -Math.PI + 0.25 + k * (Math.PI - 0.5);
      const len = 0.62 + 0.38 * Math.sin(k * Math.PI);
      const tip = [Math.cos(ang) * len * 0.78, -0.05 + Math.sin(ang) * len * 0.95 + 0.12 * Math.abs(Math.cos(ang))];
      const ctl = [Math.cos(ang) * len * 0.4, -0.05 + Math.sin(ang) * len * 0.95 - 0.08];
      const col = i % 3 === 0 ? shade(c, -0.15) : i % 3 === 1 ? c : shade(c, 0.12);
      frond(ctx, [0, -0.02], ctl, tip, 0.11, col, 0.5, 18);
    }
  }

  function termiteMound(ctx, tree, rnd) {
    const c = tree.color;
    const g = ctx.createLinearGradient(-0.5, 0, 0.5, 0);
    g.addColorStop(0, shade(CLAY, 0.18));
    g.addColorStop(0.6, CLAY);
    g.addColorStop(1, shade(CLAY, -0.22));
    // Tall chimneys.
    for (const [x, top, w] of MOUND_SPIRES) {
      ctx.beginPath();
      ctx.moveTo(x - w * 1.4, -0.3);
      ctx.bezierCurveTo(x - w, top * 0.6, x - w * 0.45, top, x, top);
      ctx.bezierCurveTo(x + w * 0.45, top, x + w, top * 0.6, x + w * 1.4, -0.3);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,50,25,0.35)';
      ctx.lineWidth = 0.01;
      ctx.stroke();
    }
    // The broad mound.
    ctx.beginPath();
    ctx.moveTo(-0.5, 0);
    ctx.bezierCurveTo(-0.48, -0.36, -0.3, -0.58, 0, -0.58);
    ctx.bezierCurveTo(0.3, -0.58, 0.48, -0.36, 0.5, 0);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.stroke();
    // Bumpy lines and little holes.
    ctx.strokeStyle = 'rgba(110,60,30,0.3)';
    ctx.lineWidth = 0.008;
    for (let i = 0; i < 9; i++) {
      const x = (rnd() - 0.5) * 0.7;
      const y = -0.08 - rnd() * 0.42;
      ctx.beginPath();
      ctx.moveTo(x - 0.05, y);
      ctx.quadraticCurveTo(x, y - 0.02, x + 0.05, y);
      ctx.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const x = (rnd() - 0.5) * 0.6;
      const y = -0.1 - rnd() * 0.35;
      ell(ctx, x, y, 0.022, 0.016, 0, '#5a3418');
    }
    for (const [x, top] of MOUND_SPIRES) ell(ctx, x, top + 0.12, 0.014, 0.012, 0, '#5a3418');
    // Grass around the bottom.
    ctx.strokeStyle = c;
    ctx.lineWidth = 0.014;
    for (let i = 0; i < 16; i++) {
      const x = -0.55 + (i / 15) * 1.1 + (rnd() - 0.5) * 0.04;
      const h = 0.05 + rnd() * 0.07;
      ctx.beginPath();
      ctx.moveTo(x - 0.02, -h);
      ctx.lineTo(x, 0.005);
      ctx.lineTo(x + 0.025, -h * 0.85);
      ctx.stroke();
    }
  }

  /** Draw a tree with its base at (0, 0), 1 unit tall. */
  function drawTreeUnits(ctx, tree) {
    const rnd = seededRandom(tree.seed || 1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.012;
    switch (tree.shape) {
      case 'coconut':
        coconutPalm(ctx, tree, rnd);
        break;
      case 'banana':
        bananaPlant(ctx, tree, rnd);
        break;
      case 'kapok':
        kapokTree(ctx, tree, rnd);
        break;
      case 'bamboo':
        bambooClump(ctx, tree, rnd);
        break;
      case 'fern':
        fernClump(ctx, tree, rnd);
        break;
      case 'termite':
        termiteMound(ctx, tree, rnd);
        break;
    }
    // Wet leaves shine a little after the rain.
    if (tree.wet > 0.02 && tree.shape !== 'termite') {
      const r2 = seededRandom((tree.seed || 1) + 3);
      ctx.fillStyle = `rgba(230,250,255,${(0.6 * tree.wet).toFixed(3)})`;
      for (let i = 0; i < 10; i++) {
        const [px, py] = PERCHES[tree.shape][i % PERCHES[tree.shape].length];
        ctx.beginPath();
        ctx.arc(px + (r2() - 0.5) * 0.35, py + 0.05 + r2() * 0.2, 0.008, 0, TAU);
        ctx.fill();
      }
    }
  }

  // ---------- animals ----------

  const OUT = 'rgba(40,25,20,0.35)';
  const STRIPE = '#3a2418';

  // Metrics in animal units: nose (front), tail end (back), top, head centre.
  // active: when the animal is up and about ('day', 'night' or 'both').
  // flies: birds and bats. swims: lives in the pool. visitor: only comes by now and then.
  // lone: only one fits in the jungle, and it stays out of sight most of the time.
  const ANIMALS = {
    monkey: { label: 'Monkey', main: '#9a6542', light: '#f3d6b0', front: 0.38, back: -0.5, top: 0.95, head: [0.2, -0.64, 0.17], scale: 0.85, hops: true, active: 'day', nose: [0.33, -0.57] },
    elephant: { label: 'Elephant', main: '#9aa4b0', light: '#d4dbe2', front: 0.82, back: -0.66, top: 1.02, head: [0.42, -0.74, 0.25], scale: 2, active: 'day', nose: [0.58, -0.56], brave: true },
    peacock: { label: 'Peacock', main: '#2f6fd6', light: '#9fd0ff', front: 0.34, back: -0.92, top: 1.06, head: [0.22, -0.78, 0.08], scale: 1, active: 'day', nose: [0.31, -0.78] },
    frog: { label: 'Frog', main: '#5cc96b', light: '#e2f7c4', front: 0.32, back: -0.3, top: 0.56, head: [0.12, -0.38, 0.15], scale: 0.48, hops: true, active: 'both', nose: [0.29, -0.33] },
    crocodile: { label: 'Crocodile', main: '#5b8c4a', light: '#d8e6a8', front: 0.98, back: -1.0, top: 0.42, head: [0.6, -0.22, 0.12], scale: 1.7, swims: true, active: 'both', nose: [0.9, -0.18], ownMouth: true },
    parrot: { label: 'Parrot', main: '#e63946', light: '#ffd166', front: 0.34, back: -0.3, top: 0.78, head: [0.1, -0.62, 0.14], scale: 0.62, flies: true, active: 'day', nose: [0.3, -0.58] },
    toucan: { label: 'Toucan', main: '#24242c', light: '#fff1a8', front: 0.64, back: -0.3, top: 0.72, head: [0.08, -0.58, 0.12], scale: 0.62, flies: true, active: 'day', nose: [0.5, -0.55] },
    bat: { label: 'Fruit bat', main: '#7a5a44', light: '#e8c9a0', front: 0.55, back: -0.55, top: 0.82, head: [0, -0.55, 0.15], scale: 0.62, flies: true, active: 'night', nose: [0, -0.515] },
    tiger: { label: 'Tiger', main: '#f08a24', light: '#fff4e2', front: 0.64, back: -1.0, top: 0.9, head: [0.4, -0.62, 0.2], scale: 1.3, active: 'both', nose: [0.6, -0.6], brave: true, lone: true },
  };

  function colorsOf(a) {
    const k = ANIMALS[a.kind] || ANIMALS.monkey;
    const main = a.color && a.color !== 'natural' ? a.color : k.main;
    const light = a.color && a.color !== 'natural' ? shade(main, 0.72) : k.light;
    return { main, light, dark: shade(main, -0.55), mid: shade(main, -0.2) };
  }

  function eye(ctx, x, y, r, blink) {
    if (blink) {
      ctx.beginPath();
      ctx.arc(x, y - r * 0.2, r, 0.2, Math.PI - 0.2);
      ctx.strokeStyle = '#2b1d16';
      ctx.lineWidth = r * 0.45;
      ctx.stroke();
      ctx.lineWidth = 0.02;
      return;
    }
    circ(ctx, x, y, r, '#2b1d16');
    circ(ctx, x + r * 0.3, y - r * 0.35, r * 0.38, '#ffffff');
  }

  function blush(ctx, x, y, r) {
    ell(ctx, x, y, r, r * 0.6, 0, 'rgba(255,120,140,0.35)');
  }

  function leg(ctx, x, y, len, ang, w, color) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(ang) * len, y + Math.cos(ang) * len);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineWidth = 0.02;
  }

  /** A thick curvy line with an outline, like a tail or a trunk. */
  function rope(ctx, pts, w, color) {
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      if (pts.length === 6) ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
      else ctx.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
    };
    ctx.lineCap = 'round';
    path();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = w + 0.025;
    ctx.stroke();
    path();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.lineWidth = 0.02;
  }

  /** Swing angles for front and back legs. */
  function swing(p) {
    if (p.ph == null) return [0, 0, 0, 0];
    const s = Math.sin(p.ph);
    return [s * 0.65, -s * 0.65, -s * 0.6, s * 0.6];
  }

  function withHead(ctx, k, p, fn) {
    ctx.save();
    const [hx, hy] = k.head;
    ctx.translate(hx - 0.08, hy + 0.12);
    ctx.rotate(p.tilt || 0);
    ctx.translate(-(hx - 0.08), -(hy + 0.12));
    fn();
    ctx.restore();
  }

  /** 0 -> 1 -> 0 over an action. */
  const actE = (p, type) => (p.act && p.act.type === type ? Math.sin(Math.min(1, Math.max(0, p.act.k)) * Math.PI) : 0);

  function eyespot(ctx, x, y, r) {
    ell(ctx, x, y, r, r * 1.2, 0, '#d9b23a');
    ell(ctx, x, y + r * 0.1, r * 0.7, r * 0.85, 0, '#2a9d8f');
    ell(ctx, x, y + r * 0.2, r * 0.42, r * 0.5, 0, '#1d3f8f');
  }

  const DRAW = {
    monkey(ctx, c, p, k) {
      const [f1, f2, b1, b2] = swing(p);
      const wag = Math.sin((p.t || 0) * 1.8) * 0.06;
      // Long curly tail.
      rope(ctx, [-0.22, -0.3, -0.62, -0.28 + wag, -0.62, -0.78, -0.42, -0.72], 0.04, c.main);
      leg(ctx, -0.16, -0.24, 0.24, b1, 0.08, c.dark);
      leg(ctx, 0.14, -0.34, 0.33, f1, 0.065, c.dark);
      ell(ctx, -0.03, -0.38, 0.24, 0.19, -0.25, c.main, OUT);
      ell(ctx, 0.05, -0.33, 0.12, 0.12, 0, c.light);
      leg(ctx, -0.08, -0.24, 0.24, b2, 0.085, c.mid);
      leg(ctx, 0.2, -0.36, 0.34, f2, 0.07, c.mid);
      circ(ctx, 0.2 + Math.sin(f2) * 0.34, -0.36 + Math.cos(f2) * 0.34, 0.04, c.light);
      withHead(ctx, k, p, () => {
        circ(ctx, 0.04, -0.66, 0.075, c.main, OUT);
        circ(ctx, 0.04, -0.66, 0.045, c.light);
        circ(ctx, 0.2, -0.64, 0.17, c.main, OUT);
        // Heart-shaped face.
        circ(ctx, 0.2, -0.68, 0.075, c.light);
        circ(ctx, 0.29, -0.68, 0.075, c.light);
        ell(ctx, 0.26, -0.58, 0.11, 0.08, 0, c.light);
        eye(ctx, 0.2, -0.68, 0.03, p.blink);
        eye(ctx, 0.29, -0.68, 0.03, p.blink);
        circ(ctx, 0.3, -0.6, 0.012, '#5a3a2a');
        circ(ctx, 0.27, -0.6, 0.012, '#5a3a2a');
        ctx.beginPath();
        ctx.arc(0.28, -0.56, 0.04, 0.3, Math.PI - 0.3);
        ctx.strokeStyle = '#5a3a2a';
        ctx.lineWidth = 0.012;
        ctx.stroke();
        blush(ctx, 0.16, -0.58, 0.035);
      });
    },

    elephant(ctx, c, p, k) {
      const [f1, f2, b1, b2] = swing(p);
      const t = p.t || 0;
      const trumpet = actE(p, 'trumpet');
      ctx.lineWidth = 0.012;
      // Tail.
      ctx.beginPath();
      ctx.moveTo(-0.56, -0.66);
      ctx.quadraticCurveTo(-0.64, -0.55 + Math.sin(t * 2) * 0.03, -0.62, -0.42);
      ctx.strokeStyle = c.mid;
      ctx.lineWidth = 0.025;
      ctx.stroke();
      ell(ctx, -0.62, -0.41, 0.025, 0.04, 0, c.dark);
      leg(ctx, -0.36, -0.45, 0.4, b1 * 0.45, 0.15, c.dark);
      leg(ctx, 0.2, -0.45, 0.4, f1 * 0.45, 0.15, c.dark);
      ell(ctx, -0.08, -0.62, 0.5, 0.35, 0, c.main, OUT);
      ell(ctx, -0.05, -0.45, 0.38, 0.13, 0, shade(c.main, -0.08));
      leg(ctx, -0.26, -0.45, 0.4, b2 * 0.45, 0.17, c.mid);
      leg(ctx, 0.3, -0.45, 0.4, f2 * 0.45, 0.17, c.mid);
      for (const [x, a] of [[-0.26, b2], [0.3, f2]]) {
        const fx = x + Math.sin(a * 0.45) * 0.4;
        for (const d of [-0.04, 0, 0.04]) circ(ctx, fx + d, -0.06, 0.016, c.light);
      }
      withHead(ctx, k, p, () => {
        circ(ctx, 0.42, -0.76, 0.25, c.main, OUT);
        // Trunk: swings gently, or lifts up high to trumpet.
        const sw = Math.sin(t * 1.3) * 0.05;
        if (trumpet > 0.05) {
          const up = trumpet;
          rope(ctx, [0.6, -0.72, 0.8, -0.72 - up * 0.1, 0.78 + up * 0.08, -0.6 - up * 0.5, 0.88 + up * 0.04, -0.52 - up * 0.42], 0.1, c.main);
        } else {
          rope(ctx, [0.6, -0.72, 0.76, -0.66, 0.74 + sw, -0.36, 0.82 + sw, -0.3], 0.1, c.main);
        }
        // Little tusk.
        ctx.beginPath();
        ctx.moveTo(0.56, -0.6);
        ctx.quadraticCurveTo(0.6, -0.5, 0.68, -0.52);
        ctx.strokeStyle = '#fffaf0';
        ctx.lineWidth = 0.035;
        ctx.stroke();
        // Big flappy ear.
        ctx.save();
        ctx.translate(0.3, -0.86);
        ctx.rotate(Math.sin(t * 1.7) * 0.08 - trumpet * 0.25);
        ell(ctx, -0.04, 0.12, 0.17, 0.25, -0.15, shade(c.main, -0.06), OUT);
        ell(ctx, -0.03, 0.12, 0.11, 0.18, -0.15, 'rgba(255,170,190,0.45)');
        ctx.restore();
        eye(ctx, 0.5, -0.82, 0.035, p.blink);
        blush(ctx, 0.52, -0.7, 0.045);
      });
    },

    peacock(ctx, c, p, k) {
      const fan = actE(p, 'fan');
      const t = p.t || 0;
      const green = '#2e9d6a';
      if (fan > 0.05) {
        // The big tail fans out into a circle of eyes.
        const cx = -0.12;
        const cy = -0.42;
        const R = 0.25 + fan * 0.55;
        const a0 = -Math.PI * (0.5 + fan * 0.48);
        const a1 = -Math.PI * (0.5 - fan * 0.48);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, a0, a1);
        ctx.closePath();
        ctx.fillStyle = green;
        ctx.fill();
        ctx.strokeStyle = OUT;
        ctx.stroke();
        for (const ring of [0.55, 0.85]) {
          const n = ring > 0.7 ? 11 : 7;
          for (let i = 0; i < n; i++) {
            const a = a0 + ((i + 0.5) / n) * (a1 - a0);
            eyespot(ctx, cx + Math.cos(a) * R * ring, cy + Math.sin(a) * R * ring, 0.035 + fan * 0.01);
          }
        }
      } else {
        // The long train trails behind.
        ctx.beginPath();
        ctx.moveTo(-0.08, -0.48);
        ctx.quadraticCurveTo(-0.5, -0.42, -0.93, -0.08);
        ctx.quadraticCurveTo(-0.5, -0.12, -0.05, -0.3);
        ctx.closePath();
        ctx.fillStyle = green;
        ctx.fill();
        ctx.strokeStyle = OUT;
        ctx.stroke();
        for (const [x, y] of [[-0.3, -0.34], [-0.48, -0.26], [-0.66, -0.18], [-0.82, -0.11], [-0.4, -0.25], [-0.58, -0.17]]) {
          eyespot(ctx, x, y, 0.028);
        }
      }
      leg(ctx, -0.02, -0.3, 0.3, 0, 0.022, '#8d8d8d');
      leg(ctx, 0.06, -0.3, 0.3, 0, 0.022, '#9d9d9d');
      ell(ctx, 0.02, -0.42, 0.17, 0.15, 0, c.main, OUT);
      ell(ctx, -0.04, -0.42, 0.13, 0.1, 0.2, '#b08a5a');
      withHead(ctx, k, p, () => {
        rope(ctx, [0.08, -0.48, 0.2, -0.58, 0.22, -0.76], 0.07, c.main);
        // Crest.
        ctx.strokeStyle = '#4a4a4a';
        ctx.lineWidth = 0.008;
        for (let i = 0; i < 4; i++) {
          const x = 0.17 + i * 0.025;
          ctx.beginPath();
          ctx.moveTo(0.21, -0.83);
          ctx.lineTo(x, -0.95 - Math.sin(t * 2 + i) * 0.005);
          ctx.stroke();
          circ(ctx, x, -0.96, 0.014, c.main);
        }
        circ(ctx, 0.22, -0.78, 0.075, c.main, OUT);
        ell(ctx, 0.24, -0.79, 0.035, 0.018, 0, '#ffffff');
        eye(ctx, 0.24, -0.79, 0.018, p.blink);
        poly(ctx, [0.28, -0.8, 0.33, -0.775, 0.28, -0.76], '#9a8a7a');
      });
    },

    frog(ctx, c, p, k) {
      const croak = actE(p, 'say') + actE(p, 'croak');
      ell(ctx, -0.13, -0.14, 0.15, 0.11, -0.3, c.main, OUT);
      ell(ctx, -0.02, -0.025, 0.13, 0.035, 0, c.mid, OUT);
      ell(ctx, 0.02, -0.22, 0.22, 0.16, -0.2, c.main, OUT);
      ell(ctx, 0.08, -0.15, 0.13, 0.08, 0, c.light);
      if (croak > 0.02) ell(ctx, 0.2, -0.2, 0.06 + croak * 0.07, 0.05 + croak * 0.06, 0, shade(c.light, -0.05), OUT);
      leg(ctx, 0.16, -0.16, 0.14, 0.25, 0.045, c.mid);
      for (const d of [-0.025, 0.02, 0.06]) circ(ctx, 0.2 + d, -0.02, 0.018, c.mid);
      withHead(ctx, k, p, () => {
        circ(ctx, 0.0, -0.41, 0.075, c.mid, OUT);
        circ(ctx, 0.13, -0.42, 0.085, c.main, OUT);
        circ(ctx, 0.14, -0.43, 0.058, '#fff9e0');
        eye(ctx, 0.15, -0.43, 0.04, p.blink);
        ctx.beginPath();
        ctx.moveTo(0.1, -0.3);
        ctx.quadraticCurveTo(0.2, -0.26, 0.3, -0.32);
        ctx.strokeStyle = '#2f6b33';
        ctx.lineWidth = 0.012;
        ctx.stroke();
        blush(ctx, 0.2, -0.33, 0.03);
      });
    },

    crocodile(ctx, c, p, k) {
      const [f1, f2, b1, b2] = swing(p);
      const open = Math.max(actE(p, 'say') * 0.8, actE(p, 'yawn'), actE(p, 'snap'));
      const t = p.t || 0;
      const sway = Math.sin(t * 2.2) * 0.04;
      leg(ctx, -0.32, -0.12, 0.1, b1 * 0.5 + 0.4, 0.07, c.dark);
      leg(ctx, 0.2, -0.12, 0.1, f1 * 0.5 + 0.4, 0.07, c.dark);
      // Tail.
      ctx.beginPath();
      ctx.moveTo(-0.3, -0.3);
      ctx.quadraticCurveTo(-0.7, -0.25 + sway, -1.0, -0.12 + sway);
      ctx.quadraticCurveTo(-0.7, -0.07, -0.3, -0.05);
      ctx.closePath();
      ctx.fillStyle = c.main;
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.stroke();
      // Body.
      ell(ctx, -0.04, -0.17, 0.4, 0.14, 0, c.main, OUT);
      ell(ctx, 0.0, -0.08, 0.32, 0.045, 0, c.light);
      // Bumps along the back.
      for (let i = 0; i < 11; i++) {
        const x = -0.85 + i * 0.1;
        const y = x < -0.3 ? -0.14 - (0.15 * (x + 1)) / 0.7 + sway * (1 - (x + 1) / 0.7) - 0.01 : -0.3 + Math.pow(x / 0.4, 2) * 0.05;
        circ(ctx, x, y, 0.025 * (x < -0.3 ? 0.6 + (x + 1) * 0.6 : 1), shade(c.main, -0.25));
      }
      leg(ctx, -0.24, -0.1, 0.1, b2 * 0.5 + 0.4, 0.075, c.mid);
      leg(ctx, 0.28, -0.1, 0.1, f2 * 0.5 + 0.4, 0.075, c.mid);
      // Head: the jaws open from a hinge at the back.
      const hinge = [0.32, -0.16];
      ctx.save();
      ctx.translate(hinge[0], hinge[1]);
      if (open > 0.02) {
        ell(ctx, 0.25, 0.0, 0.3, 0.06 + open * 0.08, 0, '#c94f6d');
        ell(ctx, 0.2, 0.02, 0.18, 0.03 + open * 0.04, 0, '#ff8fab');
      }
      ctx.rotate(open * 0.32);
      ctx.beginPath();
      ctx.moveTo(-0.04, 0.0);
      ctx.lineTo(0.6, 0.03);
      ctx.quadraticCurveTo(0.66, 0.06, 0.6, 0.085);
      ctx.lineTo(-0.02, 0.09);
      ctx.closePath();
      ctx.fillStyle = c.main;
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.stroke();
      ell(ctx, 0.28, 0.075, 0.26, 0.018, 0, c.light);
      ctx.restore();
      ctx.save();
      ctx.translate(hinge[0], hinge[1]);
      ctx.rotate(-open * 0.28);
      ctx.beginPath();
      ctx.moveTo(-0.08, 0.01);
      ctx.bezierCurveTo(0.0, -0.17, 0.2, -0.1, 0.42, -0.08);
      ctx.quadraticCurveTo(0.6, -0.07, 0.64, -0.02);
      ctx.quadraticCurveTo(0.66, 0.03, 0.6, 0.035);
      ctx.lineTo(-0.04, 0.03);
      ctx.closePath();
      ctx.fillStyle = c.main;
      ctx.fill();
      ctx.strokeStyle = OUT;
      ctx.stroke();
      // Friendly little teeth.
      for (let i = 0; i < 6; i++) poly(ctx, [0.1 + i * 0.08, 0.03, 0.125 + i * 0.08, 0.06, 0.15 + i * 0.08, 0.03], '#ffffff');
      circ(ctx, 0.6, -0.04, 0.022, c.mid);
      circ(ctx, 0.6, -0.045, 0.007, '#2b1d16');
      // Smile.
      ctx.beginPath();
      ctx.moveTo(0.02, 0.0);
      ctx.quadraticCurveTo(0.02, 0.04, 0.08, 0.03);
      ctx.strokeStyle = '#2f4a25';
      ctx.lineWidth = 0.012;
      ctx.stroke();
      // Eye on top of the head.
      circ(ctx, 0.08, -0.12, 0.075, c.main, OUT);
      circ(ctx, 0.09, -0.13, 0.05, '#fff6c0');
      eye(ctx, 0.1, -0.13, 0.035, p.blink);
      blush(ctx, 0.16, -0.02, 0.04);
      ctx.restore();
    },

    parrot(ctx, c, p, k) {
      const flying = p.flap != null;
      const blue = '#3a7bd5';
      // Long tail.
      poly(ctx, [-0.04, -0.28, -0.24, 0.2, -0.13, 0.22, 0.03, -0.24], c.main, OUT);
      poly(ctx, [-0.2, 0.12, -0.24, 0.2, -0.13, 0.22, -0.12, 0.13], blue);
      if (!flying) {
        leg(ctx, -0.01, -0.16, 0.14, 0, 0.03, '#7d7d7d');
        leg(ctx, 0.06, -0.16, 0.14, 0, 0.03, '#8d8d8d');
      }
      ell(ctx, 0.02, -0.38, 0.16, 0.24, -0.25, c.main, OUT);
      withHead(ctx, k, p, () => {
        circ(ctx, 0.1, -0.62, 0.14, c.main, OUT);
        ell(ctx, 0.16, -0.62, 0.075, 0.065, 0, '#ffffff');
        eye(ctx, 0.17, -0.635, 0.03, p.blink);
        // Hooked beak.
        ctx.beginPath();
        ctx.moveTo(0.21, -0.7);
        ctx.quadraticCurveTo(0.36, -0.7, 0.32, -0.54);
        ctx.quadraticCurveTo(0.27, -0.6, 0.22, -0.58);
        ctx.closePath();
        ctx.fillStyle = '#f3ede0';
        ctx.fill();
        ctx.strokeStyle = OUT;
        ctx.stroke();
        poly(ctx, [0.22, -0.58, 0.28, -0.57, 0.23, -0.53], '#3a3a3a');
      });
      ctx.save();
      ctx.translate(-0.02, -0.46);
      ctx.rotate(flying ? -Math.sin(p.flap) * 1.1 - 0.4 : -0.35 + (p.act && p.act.type === 'flutter' ? Math.sin((p.t || 0) * 26) * 0.4 : 0));
      ell(ctx, -0.06, 0.1, 0.1, 0.2, 0.2, c.light, OUT);
      ell(ctx, -0.1, 0.2, 0.07, 0.11, 0.2, blue);
      ctx.restore();
    },

    toucan(ctx, c, p, k) {
      const flying = p.flap != null;
      poly(ctx, [-0.05, -0.26, -0.24, 0.14, -0.13, 0.16, 0.04, -0.22], c.main, OUT);
      ell(ctx, -0.06, -0.18, 0.05, 0.03, 0.4, '#e63946');
      if (!flying) {
        leg(ctx, -0.01, -0.16, 0.14, 0, 0.03, '#5b8bd9');
        leg(ctx, 0.06, -0.16, 0.14, 0, 0.03, '#6b9be9');
      }
      ell(ctx, 0.0, -0.36, 0.15, 0.22, -0.2, c.main, OUT);
      ell(ctx, 0.08, -0.47, 0.085, 0.09, 0, c.light);
      withHead(ctx, k, p, () => {
        circ(ctx, 0.08, -0.58, 0.12, c.main, OUT);
        ell(ctx, 0.12, -0.53, 0.06, 0.04, 0, c.light);
        circ(ctx, 0.11, -0.61, 0.045, '#7ad3ff');
        eye(ctx, 0.11, -0.61, 0.026, p.blink);
        // The big colorful beak.
        ctx.beginPath();
        ctx.moveTo(0.16, -0.65);
        ctx.bezierCurveTo(0.35, -0.7, 0.55, -0.64, 0.64, -0.52);
        ctx.bezierCurveTo(0.5, -0.53, 0.3, -0.5, 0.16, -0.52);
        ctx.closePath();
        const g = ctx.createLinearGradient(0.16, 0, 0.64, 0);
        g.addColorStop(0, '#7fcf6a');
        g.addColorStop(0.3, '#ffd23f');
        g.addColorStop(0.75, '#ff8c1a');
        g.addColorStop(1, '#e63946');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = OUT;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0.17, -0.58);
        ctx.quadraticCurveTo(0.4, -0.6, 0.62, -0.53);
        ctx.strokeStyle = 'rgba(40,20,10,0.4)';
        ctx.lineWidth = 0.008;
        ctx.stroke();
      });
      ctx.save();
      ctx.translate(-0.02, -0.44);
      ctx.rotate(flying ? -Math.sin(p.flap) * 1.1 - 0.4 : -0.3 + (p.act && p.act.type === 'flutter' ? Math.sin((p.t || 0) * 26) * 0.4 : 0));
      ell(ctx, -0.05, 0.1, 0.09, 0.18, 0.2, shade(c.main, 0.15), OUT);
      ctx.restore();
    },

    bat(ctx, c, p, k) {
      const flying = p.flap != null;
      for (const s of [-1, 1]) {
        if (flying) {
          const lift = -Math.sin(p.flap) * 0.28;
          const tipX = s * 0.56;
          const tipY = -0.5 + lift;
          ctx.beginPath();
          ctx.moveTo(s * 0.08, -0.44);
          ctx.quadraticCurveTo(s * 0.3, -0.62 + lift, tipX, tipY);
          const n = 3;
          for (let i = 1; i <= n; i++) {
            const x = tipX + ((s * 0.1 - tipX) * i) / n;
            const y = tipY + ((-0.24 - tipY) * i) / n;
            const mx = tipX + ((s * 0.1 - tipX) * (i - 0.5)) / n;
            const my = tipY + ((-0.24 - tipY) * (i - 0.5)) / n;
            ctx.quadraticCurveTo(mx, my - 0.07, x, y);
          }
          ctx.closePath();
          ctx.fillStyle = c.mid;
          ctx.fill();
          ctx.strokeStyle = OUT;
          ctx.stroke();
        } else {
          ell(ctx, s * 0.12, -0.33, 0.075, 0.19, s * 0.15, c.mid, OUT);
        }
      }
      ell(ctx, 0, -0.33, 0.13, 0.17, 0, c.main, OUT);
      ell(ctx, 0, -0.3, 0.07, 0.11, 0, c.light);
      if (!flying) {
        leg(ctx, -0.04, -0.17, 0.15, 0, 0.025, c.dark);
        leg(ctx, 0.04, -0.17, 0.15, 0, 0.025, c.dark);
      }
      withHead(ctx, k, p, () => {
        circ(ctx, -0.1, -0.68, 0.05, c.main, OUT);
        circ(ctx, 0.1, -0.68, 0.05, c.main, OUT);
        circ(ctx, 0, -0.55, 0.15, c.main, OUT);
        // A fox-like little face.
        ell(ctx, 0, -0.49, 0.06, 0.06, 0, c.light);
        eye(ctx, -0.055, -0.58, 0.032, p.blink);
        eye(ctx, 0.055, -0.58, 0.032, p.blink);
        circ(ctx, 0, -0.5, 0.016, '#2b1d16');
        blush(ctx, -0.09, -0.5, 0.03);
        blush(ctx, 0.09, -0.5, 0.03);
      });
    },

    tiger(ctx, c, p, k) {
      const [f1, f2, b1, b2] = swing(p);
      const t = p.t || 0;
      const tw = Math.sin(t * 2) * 0.08;
      // Tail with rings.
      rope(ctx, [-0.42, -0.5, -0.72, -0.45, -0.8, -0.82 + tw, -0.95, -0.84 + tw], 0.07, c.main);
      circ(ctx, -0.95, -0.84 + tw, 0.042, STRIPE);
      leg(ctx, -0.32, -0.32, 0.3, b1, 0.11, c.mid);
      leg(ctx, 0.2, -0.32, 0.3, f1, 0.11, c.mid);
      ell(ctx, -0.06, -0.44, 0.42, 0.21, 0, c.main, OUT);
      ell(ctx, -0.02, -0.31, 0.3, 0.07, 0, c.light);
      // Stripes on the back.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(-0.06, -0.44, 0.42, 0.21, 0, 0, TAU);
      ctx.clip();
      ctx.strokeStyle = STRIPE;
      ctx.lineWidth = 0.035;
      for (const x of [-0.38, -0.25, -0.12, 0.01, 0.14]) {
        ctx.beginPath();
        ctx.moveTo(x, -0.68);
        ctx.quadraticCurveTo(x + 0.05, -0.55, x + 0.01, -0.45);
        ctx.stroke();
      }
      ctx.restore();
      leg(ctx, -0.24, -0.32, 0.3, b2, 0.12, c.main);
      leg(ctx, 0.28, -0.32, 0.3, f2, 0.12, c.main);
      for (const [x, a] of [[-0.24, b2], [0.28, f2]]) circ(ctx, x + Math.sin(a) * 0.3 + 0.02, -0.03, 0.055, c.light, OUT);
      withHead(ctx, k, p, () => {
        circ(ctx, 0.28, -0.8, 0.07, c.main, OUT);
        circ(ctx, 0.28, -0.8, 0.035, c.light);
        circ(ctx, 0.47, -0.8, 0.07, c.main, OUT);
        circ(ctx, 0.47, -0.8, 0.035, c.light);
        circ(ctx, 0.4, -0.62, 0.21, c.main, OUT);
        // Fluffy cheeks and muzzle.
        ell(ctx, 0.3, -0.52, 0.09, 0.07, 0.3, c.light);
        ell(ctx, 0.52, -0.55, 0.1, 0.08, 0, c.light);
        ctx.strokeStyle = STRIPE;
        ctx.lineWidth = 0.022;
        for (const [x0, y0, x1, y1] of [[0.36, -0.81, 0.37, -0.74], [0.42, -0.82, 0.42, -0.75], [0.48, -0.81, 0.47, -0.74], [0.21, -0.63, 0.27, -0.62], [0.22, -0.57, 0.27, -0.57]]) {
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        poly(ctx, [0.56, -0.6, 0.62, -0.6, 0.59, -0.56], '#e07a8f');
        ctx.beginPath();
        ctx.moveTo(0.59, -0.56);
        ctx.quadraticCurveTo(0.57, -0.52, 0.54, -0.53);
        ctx.moveTo(0.59, -0.56);
        ctx.quadraticCurveTo(0.61, -0.52, 0.64, -0.53);
        ctx.strokeStyle = '#6a3a2a';
        ctx.lineWidth = 0.01;
        ctx.stroke();
        if (p.blink) eye(ctx, 0.47, -0.67, 0.035, true);
        else {
          circ(ctx, 0.47, -0.67, 0.038, '#c7e86a');
          circ(ctx, 0.47, -0.67, 0.024, '#2b1d16');
          circ(ctx, 0.48, -0.68, 0.01, '#ffffff');
        }
        blush(ctx, 0.43, -0.55, 0.045);
      });
    },
  };

  // ---------- little things animals do while you watch ----------

  function drawAct(ctx, c, p, k, act) {
    if (k.ownMouth) return;
    const e = Math.sin(Math.min(1, Math.max(0, act.k)) * Math.PI); // 0 -> 1 -> 0
    const [nx, ny] = k.nose || [k.front, k.head[1]];
    const front = k.head[0] === 0; // the bat faces us
    withHead(ctx, k, p, () => {
      if (act.type === 'lick') {
        const lick = Math.abs(Math.sin(act.k * Math.PI * 2));
        const tx = front ? nx : nx - 0.04;
        const ty = ny + 0.05 - lick * 0.035;
        ell(ctx, tx, ty, 0.03 * (0.4 + lick * 0.6) + 0.008, 0.022, front ? 0 : -0.5, '#ff7d9c', 'rgba(150,40,70,0.4)');
      } else if (act.type === 'yawn' || act.type === 'say') {
        const e2 = act.type === 'say' ? Math.abs(Math.sin(act.k * Math.PI * 3)) * 0.75 : e;
        const mx = front ? nx : nx - 0.07;
        const my = ny + 0.055;
        ell(ctx, mx, my, 0.05 * e2 + 0.005, 0.05 * e2 + 0.004, 0, '#5a2a35');
        ell(ctx, mx, my + 0.025 * e2, 0.03 * e2, 0.018 * e2, 0, '#ff8fab');
      }
    });
  }

  /**
   * Draw an animal with its feet at (x, y). size = pixels per animal unit.
   * pose: { facing: 1 | -1, ph: leg phase or null, blink, tilt, flap, t, act }
   */
  function drawAnimal(ctx, a, x, y, size, pose) {
    const k = ANIMALS[a.kind] || ANIMALS.monkey;
    const p = pose || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size * (p.facing || 1), size);
    ctx.lineWidth = 0.02;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const c = colorsOf(a);
    (DRAW[a.kind] || DRAW.monkey)(ctx, c, p, k);
    if (p.act) drawAct(ctx, c, p, k, p.act);
    ctx.restore();
  }

  global.Jungle = {
    TREE_SHAPES,
    TRUNK_HALF,
    PERCHES,
    ANIMALS,
    coverHalf,
    drawTreeUnits,
    drawAnimal,
    heart,
    shade,
    seededRandom,
  };
})(window);

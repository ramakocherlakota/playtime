/* Playtime: drawing helpers shared by the apps. Loaded before each app's own drawing code. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;

  /** '#f80', '#ff8800', 'rgb(1,2,3)' or 'rgba(1, 2, 3, 0.5)' -> [r, g, b]. */
  function hexToRgb(hex) {
    const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(String(hex).replace(/\s/g, ''));
    if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /** Lighten (amt > 0) or darken (amt < 0) a color. amt in -1..1. */
  function shade(hex, amt) {
    const [r, g, b] = hexToRgb(hex);
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  /** Tiny deterministic random generator, so spots and sprinkles never move. */
  function seededRandom(seed) {
    let a = seed | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- paths (they only make the path; fill or stroke it after) ----------

  /** A closed shape through [[x, y], ...]. */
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

  /** A lumpy round shape; ry squashes it. */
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

  /** A soft white highlight. */
  function shine(ctx, x, y, rx, ry, alpha, rot) {
    ctx.fillStyle = `rgba(255,255,255,${alpha == null ? 0.5 : alpha})`;
    ellipse(ctx, x, y, rx, ry, rot == null ? -0.5 : rot);
    ctx.fill();
  }

  window.Draw = { TAU, hexToRgb, shade, seededRandom, poly, circle, ellipse, blob, fillStroke, shine };
})();

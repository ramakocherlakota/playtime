(function () {
  'use strict';

  const D = window.Doll;
  const $ = (id) => document.getElementById(id);
  const { bump } = Playtime;
  const toast = (text) => Playtime.toast(text, 1800);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- palettes ----------

  const SKIN_COLORS = [
    ['#ffe0cc', 'Very light'], ['#f9d0b0', 'Light'], ['#eab38c', 'Light tan'], ['#d49a6a', 'Tan'],
    ['#b97d4b', 'Medium brown'], ['#94603a', 'Brown'], ['#6f442a', 'Dark brown'], ['#4d2e1d', 'Very dark brown'],
  ];

  const EYE_COLORS = [
    ['#5b3a29', 'Brown'], ['#8a6a2f', 'Hazel'], ['#c98a1d', 'Amber'], ['#3a9a5b', 'Green'],
    ['#3f7fd1', 'Blue'], ['#2ea3a3', 'Teal'], ['#7d8a96', 'Gray'], ['#8a5bd1', 'Violet'], ['#e85d9f', 'Pink'],
  ];

  const HAIR_COLORS = [
    ['#1f1a1a', 'Black'], ['#4a2c1d', 'Dark brown'], ['#7a4a2e', 'Brown'], ['#a0452a', 'Auburn'],
    ['#c8492b', 'Red'], ['#e08a5a', 'Strawberry'], ['#e8c26a', 'Blonde'], ['#f3e6c0', 'Platinum'],
    ['#e6e6ee', 'Silver'], ['#ff8fc8', 'Pink'], ['#b388eb', 'Purple'], ['#6fb7ff', 'Blue'],
    ['#2ec4b6', 'Teal'], ['rainbow', 'Rainbow'],
  ];

  const GOWN_COLORS = [
    ['#ff8fc8', 'Pink'], ['#ef476f', 'Red'], ['#ffb38a', 'Peach'], ['#ffd23f', 'Yellow'],
    ['#9ff0c8', 'Mint'], ['#2ec4b6', 'Teal'], ['#8fd3ff', 'Sky blue'], ['#4d96ff', 'Blue'],
    ['#c9a7ff', 'Lavender'], ['#9b6bff', 'Purple'], ['#fbf7f2', 'White'], ['#e8b931', 'Gold'],
    ['rainbow', 'Rainbow'],
  ];

  const PATTERN_COLORS = [
    ['#ffffff', 'White'], ['#e8b931', 'Gold'], ['#ff70a6', 'Pink'], ['#ffd23f', 'Yellow'],
    ['#4d96ff', 'Blue'], ['#9b6bff', 'Purple'], ['#3ac569', 'Green'], ['#ef476f', 'Red'], ['#3f2d55', 'Dark'],
  ];

  const GEM_COLORS = [
    ['#ef476f', 'Ruby'], ['#ff70a6', 'Pink'], ['#ffd23f', 'Yellow'], ['#3ac569', 'Emerald'],
    ['#4d96ff', 'Sapphire'], ['#2ec4b6', 'Teal'], ['#9b6bff', 'Amethyst'], ['#e8f6ff', 'Diamond'],
    ['rainbow', 'Rainbow'],
  ];

  const SASH_COLORS = [
    ['#ffffff', 'White'], ['#ff8fc8', 'Pink'], ['#ef476f', 'Red'], ['#ffd23f', 'Yellow'], ['#e8b931', 'Gold'],
    ['#3ac569', 'Green'], ['#2ec4b6', 'Teal'], ['#4d96ff', 'Blue'], ['#9b6bff', 'Purple'], ['#3f2d55', 'Dark'],
    ['rainbow', 'Rainbow'],
  ];

  const EXTRA_COLORS = GOWN_COLORS.slice(0, -1).concat([['#7a4a2e', 'Brown'], ['rainbow', 'Rainbow']]);

  const SHOE_COLORS = [
    ['#ff8fc8', 'Pink'], ['#ef476f', 'Red'], ['#ffd23f', 'Yellow'], ['#2ec4b6', 'Teal'],
    ['#4d96ff', 'Blue'], ['#9b6bff', 'Purple'], ['#fbf7f2', 'White'], ['#e8b931', 'Gold'],
    ['#c9d1d9', 'Silver'], ['#7a4a2e', 'Brown'], ['#2b2730', 'Black'],
  ];

  const BLING_COLORS = [
    ['#ffffff', 'White'], ['#e8b931', 'Gold'], ['#ff70a6', 'Pink'], ['#ef476f', 'Red'],
    ['#4d96ff', 'Blue'], ['#9b6bff', 'Purple'], ['#3ac569', 'Green'], ['#ffd23f', 'Yellow'],
  ];

  // Where the little pictures on each kind of button look.
  const MINI_FOCUS = {
    hairLengths: { x: 0, y: -0.2, z: 1.25 },
    gownLengths: { x: 0, y: 0.05, z: 1 },
    patterns: { x: 0, y: -0.15, z: 3 },
    sleeves: D.FOCUS.top,
    tiaras: D.FOCUS.tiara,
    earrings: D.FOCUS.ear,
    rings: D.FOCUS.hand,
    necklaces: D.FOCUS.neck,
    shoeStyles: { x: 0, y: 0.78, z: 2.6 },
    bling: D.FOCUS.shoe,
    sashStyles: { x: 0, y: -0.24, z: 2.4 },
  };
  const EXTRA_FOCUS = {
    handbag: { x: -0.11, y: -0.08, z: 3.6 },
    belt: { x: 0, y: -0.13, z: 4.5 },
    scepter: { x: 0.2, y: -0.15, z: 2.2 },
    bow: { x: -0.2, y: -0.1, z: 2 },
  };

  const WHOLE = { x: 0, y: 0.09, z: 1 };
  const MAX_ZOOM = 12;
  const MAX_SHELF = 40;
  const STORE_KEY = 'princesses.v1';

  const NAME_MAX = 16;
  const SASH_MAX = 20;

  const newDoll = () => ({
    name: '',
    sash: { style: 'none', text: '', color: '#ffffff' },
    skin: '#f9d0b0',
    eyes: '#5b3a29',
    hair: { color: '#7a4a2e', length: 'long' },
    gown: { color: '#ff8fc8', pattern: 'sparkles', pcolor: '#ffffff', length: 'long', sleeves: 'puff' },
    jewels: { tiara: 'tiara', earrings: 'studs', rings: 'none', necklace: 'none', metal: 'gold', gem: '#4d96ff' },
    extras: { handbag: false, belt: false, scepter: false, bow: false, color: '#9b6bff' },
    shoes: { style: 'flats', color: '#ff8fc8', bling: 'none', blingColor: '#ffffff' },
  });

  const copy = (o) => JSON.parse(JSON.stringify(o));

  /** Fill in anything missing from an older or partial saved doll. */
  function complete(d) {
    const base = newDoll();
    if (!d || typeof d !== 'object') return base;
    for (const k of Object.keys(base)) {
      if (typeof base[k] === 'object') base[k] = Object.assign(base[k], d[k] || {});
      else if (d[k] != null) base[k] = d[k];
    }
    if (typeof base.name !== 'string') base.name = '';
    if (typeof base.sash.text !== 'string') base.sash.text = '';
    base.name = base.name.slice(0, NAME_MAX);
    base.sash.text = base.sash.text.slice(0, SASH_MAX);
    return base;
  }

  // ---------- state ----------

  function load() {
    let own = null;
    try {
      own = JSON.parse(localStorage.getItem(STORE_KEY)) || null;
    } catch (e) {
      own = null;
    }
    // Opened from a shared link: show their princesses instead (nothing is saved while visiting).
    const shared = Playtime.share.visit('princesses');
    if (shared) {
      const shelf = (Array.isArray(shared.shelf) ? shared.shelf : [])
        .filter((d) => d && typeof d === 'object')
        .slice(0, MAX_SHELF)
        .map(complete);
      return Object.assign({}, own, { shelf, tab: 'shelf', doll: shelf.length ? copy(shelf[0]) : undefined });
    }
    return own;
  }

  const saved = load() || {};
  const state = {
    doll: complete(saved.doll),
    shelf: Array.isArray(saved.shelf) ? saved.shelf.map(complete) : [],
    tab: saved.tab || 'face',
    sound: saved.sound === true, // off unless turned on
  };

  let saveTimer = 0;
  function save() {
    if (Playtime.share.visiting) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(
          STORE_KEY,
          JSON.stringify({ doll: state.doll, shelf: state.shelf, tab: state.tab, sound: state.sound })
        );
      } catch (e) {
        /* storage full or blocked */
      }
    }, 250);
  }

  // ---------- gentle sounds (off by default) ----------

  const Sound = (() => {
    const { tone } = Playtime.audio(() => state.sound);
    // Each tab always plays its own note, so sounds are predictable.
    const NOTES = { face: 523, gown: 587, jewels: 659, extras: 784, shoes: 880, name: 988, shelf: 1047 };
    return {
      tick() {
        const f = NOTES[state.tab] || 660;
        tone(f, 0, 0.16, 0.05);
        tone(f * 2, 0.02, 0.1, 0.012);
      },
      twinkle() {
        tone(1568, 0, 0.18, 0.03);
        tone(2093, 0.06, 0.2, 0.02);
      },
      zoom(inward) {
        tone(inward ? 660 : 523, 0, 0.14, 0.04);
      },
      undo() {
        tone(440, 0, 0.12, 0.05);
        tone(392, 0.08, 0.14, 0.04);
      },
      chime() {
        tone(784, 0, 0.4, 0.06);
        tone(988, 0.13, 0.4, 0.06);
        tone(1175, 0.26, 0.6, 0.06);
      },
    };
  })();

  // ---------- undo ----------

  const history = [];
  function remember() {
    history.push(JSON.stringify(state.doll));
    if (history.length > 60) history.shift();
    updateUndo();
  }
  function undo() {
    if (!history.length) return;
    state.doll = JSON.parse(history.pop());
    Sound.undo();
    refreshControls();
    save();
    updateUndo();
  }
  function updateUndo() {
    $('undo').disabled = history.length === 0;
  }

  /** Make a change that can be undone. */
  function change(fn) {
    remember();
    fn();
    Sound.tick();
    refreshControls();
    save();
  }

  /** Set one value on the doll, e.g. set('gown', 'color', '#fff'). */
  function setter(part, key) {
    return (v) => {
      const obj = key ? state.doll[part] : state.doll;
      const k = key || part;
      if (obj[k] !== v) change(() => (obj[k] = v));
    };
  }
  function getter(part, key) {
    return () => (key ? state.doll[part][key] : state.doll[part]);
  }

  // ---------- stage and zoom ----------

  const canvas = $('stage');
  const ctx = canvas.getContext('2d');
  let W = 1;
  let H = 1;
  let DPR = 1;
  let S = 100; // pixels per doll unit when the whole doll shows
  let clock = 0;

  const view = Object.assign({}, WHOLE); // what is shown now
  const goal = Object.assign({}, WHOLE); // where the view is gliding to
  let gliding = false;

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    // The doll, on her platform, spans about x -0.45..0.45 and y -0.92..1.1.
    S = Math.min((W - 110) / 0.95, (H * 0.92) / 2.05);
    S = Math.max(S, Math.min(W / 0.95, H / 2.05) * 0.6);
  }

  /** Keep the view on the doll. */
  function limit(v) {
    v.z = clamp(v.z, 1, MAX_ZOOM);
    // At full size, centre her. Zoomed in, allow panning over her.
    const k = (v.z - 1) / v.z;
    const halfW = W / (2 * S * v.z);
    const halfH = H / (2 * S * v.z);
    const rx = Math.max(0, 0.48 - halfW * 0.5) * Math.min(1, k * 4);
    const top = -0.95 + halfH * 0.5;
    const bot = 1.1 - halfH * 0.5;
    v.x = clamp(v.x, -rx, rx);
    v.y = top < bot ? clamp(v.y, top, bot) : WHOLE.y;
    if (v.z <= 1.001) {
      v.x = WHOLE.x;
      v.y = WHOLE.y;
    }
    return v;
  }

  const scale = () => S * view.z;
  const toUnit = (px, py) => ({ x: (px - W / 2) / scale() + view.x, y: (py - H / 2) / scale() + view.y });

  function glideTo(f) {
    Object.assign(goal, limit({ x: f.x, y: f.y, z: f.z }));
    gliding = true;
    markZoom();
  }

  /** Zoom by a factor, keeping the point under (px, py) still. */
  function zoomAt(px, py, factor, glide) {
    const from = glide ? goal : view;
    const u = { x: (px - W / 2) / (S * from.z) + from.x, y: (py - H / 2) / (S * from.z) + from.y };
    const z = clamp(from.z * factor, 1, MAX_ZOOM);
    const next = { x: u.x - (px - W / 2) / (S * z), y: u.y - (py - H / 2) / (S * z), z };
    if (glide) glideTo(next);
    else {
      Object.assign(view, limit(next));
      Object.assign(goal, view);
      gliding = false;
      markZoom();
    }
  }

  // Which zoom button matches the view now.
  function markZoom() {
    const v = gliding ? goal : view;
    let match = null;
    for (const b of document.querySelectorAll('.zb[data-focus]')) {
      const f = b.dataset.focus === 'whole' ? WHOLE : limit(Object.assign({}, D.FOCUS[b.dataset.focus]));
      if (Math.abs(f.z - v.z) < 0.05 && Math.abs(f.x - v.x) < 0.02 && Math.abs(f.y - v.y) < 0.02) match = b;
    }
    for (const b of document.querySelectorAll('.zb[data-focus]')) b.classList.toggle('selected', b === match);
    $('zoomIn').disabled = v.z >= MAX_ZOOM - 0.01;
    $('zoomOut').disabled = v.z <= 1.001;
  }

  // Little sparkles where she is tapped.
  const sparkles = [];
  function sparkleAt(u) {
    const colors = ['#ffffff', '#ffe08a', '#ffb3e0', '#c9b3ff'];
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.08 + Math.random() * 0.12) / view.z;
      sparkles.push({
        x: u.x,
        y: u.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.05 / view.z,
        r: (0.012 + Math.random() * 0.014) / Math.sqrt(view.z),
        c: colors[i % colors.length],
        born: clock,
      });
    }
    if (sparkles.length > 120) sparkles.splice(0, sparkles.length - 120);
    Sound.twinkle();
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;

    if (gliding) {
      const k = 1 - Math.exp(-dt * 7);
      // Glide in "log zoom" so zooming feels even.
      const lz = Math.log(view.z) + (Math.log(goal.z) - Math.log(view.z)) * k;
      view.z = Math.exp(lz);
      view.x += (goal.x - view.x) * k;
      view.y += (goal.y - view.y) * k;
      if (Math.abs(goal.z - view.z) < 0.002 && Math.abs(goal.x - view.x) < 0.0005 && Math.abs(goal.y - view.y) < 0.0005) {
        Object.assign(view, goal);
        gliding = false;
      }
    }

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale(), scale());
    ctx.translate(-view.x, -view.y);
    D.drawDoll(ctx, state.doll, { time: clock, platform: 'full' });

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const p = sparkles[i];
      const age = clock - p.born;
      if (age > 0.9) {
        sparkles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = 1 - age / 0.9;
      D.twinkle(ctx, p.x + p.vx * age, p.y + p.vy * age, p.r * (1 + Math.sin(age * 12) * 0.2), p.c);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    requestAnimationFrame(frame);
  }

  // ---------- touching the stage ----------

  const pointers = new Map();
  let gesture = null; // { kind: 'pan' | 'pinch', ... }
  let lastTap = { t: -10, x: 0, y: 0 };

  function localPoint(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }

  function startGesture() {
    const pts = [...pointers.values()];
    if (pts.length >= 2) {
      const [a, b] = pts;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      gesture = {
        kind: 'pinch',
        dist: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)),
        z: view.z,
        anchor: toUnit(mid.x, mid.y),
        moved: true,
      };
    } else if (pts.length === 1) {
      const p = pts[0];
      gesture = { kind: 'pan', sx: p.x, sy: p.y, vx: view.x, vy: view.y, moved: false, t: performance.now() };
    } else {
      gesture = null;
    }
  }

  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (document.activeElement && document.activeElement.tagName === 'INPUT') document.activeElement.blur();
    canvas.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId, localPoint(ev));
    gliding = false;
    Object.assign(goal, view);
    const wasPinch = gesture && gesture.kind === 'pinch';
    startGesture();
    if (wasPinch && gesture) gesture.moved = true;
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (!pointers.has(ev.pointerId) || !gesture) return;
    pointers.set(ev.pointerId, localPoint(ev));
    const pts = [...pointers.values()];
    if (gesture.kind === 'pinch' && pts.length >= 2) {
      const [a, b] = pts;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const z = clamp(gesture.z * (Math.hypot(a.x - b.x, a.y - b.y) / gesture.dist), 1, MAX_ZOOM);
      const next = {
        z,
        x: gesture.anchor.x - (mid.x - W / 2) / (S * z),
        y: gesture.anchor.y - (mid.y - H / 2) / (S * z),
      };
      Object.assign(view, limit(next));
      Object.assign(goal, view);
      markZoom();
    } else if (gesture.kind === 'pan' && pts.length === 1) {
      const p = pts[0];
      if (!gesture.moved && Math.hypot(p.x - gesture.sx, p.y - gesture.sy) < 8) return;
      gesture.moved = true;
      if (view.z <= 1.001) return; // nothing to pan at full size
      const next = {
        z: view.z,
        x: gesture.vx - (p.x - gesture.sx) / scale(),
        y: gesture.vy - (p.y - gesture.sy) / scale(),
      };
      Object.assign(view, limit(next));
      Object.assign(goal, view);
      markZoom();
    }
  });

  function endPointer(ev, cancelled) {
    if (!pointers.has(ev.pointerId)) return;
    const p = pointers.get(ev.pointerId);
    pointers.delete(ev.pointerId);
    const g = gesture;
    if (pointers.size) {
      // A finger is still down: carry on panning from here, without counting a tap.
      startGesture();
      if (gesture) gesture.moved = true;
      return;
    }
    gesture = null;
    if (cancelled || !g || g.moved || g.kind !== 'pan') return;

    const now = performance.now();
    if (now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 40) {
      // Double tap: look closer there, or back out to see all of her.
      lastTap.t = -10;
      if (goal.z < 2) zoomAt(p.x, p.y, 2.6 / goal.z, true);
      else glideTo(WHOLE);
      Sound.zoom(goal.z > 1);
      return;
    }
    lastTap = { t: now, x: p.x, y: p.y };
    sparkleAt(toUnit(p.x, p.y));
  }
  canvas.addEventListener('pointerup', (ev) => endPointer(ev, false));
  canvas.addEventListener('pointercancel', (ev) => endPointer(ev, true));

  canvas.addEventListener(
    'wheel',
    (ev) => {
      ev.preventDefault();
      const p = localPoint(ev);
      zoomAt(p.x, p.y, Math.exp(-ev.deltaY * 0.0022), false);
    },
    { passive: false }
  );

  // Safari's own pinch events: stop the page itself from zooming.
  for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, (e) => e.preventDefault());

  // ---------- controls ----------

  function sizeMini(cv) {
    const r = cv.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * DPR));
    const h = Math.max(1, Math.round(r.height * DPR));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    return { w: r.width, h: r.height };
  }

  /** Draw a doll into a small canvas, looking at focus f. */
  function drawMini(cv, doll, f) {
    const { w, h } = sizeMini(cv);
    if (w < 2 || h < 2) return;
    const c = cv.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, w, h);
    const s = Math.min(w / 0.95, h / 1.9) * f.z;
    c.save();
    c.translate(w / 2, h / 2);
    c.scale(s, s);
    c.translate(-f.x, -f.y);
    D.drawDoll(c, doll, {});
    c.restore();
  }

  function swatches(container, colors, get, set) {
    container.innerHTML = '';
    for (const [hex, name] of colors) {
      const b = document.createElement('button');
      b.className = 'swatch' + (hex === 'rainbow' ? ' rainbow' : '');
      if (hex !== 'rainbow') b.style.setProperty('--c', hex);
      b.dataset.value = hex;
      b.title = name;
      b.setAttribute('aria-label', name);
      b.addEventListener('click', () => {
        if (get() !== hex) set(hex);
      });
      container.appendChild(b);
    }
  }

  function lookButtons(container, items, onPick) {
    container.innerHTML = '';
    for (const item of items) {
      const b = document.createElement('button');
      b.className = 'look';
      b.dataset.value = item.id;
      b.setAttribute('aria-label', item.label);
      const cv = document.createElement('canvas');
      const span = document.createElement('span');
      span.textContent = item.label;
      b.append(cv, span);
      b.addEventListener('click', () => onPick(item.id));
      container.appendChild(b);
    }
  }

  function chips(container, items, onPick) {
    container.innerHTML = '';
    for (const item of items) {
      const b = document.createElement('button');
      b.className = 'chip';
      b.dataset.value = item.id;
      b.innerHTML = `<i style="background:${item.color}"></i>${item.label}`;
      b.addEventListener('click', () => onPick(item.id));
      container.appendChild(b);
    }
  }

  function mark(container, value) {
    for (const b of container.children) {
      const on = b.dataset.value === value;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  // [container id, option list, doll part, key]
  const LOOKS = [
    ['hairLengths', D.HAIR_LENGTHS, 'hair', 'length'],
    ['patterns', D.PATTERNS, 'gown', 'pattern'],
    ['gownLengths', D.GOWN_LENGTHS, 'gown', 'length'],
    ['sleeves', D.SLEEVES, 'gown', 'sleeves'],
    ['tiaras', D.TIARAS, 'jewels', 'tiara'],
    ['earrings', D.EARRINGS, 'jewels', 'earrings'],
    ['rings', D.RINGS, 'jewels', 'rings'],
    ['necklaces', D.NECKLACES, 'jewels', 'necklace'],
    ['shoeStyles', D.SHOE_STYLES, 'shoes', 'style'],
    ['bling', D.BLING, 'shoes', 'bling'],
    ['sashStyles', D.SASHES, 'sash', 'style'],
  ];

  const SWATCHES = [
    ['skinColors', SKIN_COLORS, 'skin'],
    ['eyeColors', EYE_COLORS, 'eyes'],
    ['hairColors', HAIR_COLORS, 'hair', 'color'],
    ['gownColors', GOWN_COLORS, 'gown', 'color'],
    ['patternColors', PATTERN_COLORS, 'gown', 'pcolor'],
    ['gemColors', GEM_COLORS, 'jewels', 'gem'],
    ['extraColors', EXTRA_COLORS, 'extras', 'color'],
    ['shoeColors', SHOE_COLORS, 'shoes', 'color'],
    ['blingColors', BLING_COLORS, 'shoes', 'blingColor'],
    ['sashColors', SASH_COLORS, 'sash', 'color'],
  ];

  // When she picks something, glide over to where it shows.
  const SHOW = {
    tiaras: 'face', earrings: 'face', necklaces: 'face', rings: 'hands', bling: 'feet', shoeStyles: 'feet',
    eyeColors: 'face', gemColors: null, sashStyles: 'sash', sashColors: 'sash',
  };
  function showOff(id) {
    const f = SHOW[id];
    if (f && view.z <= 1.001) glideTo(D.FOCUS[f]);
  }

  function buildControls() {
    for (const [id, colors, part, key] of SWATCHES) {
      const set = setter(part, key);
      swatches($(id), colors, getter(part, key), (v) => {
        set(v);
        showOff(id);
      });
    }
    for (const [id, items, part, key] of LOOKS) {
      const set = setter(part, key);
      lookButtons($(id), items, (v) => {
        set(v);
        showOff(id);
      });
    }
    chips($('metals'), D.METALS, setter('jewels', 'metal'));

    // Typing her name, or the words on her sash.
    textBox($('nameInput'), NAME_MAX, () => state.doll.name, (v) => (state.doll.name = v));
    textBox($('sashInput'), SASH_MAX, () => state.doll.sash.text, (v) => {
      state.doll.sash.text = v;
      // Words need a sash to go on.
      if (v.trim() && state.doll.sash.style === 'none') state.doll.sash.style = 'sash';
    }, () => showOff('sashStyles'));

    // Extras can be mixed, so each button turns one on or off.
    lookButtons($('extras'), D.EXTRAS, (v) => {
      change(() => (state.doll.extras[v] = !state.doll.extras[v]));
    });
  }

  /** A typing box. One undo step for each time she starts typing in it. */
  function textBox(input, max, get, set, onStart) {
    input.maxLength = max;
    let fresh = true;
    input.addEventListener('focus', () => {
      fresh = true;
    });
    input.addEventListener('input', () => {
      if (fresh) {
        remember();
        fresh = false;
        if (onStart) onStart();
      }
      set(input.value.slice(0, max));
      refreshControls();
      save();
    });
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') input.blur();
    });
    input.addEventListener('change', () => Sound.tick());
    input._get = get;
  }

  function refreshControls() {
    const d = state.doll;
    // Show the right page first, so its pictures can be measured.
    for (const b of document.querySelectorAll('.tab')) {
      const on = b.dataset.tab === state.tab;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (const p of document.querySelectorAll('.page')) p.hidden = p.dataset.page !== state.tab;

    for (const [id, , part, key] of SWATCHES) mark($(id), key ? d[part][key] : d[part]);
    for (const [id, , part, key] of LOOKS) mark($(id), d[part][key]);
    mark($('metals'), d.jewels.metal);
    for (const b of $('extras').children) {
      const on = !!d.extras[b.dataset.value];
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }

    for (const input of [$('nameInput'), $('sashInput')]) {
      if (document.activeElement !== input && input.value !== input._get()) input.value = input._get();
    }
    $('sashColorGroup').classList.toggle('dim', d.sash.style === 'none');
    $('pcolorGroup').classList.toggle('dim', d.gown.pattern === 'plain');
    $('blingColorGroup').classList.toggle('dim', d.shoes.bling === 'none');
    $('shoeColorLabel').textContent = d.shoes.style === 'mermaid' ? 'Tail color' : 'Shoe color';

    const soundBtn = $('sound');
    soundBtn.textContent = state.sound ? '🔈 Sound on' : '🔇 Sound off';
    soundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
    $('shelfCount').textContent = state.shelf.length ? state.shelf.length : '';

    drawMinis();
  }

  // Pictures only for the page that shows, since each is a whole doll.
  function drawMinis() {
    const d = state.doll;
    const page = document.querySelector(`.page[data-page="${state.tab}"]`);
    for (const [id, , part, key] of LOOKS) {
      const box = $(id);
      if (!page || !page.contains(box)) continue;
      let f = MINI_FOCUS[id];
      for (const b of box.children) {
        const doll = copy(d);
        doll[part][key] = b.dataset.value;
        // A short skirt in the shoe pictures, so the shoes show.
        if (id === 'shoeStyles' || id === 'bling') doll.gown.length = 'short';
        if (id === 'bling' && doll.shoes.style === 'mermaid') f = { x: 0, y: 0.82, z: 4 };
        if (id === 'bling' && doll.shoes.bling === 'none') doll.shoes.blingColor = d.shoes.blingColor;
        drawMini(b.querySelector('canvas'), doll, f);
      }
    }
    if (page && page.contains($('extras'))) {
      for (const b of $('extras').children) {
        const doll = copy(d);
        doll.extras[b.dataset.value] = true;
        drawMini(b.querySelector('canvas'), doll, EXTRA_FOCUS[b.dataset.value]);
      }
    }
  }

  function setTab(tab) {
    state.tab = tab;
    refreshControls();
    if (tab === 'shelf') renderShelf();
    $('panel').scrollTop = 0;
    save();
  }

  // ---------- shelf ----------

  function renderShelf() {
    const el = $('shelf');
    el.innerHTML = '';
    $('shelfHint').textContent = state.shelf.length
      ? 'Tap a princess to dress her again.'
      : 'Your shelf is empty. Press ⭐ Save to put a princess here.';
    $('shareShelf').hidden = !state.shelf.length || !!Playtime.share.visiting;
    state.shelf.forEach((doll, i) => {
      const card = document.createElement('div');
      card.className = 'shelfItem';
      const open = document.createElement('button');
      open.className = 'shelfCup';
      const name = (doll.name || '').trim();
      open.setAttribute('aria-label', 'Dress ' + (name || 'princess ' + (i + 1)));
      const cv = document.createElement('canvas');
      const plinth = document.createElement('div');
      plinth.className = 'plinth';
      plinth.textContent = name || '✨';
      open.append(cv, plinth);
      open.addEventListener('click', () => {
        change(() => (state.doll = complete(copy(doll))));
        glideTo(WHOLE);
        toast(name ? `Here's ${name}!` : 'Here she is!');
      });
      const del = document.createElement('button');
      del.className = 'shelfDel';
      del.textContent = '✕';
      del.setAttribute('aria-label', 'Remove from shelf');
      let armed = 0;
      del.addEventListener('click', () => {
        // Two taps to remove, so it doesn't happen by accident.
        if (!armed) {
          del.classList.add('armed');
          del.textContent = 'Remove?';
          armed = setTimeout(() => {
            armed = 0;
            del.classList.remove('armed');
            del.textContent = '✕';
          }, 3000);
          return;
        }
        clearTimeout(armed);
        state.shelf.splice(i, 1);
        save();
        refreshControls();
        renderShelf();
      });
      card.append(open, del);
      el.appendChild(card);
      requestAnimationFrame(() => drawShelfDoll(cv, doll));
    });
  }

  /** A princess on the shelf, standing on the top of her platform. */
  function drawShelfDoll(cv, doll) {
    const { w, h } = sizeMini(cv);
    if (w < 2 || h < 2) return;
    const P = D.PLATFORM;
    const c = cv.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, w, h);
    const s = Math.min(w / 0.95, h / 1.9);
    c.save();
    c.translate(w / 2, h - 1 - (P.y + P.ry) * s);
    c.scale(s, s);
    // The top of the platform matches the label underneath, which is 92% as wide as the card.
    D.drawDoll(c, doll, { platform: 'top', platformRx: (w * 0.46) / s });
    c.restore();
  }

  function saveToShelf() {
    if (state.shelf.length >= MAX_SHELF) {
      toast('The shelf is full. Remove one first.');
      return;
    }
    state.shelf.unshift(copy(state.doll));
    save();
    bump($('save'));
    bump(document.querySelector('.tab[data-tab="shelf"]'));
    refreshControls();
    if (state.tab === 'shelf') renderShelf();
    const name = state.doll.name.trim();
    toast(name ? `${name} is on your shelf!` : 'Saved to your shelf!');
    sparkleAt({ x: 0, y: -0.75 });
    Sound.chime();
  }

  // ---------- sharing ----------

  function shareShelf() {
    if (!state.shelf.length) {
      toast('Save some princesses to your shelf first.');
      return;
    }
    Playtime.share.send({ app: 'princesses', data: { shelf: copy(state.shelf) }, title: 'Princesses', text: 'Meet my princesses! 👑' });
  }

  function startVisit() {
    const theirs = copy(state.shelf); // what was shared, whatever happens on the shelf meanwhile
    const n = theirs.length;
    const first = (n && theirs[0].name.trim()) || '';
    Playtime.share.bar({
      text: n === 1 ? `👑 ${first || 'A princess'}, shared with you!` : `👑 ${n} princesses, shared with you!`,
      keepLabel: n === 1 ? '⭐ Keep her' : '⭐ Keep them',
      keep() {
        const own = Playtime.share.own(STORE_KEY);
        const mine = Array.isArray(own.shelf) ? own.shelf : [];
        const room = MAX_SHELF - mine.length;
        if (room <= 0) {
          toast('Your shelf is full. Take some off first.');
          return false;
        }
        const add = theirs.slice(0, room);
        own.shelf = add.concat(mine);
        own.tab = 'shelf';
        if (!Playtime.share.keepOwn(STORE_KEY, own)) return false;
        if (add.length < n) return `${add.length} of them fit on your shelf!`;
        return n === 1 ? `${first || 'She'} is on your shelf!` : 'They are on your shelf!';
      },
    });
  }

  // ---------- start ----------

  function init() {
    buildControls();
    for (const b of document.querySelectorAll('.tab')) b.addEventListener('click', () => setTab(b.dataset.tab));
    $('undo').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      undo();
    });
    $('newDoll').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      change(() => (state.doll = newDoll()));
      glideTo(WHOLE);
    });
    $('save').addEventListener('click', saveToShelf);
    $('shareShelf').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      shareShelf();
    });
    if (Playtime.share.visiting) startVisit();
    $('sound').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      state.sound = !state.sound;
      if (state.sound) Sound.chime();
      refreshControls();
      save();
    });
    for (const b of document.querySelectorAll('.zb[data-focus]')) {
      b.addEventListener('click', () => {
        bump(b);
        const f = b.dataset.focus;
        // Tapping the same one again goes back out.
        if (b.classList.contains('selected') && f !== 'whole') glideTo(WHOLE);
        else glideTo(f === 'whole' ? WHOLE : D.FOCUS[f]);
        Sound.zoom(goal.z > 1);
      });
    }
    $('zoomIn').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      zoomAt(W / 2, H / 2, 1.6, true);
      Sound.zoom(true);
    });
    $('zoomOut').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      zoomAt(W / 2, H / 2, 1 / 1.6, true);
      Sound.zoom(false);
    });
    document.addEventListener('touchstart', () => {}, { passive: true }); // :active on iPhone

    resize();
    refreshControls();
    if (state.tab === 'shelf') renderShelf();
    updateUndo();
    markZoom();

    const onResize = () => {
      resize();
      Object.assign(view, limit(view));
      Object.assign(goal, limit(goal));
      refreshControls();
      if (state.tab === 'shelf') renderShelf();
    };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(canvas.parentElement);
    else window.addEventListener('resize', onResize);

    requestAnimationFrame((t) => {
      last = t;
      requestAnimationFrame(frame);
    });
  }

  init();

  Playtime.registerWorker();
})();

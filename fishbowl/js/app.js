(function () {
  'use strict';

  const C = window.Creatures;
  const TAU = Math.PI * 2;

  // ---------- settings ----------

  const COLORS = [
    { hex: '#ff595e', name: 'Red' },
    { hex: '#ff924c', name: 'Orange' },
    { hex: '#ffca3a', name: 'Yellow' },
    { hex: '#8ac926', name: 'Green' },
    { hex: '#2ec4b6', name: 'Teal' },
    { hex: '#1982c4', name: 'Blue' },
    { hex: '#6a4c93', name: 'Purple' },
    { hex: '#b388eb', name: 'Lavender' },
    { hex: '#ff70a6', name: 'Pink' },
    { hex: '#8d5524', name: 'Brown' },
    { hex: '#ffffff', name: 'White' },
    { hex: '#2b2d42', name: 'Black' },
  ];

  const SPEEDS = [
    { id: 'slow', value: 0.45, icon: '🐢', label: 'Slow' },
    { id: 'medium', value: 0.85, icon: '🐠', label: 'Medium' },
    { id: 'fast', value: 1.4, icon: '🐇', label: 'Fast' },
  ];

  const SIZES = [
    { id: 'small', label: 'Small', value: 0.65 },
    { id: 'medium', label: 'Medium', value: 0.95 },
    { id: 'large', label: 'Large', value: 1.3 },
  ];
  const sizeValue = (id) => (SIZES.find((z) => z.id === id) || SIZES[1]).value;
  const LARGEST = SIZES[SIZES.length - 1].value;

  const MAX_FISH = 24;
  const STORE_KEY = 'fishbowl.v1';

  const STARTER_FISH = [
    { shape: 'classic', pattern: 'stripes', color1: '#ff924c', color2: '#ffffff' },
    { shape: 'round', pattern: 'spots', color1: '#ffca3a', color2: '#1982c4' },
    { shape: 'fancy', pattern: 'fade', color1: '#ff70a6', color2: '#b388eb' },
    { shape: 'slim', pattern: 'plain', color1: '#2ec4b6', color2: '#ffffff' },
    { shape: 'classic', pattern: 'rainbow', color1: '#ffffff', color2: '#6a4c93' },
    { shape: 'round', pattern: 'scales', color1: '#8ac926', color2: '#2b2d42' },
    { kind: 'turtle', shape: 'sea', pattern: 'scales', color1: '#8ac926', color2: '#ffca3a' },
    { kind: 'jellyfish', shape: 'bell', pattern: 'fade', color1: '#ff70a6', color2: '#b388eb' },
  ];

  const reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- helpers ----------

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const $ = (id) => document.getElementById(id);

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY)) || null;
    } catch (e) {
      return null;
    }
  }

  let saveTimer = 0;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(
          STORE_KEY,
          JSON.stringify({
            sel: state.sel,
            speed: state.speed,
            panelOpen: state.panelOpen,
            panelSize: state.panelSize,
            sound: state.sound,
            fish: fish.filter((f) => !f.leaving).map(lookOf),
          })
        );
      } catch (e) {
        /* storage full or blocked: not important */
      }
    }, 300);
  }

  function lookOf(f) {
    return {
      kind: f.kind,
      shape: f.shape,
      pattern: f.pattern,
      color1: f.color1,
      color2: f.color2,
      seed: f.seed,
      sizeF: f.targetSizeF || f.sizeF,
    };
  }

  // ---------- state ----------

  const saved = load();
  const state = {
    sel: Object.assign(
      { kind: 'fish', shape: 'classic', pattern: 'stripes', color1: '#ff924c', color2: '#ffffff', size: 'medium' },
      saved && saved.sel
    ),
    speed: (saved && saved.speed) || (reduceMotion ? 'slow' : 'medium'),
    panelOpen: saved && typeof saved.panelOpen === 'boolean' ? saved.panelOpen : true,
    // Size of the controls panel as a fraction of the screen, per layout.
    panelSize: Object.assign({ bottom: null, side: null }, saved && saved.panelSize),
    sound: !!(saved && saved.sound === true), // off unless turned on
  };

  // ---------- gentle bubble sounds (off by default) ----------

  const Sound = (() => {
    let ac = null;
    let lastAmbient = -10;
    let lastNom = -10;
    function audio() {
      if (!state.sound || document.visibilityState !== 'visible') return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) ac = new AC();
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    /** One soft "bloop": a quick rise in pitch, like a bubble popping up. */
    function bloop(freq, start, vol, rise) {
      const a = audio();
      if (!a) return;
      const t0 = a.currentTime + start;
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, t0);
      o.frequency.exponentialRampToValueAtTime(freq * (rise || 2.2), t0 + 0.07);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
      o.connect(g);
      g.connect(a.destination);
      o.start(t0);
      o.stop(t0 + 0.18);
    }
    const now = () => (ac ? ac.currentTime : performance.now() / 1000);
    return {
      // Now and then, from the bubbles rising in the tank.
      ambient() {
        if (now() - lastAmbient < 2.5) return;
        lastAmbient = now();
        const n = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) bloop(rand(380, 700), i * rand(0.09, 0.16), 0.03);
      },
      food() {
        bloop(220, 0, 0.05, 1.8);
        bloop(rand(500, 650), 0.12, 0.025);
        bloop(rand(650, 800), 0.22, 0.02);
      },
      nom() {
        if (now() - lastNom < 0.35) return;
        lastNom = now();
        bloop(rand(800, 950), 0, 0.022, 1.5);
      },
      paint() {
        bloop(440, 0, 0.04);
        bloop(554, 0.1, 0.04);
        bloop(659, 0.2, 0.04);
      },
      add() {
        bloop(330, 0, 0.05);
        bloop(440, 0.09, 0.045);
        bloop(587, 0.18, 0.04);
        bloop(784, 0.27, 0.035);
      },
      remove() {
        bloop(587, 0, 0.04, 1.6);
        bloop(392, 0.14, 0.04, 1.6);
      },
      on() {
        bloop(523, 0, 0.045);
        bloop(659, 0.12, 0.045);
        bloop(784, 0.24, 0.045);
      },
    };
  })();

  // Make sure the saved animal and shape still exist.
  if (!C.KINDS[state.sel.kind]) state.sel.kind = 'fish';
  if (!C.KINDS[state.sel.kind].shapes[state.sel.shape]) {
    state.sel.shape = Object.keys(C.KINDS[state.sel.kind].shapes)[0];
  }

  let fish = [];
  const bubbles = [];
  const food = [];
  let weeds = [];
  let emitters = [];

  const canvas = $('tank');
  const ctx = canvas.getContext('2d');
  const bg = document.createElement('canvas');
  const bgCtx = bg.getContext('2d');
  let W = 0;
  let H = 0;
  let DPR = 1;
  let baseSize = 60;
  let sandTop = 0;

  const speedValue = () => (SPEEDS.find((s) => s.id === state.speed) || SPEEDS[1]).value;
  const zoneTop = () => H * 0.08 + baseSize * 0.3;
  const zoneBottom = () => Math.max(zoneTop() + 10, sandTop - baseSize * 0.55);

  // ---------- fish ----------

  function makeFish(look, opts) {
    opts = opts || {};
    const dir = opts.dir || (Math.random() < 0.5 ? -1 : 1);
    const f = {
      kind: look.kind || 'fish',
      shape: look.shape,
      pattern: look.pattern,
      color1: look.color1,
      color2: look.color2,
      seed: look.seed || (Math.random() * 1e9) | 0,
      sizeF: look.sizeF || rand(0.8, 1.2),
      x: opts.x != null ? opts.x : rand(W * 0.1, W * 0.9),
      y: opts.y != null ? opts.y : rand(zoneTop(), zoneBottom()),
      dir,
      facing: dir,
      vx: 0,
      vy: 0,
      cruise: rand(0.7, 1.2),
      wanderY: 0,
      wanderT: 0,
      phase: Math.random() * TAU,
      happy: 0,
      full: 0,
      leaving: false,
    };
    f.vx = dir * baseSize * 0.9 * speedValue() * f.cruise;
    f.wanderY = f.y;
    return f;
  }

  function addFish(look) {
    if (fish.filter((f) => !f.leaving).length >= MAX_FISH) return;
    const dir = Math.random() < 0.5 ? -1 : 1;
    const size = baseSize * 1.2;
    const f = makeFish(Object.assign({}, look, { seed: 0, sizeF: sizeValue(look.size) }), {
      dir,
      x: dir > 0 ? -size * 1.4 : W + size * 1.4,
      y: rand(zoneTop(), zoneBottom()),
    });
    f.happy = 1;
    fish.push(f);
    updateCounts();
    save();
  }

  function removeFish(f) {
    // It swims away off the screen.
    if (!f || f.leaving) return;
    f.leaving = true;
    f.dir = f.x < W / 2 ? -1 : 1;
    Sound.remove();
    updateCounts();
    save();
  }

  function paintFish(f) {
    const s = state.sel;
    f.kind = s.kind;
    f.shape = s.shape;
    f.pattern = s.pattern;
    f.color1 = s.color1;
    f.color2 = s.color2;
    f.targetSizeF = sizeValue(s.size); // grows or shrinks smoothly
    f.happy = 1;
    puff(f.x, f.y, 6);
    save();
  }

  function updateFish(f, dt) {
    const kind = C.kindInfo(f);
    const size = baseSize * f.sizeF;
    const sp = baseSize * 0.9 * speedValue() * f.cruise * kind.speed;
    let tx = f.dir * sp;
    let ty;

    f.wanderT -= dt;
    if (f.wanderT <= 0) {
      f.wanderY = rand(zoneTop(), zoneBottom());
      f.wanderT = rand(3, 8);
    }
    f.wanderY = clamp(f.wanderY, zoneTop(), zoneBottom());
    ty = clamp((f.wanderY - f.y) * 0.5, -sp * 0.35, sp * 0.35);
    if (kind.drifts) {
      // Jellyfish: a push upward with each pulse, then sink gently.
      const pulse = Math.max(0, Math.sin(f.phase));
      ty = ty * 0.6 - pulse * sp * 1.6 + sp * 0.35;
    }

    if (f.targetSizeF && f.sizeF !== f.targetSizeF) {
      f.sizeF += (f.targetSizeF - f.sizeF) * Math.min(1, dt * 3);
      if (Math.abs(f.targetSizeF - f.sizeF) < 0.005) f.sizeF = f.targetSizeF;
    }

    f.full = Math.max(0, f.full - dt);
    f.happy = Math.max(0, f.happy - dt * 0.8);

    // Look for food.
    let target = null;
    if (!f.leaving && f.full <= 0 && food.length) {
      let best = Infinity;
      for (const p of food) {
        if (p.eaten) continue;
        const d = Math.hypot(p.x - f.x, p.y - f.y);
        if (d < best && d < Math.max(W, H) * 0.7) {
          best = d;
          target = p;
        }
      }
    }

    if (target) {
      const noseX = kind.flips ? f.x + Math.sign(f.facing) * size * 0.45 : f.x;
      const dx = target.x - noseX;
      const dy = target.y - f.y;
      const d = Math.hypot(dx, dy) || 1;
      const chase = sp * 1.7;
      tx = (dx / d) * chase;
      ty = (dy / d) * chase;
      if (Math.abs(dx) > size * 0.25) f.dir = Math.sign(dx);
      if (d < size * 0.3) {
        target.eaten = true;
        Sound.nom();
        f.full = rand(2.5, 5);
        f.happy = Math.max(f.happy, 0.6);
        puff(target.x, target.y, 2);
      }
    } else if (!f.leaving) {
      // Turn around near the edges, and once in a while just because.
      const m = size * 0.2;
      if (f.dir > 0 && f.x > W - m) f.dir = -1;
      else if (f.dir < 0 && f.x < m) f.dir = 1;
      else if (Math.random() < dt * 0.015) f.dir *= -1;
    }

    const ease = Math.min(1, dt * (target ? 2.2 : 1.1));
    f.vx += (tx - f.vx) * ease;
    f.vy += (ty - f.vy) * ease;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (!f.leaving) f.y = clamp(f.y, zoneTop() - size * 0.3, zoneBottom() + size * 0.3);

    const wantFacing = f.vx >= 0 ? 1 : -1;
    if (Math.abs(f.vx) > sp * 0.08) f.facing += (wantFacing - f.facing) * Math.min(1, dt * 4);

    f.phase += dt * (3 + (Math.abs(f.vx) / size) * 4 + f.happy * 10) * kind.wagRate;

    // An occasional little bubble.
    if (kind.flips && Math.random() < dt * 0.12) {
      bubbles.push(newBubble(f.x + Math.sign(f.facing) * size * 0.5, f.y - size * 0.05, rand(2, 4)));
    }
  }

  function poseOf(f) {
    if (!C.kindInfo(f).flips) {
      const lean = clamp(f.vx / (baseSize * 0.6), -1, 1) * 0.18;
      return { facing: 1, wag: f.phase, tilt: lean + Math.sin(f.phase * 3) * f.happy * 0.2 };
    }
    const s = Math.sign(f.facing) || 1;
    const tilt = clamp(Math.atan2(f.vy, Math.abs(f.vx) + 1) * 0.7, -0.4, 0.4) * s;
    return { facing: f.facing, wag: f.phase, tilt: tilt + Math.sin(f.phase * 0.5) * f.happy * 0.25 };
  }

  function fishSize(f) {
    return baseSize * f.sizeF * (1 + Math.sin(f.happy * Math.PI) * 0.12);
  }

  // ---------- bubbles & food ----------

  function newBubble(x, y, r) {
    return { x, y, r, vy: rand(25, 45) + r * 4, ph: Math.random() * TAU, wob: rand(3, 8) };
  }

  function puff(x, y, count) {
    for (let i = 0; i < count; i++) {
      bubbles.push(newBubble(x + rand(-12, 12), y + rand(-8, 8), rand(3, 7)));
    }
  }

  function dropFood(x, y) {
    const count = 5;
    for (let i = 0; i < count; i++) {
      food.push({
        x: x + rand(-18, 18),
        y: y + rand(-10, 10),
        vy: rand(14, 24),
        ph: Math.random() * TAU,
        r: rand(2.5, 4),
        color: Math.random() < 0.5 ? '#e9c46a' : '#f4a261',
        life: 8,
        eaten: false,
      });
    }
    while (food.length > 50) food.shift();
  }

  // ---------- scene ----------

  function buildScene() {
    const rnd = C.seededRandom(7);
    sandTop = H * 0.88;

    // Static background.
    bg.width = Math.round(W * DPR);
    bg.height = Math.round(H * DPR);
    const g = bgCtx;
    g.setTransform(DPR, 0, 0, DPR, 0, 0);

    const water = g.createLinearGradient(0, 0, 0, H);
    water.addColorStop(0, '#6fd3ec');
    water.addColorStop(0.45, '#2a93c4');
    water.addColorStop(1, '#125a8c');
    g.fillStyle = water;
    g.fillRect(0, 0, W, H);

    // Soft light rays.
    g.save();
    g.globalAlpha = 0.07;
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      const x = W * (0.1 + i * 0.2 + rnd() * 0.1);
      const w = W * (0.04 + rnd() * 0.05);
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + w, 0);
      g.lineTo(x + w * 2.5 - W * 0.15, H);
      g.lineTo(x - W * 0.15, H);
      g.closePath();
      g.fill();
    }
    g.restore();

    // Sand.
    const sand = g.createLinearGradient(0, sandTop - 10, 0, H);
    sand.addColorStop(0, '#f3d9a4');
    sand.addColorStop(1, '#d6b06a');
    g.fillStyle = sand;
    g.beginPath();
    g.moveTo(0, H);
    g.lineTo(0, sandTop);
    const bumps = 6;
    for (let i = 0; i <= bumps; i++) {
      const x = (W * i) / bumps;
      const y = sandTop + Math.sin(i * 1.7) * H * 0.012;
      g.quadraticCurveTo(x - W / bumps / 2, y - H * 0.012, x, y);
    }
    g.lineTo(W, H);
    g.closePath();
    g.fill();

    // Pebbles.
    const pebbleColors = ['#c9a36b', '#e6c88f', '#b98c5a', '#f0e0c0', '#a8c3b8'];
    for (let i = 0; i < Math.round(W / 18); i++) {
      g.fillStyle = pebbleColors[Math.floor(rnd() * pebbleColors.length)];
      g.beginPath();
      g.ellipse(
        rnd() * W,
        sandTop + H * 0.02 + rnd() * (H - sandTop - H * 0.02),
        2 + rnd() * 5,
        1.5 + rnd() * 3,
        0,
        0,
        TAU
      );
      g.fill();
    }

    // Two rocks.
    [
      [0.18, 0.09, '#7d8597'],
      [0.8, 0.07, '#8e9aaf'],
    ].forEach(([fx, fr, col]) => {
      const r = Math.min(W, H) * fr;
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(W * fx, sandTop + r * 0.35, r * 1.2, r * 0.75, 0, Math.PI, TAU);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.15)';
      g.beginPath();
      g.ellipse(W * fx - r * 0.3, sandTop - r * 0.2, r * 0.4, r * 0.18, -0.3, 0, TAU);
      g.fill();
    });

    // Seaweed (drawn each frame so it can sway).
    const weedColors = ['#2a9d8f', '#52b788', '#40916c', '#74c69d'];
    weeds = [];
    const count = Math.max(4, Math.round(W / 110));
    for (let i = 0; i < count; i++) {
      weeds.push({
        x: W * ((i + 0.2 + rnd() * 0.6) / count),
        h: H * (0.18 + rnd() * 0.22),
        w: 7 + rnd() * 6,
        color: weedColors[i % weedColors.length],
        ph: rnd() * TAU,
      });
    }

    emitters = [{ x: W * 0.18, t: 0 }, { x: W * 0.8, t: 1 }];
  }

  function drawWeeds(t) {
    for (const wd of weeds) {
      const segs = 10;
      ctx.strokeStyle = wd.color;
      ctx.lineCap = 'round';
      let px = wd.x;
      let py = sandTop + 6;
      for (let i = 1; i <= segs; i++) {
        const k = i / segs;
        const nx = wd.x + Math.sin(t * 0.7 + wd.ph + k * 2.2) * wd.h * 0.12 * k;
        const ny = sandTop + 6 - wd.h * k;
        ctx.lineWidth = wd.w * (1 - k * 0.7);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        px = nx;
        py = ny;
      }
    }
  }

  // ---------- main loop ----------

  let last = performance.now();
  let clock = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;

    // Update.
    for (const f of fish) updateFish(f, dt);
    fish = fish.filter((f) => {
      if (!f.leaving) return true;
      const m = baseSize * 2.5;
      return f.x > -m && f.x < W + m;
    });

    for (const e of emitters) {
      e.t -= dt;
      if (e.t <= 0) {
        bubbles.push(newBubble(e.x + rand(-4, 4), sandTop - 4, rand(2, 5)));
        e.t = rand(0.5, 1.8);
        if (Math.random() < 0.3) Sound.ambient();
      }
    }
    for (const b of bubbles) {
      b.y -= b.vy * dt;
      b.ph += dt * 3;
    }
    for (let i = bubbles.length - 1; i >= 0; i--) {
      if (bubbles[i].y < -10) bubbles.splice(i, 1);
    }
    if (bubbles.length > 200) bubbles.splice(0, bubbles.length - 200);

    for (const p of food) {
      if (p.y < sandTop) {
        p.y += p.vy * dt;
        p.ph += dt * 2;
      } else {
        p.life -= dt;
      }
    }
    for (let i = food.length - 1; i >= 0; i--) {
      if (food[i].eaten || food[i].life <= 0) food.splice(i, 1);
    }

    // Draw.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawWeeds(clock);

    for (const p of food) {
      ctx.globalAlpha = Math.min(1, p.life / 2);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(p.ph) * 4, p.y, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const order = fish.slice().sort((a, b) => a.sizeF - b.sizeF);
    for (const f of order) C.draw(ctx, f, f.x, f.y, fishSize(f), poseOf(f));

    ctx.lineWidth = 1.2;
    for (const b of bubbles) {
      const x = b.x + Math.sin(b.ph) * b.wob * 0.4;
      ctx.beginPath();
      ctx.arc(x, b.y, b.r, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fill();
    }

    drawPreview();
    requestAnimationFrame(frame);
  }

  // ---------- sizing ----------

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const newW = Math.max(1, rect.width);
    const newH = Math.max(1, rect.height);
    DPR = Math.min(2, window.devicePixelRatio || 1);

    if (W && H) {
      const sx = newW / W;
      const sy = newH / H;
      for (const f of fish) {
        f.x *= sx;
        f.y *= sy;
        f.wanderY *= sy;
      }
      for (const p of food) {
        p.x *= sx;
        p.y *= sy;
      }
      for (const b of bubbles) {
        b.x *= sx;
        b.y *= sy;
      }
    }

    W = newW;
    H = newH;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    baseSize = clamp(Math.min(W, H) * 0.16, 44, 120);
    buildScene();
  }

  // ---------- touch ----------

  function hitFish(px, py) {
    const order = fish.slice().sort((a, b) => b.sizeF - a.sizeF); // front first
    for (const f of order) {
      if (f.leaving) continue;
      const size = fishSize(f);
      const e = C.extent(f);
      const b = e.body;
      const cy = f.y + b.cy * size;
      const nx = (px - f.x) / (size * (b.hx + 0.2));
      const ny = (py - cy) / (size * (b.hy + 0.2));
      if (nx * nx + ny * ny <= 1 || Math.hypot(px - f.x, py - cy) < 30) return f;
    }
    return null;
  }

  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    const r = canvas.getBoundingClientRect();
    const x = ev.clientX - r.left;
    const y = ev.clientY - r.top;
    const f = hitFish(x, y);
    if (f) {
      paintFish(f);
      Sound.paint();
    } else {
      dropFood(x, Math.min(y, sandTop - 5));
      Sound.food();
    }
  });

  // ---------- controls ----------

  const previewCanvas = $('preview');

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

  function drawMini(cv, look, wag, fit) {
    const { w, h } = sizeMini(cv);
    const c = cv.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, w, h);
    const e = C.extent(look);
    const total = e.front + e.back;
    const scale = Math.min((w * 0.86) / total, (h * 0.86) / (e.top + e.bottom)) * (fit || 1);
    const cx = w / 2 + ((e.back - e.front) / 2) * scale;
    const cy = h / 2 + ((e.top - e.bottom) / 2) * scale;
    C.draw(c, look, cx, cy, scale, { facing: 1, wag: wag || 0, tilt: 0 });
  }

  function drawPreview() {
    if (!state.panelOpen) return;
    drawMini(previewCanvas, Object.assign({ seed: 12345 }, state.sel), clock * 4, sizeValue(state.sel.size) / LARGEST);
  }

  function makeSwatches(container, key) {
    container.innerHTML = '';
    for (const col of COLORS) {
      const b = document.createElement('button');
      b.className = 'swatch';
      b.style.setProperty('--c', col.hex);
      b.setAttribute('aria-label', col.name);
      b.title = col.name;
      b.dataset.value = col.hex;
      b.addEventListener('click', () => {
        state.sel[key] = col.hex;
        refreshControls();
        save();
      });
      container.appendChild(b);
    }
  }

  function makeLookButtons(container, items, key, onPick) {
    container.innerHTML = '';
    for (const item of items) {
      const b = document.createElement('button');
      b.className = 'look';
      b.dataset.value = item.id;
      b.setAttribute('aria-label', item.label);
      const cv = document.createElement('canvas');
      const label = document.createElement('span');
      label.textContent = item.label;
      b.append(cv, label);
      b.addEventListener('click', () => {
        state.sel[key] = item.id;
        if (onPick) onPick(item.id);
        refreshControls();
        save();
      });
      container.appendChild(b);
    }
  }

  const shapesOf = (kind) =>
    Object.entries(C.KINDS[kind].shapes).map(([id, sh]) => ({ id, label: sh.label }));

  function buildShapeButtons() {
    makeLookButtons($('shapes'), shapesOf(state.sel.kind), 'shape');
  }

  function pickKind(kind) {
    // Each animal has its own shapes; start with its first one.
    if (!C.KINDS[kind].shapes[state.sel.shape]) state.sel.shape = shapesOf(kind)[0].id;
    buildShapeButtons();
  }

  function makeSpeedButtons(container) {
    container.innerHTML = '';
    for (const s of SPEEDS) {
      const b = document.createElement('button');
      b.className = 'speed';
      b.dataset.value = s.id;
      b.setAttribute('aria-label', s.label + ' speed');
      b.title = s.label;
      b.textContent = s.icon;
      b.addEventListener('click', () => {
        state.speed = s.id;
        refreshControls();
        save();
      });
      container.appendChild(b);
    }
  }

  function markSelected(container, value) {
    for (const b of container.children) {
      const on = b.dataset.value === value;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function refreshControls() {
    const s = state.sel;
    markSelected($('color1'), s.color1);
    markSelected($('color2'), s.color2);
    markSelected($('patterns'), s.pattern);
    markSelected($('kinds'), s.kind);
    markSelected($('shapes'), s.shape);
    markSelected($('sizes'), s.size);
    markSelected($('speeds'), state.speed);
    const soundBtn = $('sound');
    soundBtn.textContent = state.sound ? '🔈 Sound on' : '🔇 Sound off';
    soundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
    $('color2Group').classList.toggle('dim', s.pattern === 'plain');

    for (const b of $('kinds').children) {
      const k = b.dataset.value;
      const shape = k === s.kind ? s.shape : shapesOf(k)[0].id;
      drawMini(b.querySelector('canvas'), Object.assign({}, s, { kind: k, shape, seed: 12345 }));
    }
    const kindLabel = C.KINDS[s.kind].label.toLowerCase();
    $('addFish').textContent = '＋ Add ' + kindLabel;
    $('addFish').setAttribute('aria-label', 'Add a ' + kindLabel);

    for (const b of $('patterns').children) {
      drawMini(b.querySelector('canvas'), Object.assign({}, s, { pattern: b.dataset.value, seed: 12345 }));
    }
    for (const b of $('shapes').children) {
      drawMini(b.querySelector('canvas'), Object.assign({}, s, { shape: b.dataset.value, seed: 12345 }));
    }
    for (const b of $('sizes').children) {
      drawMini(b.querySelector('canvas'), Object.assign({}, s, { seed: 12345 }), 0, sizeValue(b.dataset.value) / LARGEST);
    }
  }

  // ---------- choosing which one to remove ----------
  // "Remove" opens a list of everything there, grouped by kind ("3 monkeys"),
  // with a little picture of each one. Tap a picture and that one goes.

  let pickerSource = null;
  let pickerBusy = false;

  function openPicker(source) {
    pickerSource = source;
    $('picker').hidden = false;
    fillPicker(-1);
  }

  function closePicker() {
    if (!pickerSource) return;
    pickerSource = null;
    $('picker').hidden = true;
    $('pickerList').innerHTML = '';
    const back = $('removeFish');
    if (back && !back.disabled) back.focus({ preventScroll: true });
  }

  function fillPicker(focusAt) {
    if (!pickerSource) return;
    const groups = pickerSource.groups().filter((g) => g.items.length);
    if (!groups.length) {
      closePicker();
      return;
    }
    $('pickerTitle').textContent = pickerSource.title;
    const list = $('pickerList');
    list.innerHTML = '';
    const draws = [];
    const buttons = [];
    for (const g of groups) {
      const n = g.items.length;
      const sec = document.createElement('section');
      sec.className = 'pgroup';
      const h = document.createElement('h3');
      h.textContent = n + ' ' + (n === 1 ? g.one : g.many);
      sec.appendChild(h);
      const row = document.createElement('div');
      row.className = 'pitems';
      for (const it of g.items) {
        const b = document.createElement('button');
        b.className = 'pitem';
        b.setAttribute('aria-label', 'Remove this ' + g.one);
        const cv = document.createElement('canvas');
        cv.setAttribute('aria-hidden', 'true');
        const x = document.createElement('span');
        x.className = 'px';
        x.setAttribute('aria-hidden', 'true');
        x.textContent = '✕';
        b.append(cv, x);
        const at = buttons.length;
        b.addEventListener('click', () => {
          if (pickerBusy) return;
          pickerBusy = true;
          it.remove();
          b.classList.add('gone');
          setTimeout(() => {
            pickerBusy = false;
            fillPicker(at);
          }, 260);
        });
        row.appendChild(b);
        buttons.push(b);
        draws.push(() => it.draw(cv));
      }
      sec.appendChild(row);
      list.appendChild(sec);
    }
    for (const d of draws) d();
    const f = focusAt < 0 ? $('pickerDone') : buttons[Math.min(focusAt, buttons.length - 1)];
    if (f) f.focus({ preventScroll: true });
  }

  function setupPicker() {
    $('pickerDone').addEventListener('click', closePicker);
    $('picker').addEventListener('click', (ev) => {
      if (ev.target === ev.currentTarget) closePicker();
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && pickerSource) closePicker();
    });
  }

  /** Group things by kind, in the order the kinds are offered, oldest first. */
  function groupBy(things, order, keyOf, names, draw, remove) {
    return order
      .map((k) => {
        const [one, many] = names(k);
        const items = things
          .filter((o) => keyOf(o) === k)
          .sort((a, b) => a.id - b.id)
          .map((o) => ({ draw: (cv) => draw(cv, o), remove: () => remove(o) }));
        return { one, many, items };
      });
  }

  /** "Fox" -> ["fox", "foxes"], with special cases in `irregular`. */
  function namesFrom(label, irregular) {
    const one = label.toLowerCase();
    if (irregular && irregular[one]) return [one, irregular[one]];
    if (/(x|s|sh|ch)$/.test(one)) return [one, one + 'es'];
    if (/[^aeiou]y$/.test(one)) return [one, one.slice(0, -1) + 'ies'];
    return [one, one + 's'];
  }

  function removeChoices() {
    return {
      title: 'Who should swim away?',
      groups: () => groupBy(fish.filter((f) => !f.leaving), Object.keys(C.KINDS), (f) => f.kind,
        (k) => namesFrom(C.KINDS[k].label, { fish: 'fish', jellyfish: 'jellyfish' }),
        (cv, f) => drawMini(cv, lookOf(f), 0, (f.targetSizeF || f.sizeF) / LARGEST),
        removeFish),
    };
  }

  let lastCount = -1;
  function updateCounts() {
    const n = fish.filter((f) => !f.leaving).length;
    $('addFish').disabled = n >= MAX_FISH;
    $('removeFish').disabled = n === 0;
    const badge = $('fishCount');
    badge.textContent = n;
    badge.setAttribute('aria-label', n === 1 ? '1 animal in the bowl' : n + ' animals in the bowl');
    if (lastCount !== -1 && n !== lastCount) bump(badge);
    lastCount = n;
  }

  /** Little "boing" so a press is obvious even after the finger lifts. */
  function bump(el) {
    el.classList.remove('bump');
    void el.offsetWidth; // restart the animation
    el.classList.add('bump');
  }

  // ---------- resizable divider ----------

  const sideQuery = window.matchMedia('(orientation: landscape) and (max-height: 560px)');
  const isSide = () => sideQuery.matches;

  function applyPanelSize() {
    const app = $('app');
    const key = isSide() ? 'side' : 'bottom';
    const frac = state.panelSize[key];
    document.body.classList.toggle('side', isSide());
    if (frac == null) {
      app.style.removeProperty('--panel-size');
      return;
    }
    const total = isSide() ? window.innerWidth : window.innerHeight;
    app.style.setProperty('--panel-size', Math.round(clampPanel(frac * total)) + 'px');
  }

  function clampPanel(px) {
    const total = isSide() ? window.innerWidth : window.innerHeight;
    const minPanel = isSide() ? 200 : 110;
    const minTank = isSide() ? 160 : 120;
    return clamp(px, minPanel, Math.max(minPanel, total - minTank - 22));
  }

  function setupDivider() {
    const divider = $('divider');
    let dragging = false;

    function moveTo(ev) {
      const side = isSide();
      const total = side ? window.innerWidth : window.innerHeight;
      const pos = side ? ev.clientX : ev.clientY;
      const px = clampPanel(total - pos - 11);
      state.panelSize[side ? 'side' : 'bottom'] = px / total;
      $('app').style.setProperty('--panel-size', Math.round(px) + 'px');
    }

    divider.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      dragging = true;
      divider.setPointerCapture(ev.pointerId);
      divider.classList.add('dragging');
      document.body.classList.add('resizing');
    });
    divider.addEventListener('pointermove', (ev) => {
      if (dragging) moveTo(ev);
    });
    const stop = () => {
      if (!dragging) return;
      dragging = false;
      divider.classList.remove('dragging');
      document.body.classList.remove('resizing');
      save();
    };
    divider.addEventListener('pointerup', stop);
    divider.addEventListener('pointercancel', stop);

    // Double-tap the edge to go back to the normal size.
    divider.addEventListener('dblclick', () => {
      state.panelSize[isSide() ? 'side' : 'bottom'] = null;
      applyPanelSize();
      save();
    });

    window.addEventListener('resize', applyPanelSize);
  }

  function setPanel(open) {
    state.panelOpen = open;
    document.body.classList.toggle('watching', !open);
    resize();
    if (open) refreshControls();
    updateWakeLock();
    save();
  }

  // Keep the screen on while just watching the fish.
  let wakeLock = null;
  async function updateWakeLock() {
    const want = !state.panelOpen && document.visibilityState === 'visible';
    try {
      if (want && !wakeLock && navigator.wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => {
          wakeLock = null;
        });
      } else if (!want && wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch (e) {
      wakeLock = null;
    }
  }
  document.addEventListener('visibilitychange', updateWakeLock);

  // ---------- start ----------

  function init() {
    makeSwatches($('color1'), 'color1');
    makeSwatches($('color2'), 'color2');
    makeLookButtons($('patterns'), C.PATTERNS, 'pattern');
    makeLookButtons(
      $('kinds'),
      Object.entries(C.KINDS).map(([id, k]) => ({ id, label: k.label })),
      'kind',
      pickKind
    );
    buildShapeButtons();
    makeLookButtons($('sizes'), SIZES, 'size');
    makeSpeedButtons($('speeds'));

    $('addFish').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      const before = fish.length;
      addFish(state.sel);
      if (fish.length > before) Sound.add();
    });
    $('removeFish').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      openPicker(removeChoices());
    });
    setupPicker();
    // Lets :active press styles work on iPhone.
    document.addEventListener('touchstart', () => {}, { passive: true });
    setupDivider();
    applyPanelSize();
    $('hidePanel').addEventListener('click', () => setPanel(false));
    $('sound').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      state.sound = !state.sound;
      if (state.sound) Sound.on();
      refreshControls();
      save();
    });
    $('showPanel').addEventListener('click', () => setPanel(true));

    const fsBtn = $('fullscreen');
    if (document.fullscreenEnabled) {
      fsBtn.addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen().catch(() => {});
      });
    } else {
      fsBtn.hidden = true;
    }

    document.body.classList.toggle('watching', !state.panelOpen);
    resize();

    const looks = saved && Array.isArray(saved.fish) ? saved.fish : STARTER_FISH;
    fish = looks.slice(0, MAX_FISH).map((l) => makeFish(l));

    refreshControls();
    updateCounts();
    updateWakeLock();

    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        resize();
        if (state.panelOpen) refreshControls();
      }).observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', resize);
    }

    requestAnimationFrame((t) => {
      last = t;
      requestAnimationFrame(frame);
    });
  }

  init();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
})();

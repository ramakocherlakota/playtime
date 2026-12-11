(function () {
  'use strict';

  const K = window.Pizzeria;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const byId = (list, id) => list.find((x) => x.id === id) || list[0];

  // ---------- choices ----------

  const BOWL_COLORS = [
    ['#8fd3ff', 'Sky blue'], ['#ff8fb8', 'Pink'], ['#ef476f', 'Red'], ['#ff9f43', 'Orange'],
    ['#ffd23f', 'Yellow'], ['#5cc96b', 'Green'], ['#2ec4b6', 'Teal'], ['#4d96ff', 'Blue'],
    ['#9b6bff', 'Purple'], ['#ffffff', 'White'], ['#c98f52', 'Wood'],
  ];

  const CUP_COLORS = [
    ['#ff8fb8', 'Pink'], ['#ef476f', 'Red'], ['#ff9f43', 'Orange'], ['#ffd23f', 'Yellow'],
    ['#5cc96b', 'Green'], ['#2ec4b6', 'Teal'], ['#4d96ff', 'Blue'], ['#9b6bff', 'Purple'],
    ['#f4f4f4', 'White'], ['#8d5524', 'Brown'],
  ];

  const TOPPING_SIZES = [
    { id: 'small', label: 'Small', value: 0.75 },
    { id: 'medium', label: 'Medium', value: 1 },
    { id: 'big', label: 'Big', value: 1.45 },
  ];
  const sizeValue = (id) => byId(TOPPING_SIZES, id).value;

  // The tabs for each dish: [page, icon, label].
  const TABS = {
    pizza: [['crust', '🍞', 'Crust'], ['sauce', '🍅', 'Sauce'], ['toppings', '🍄', 'Toppings'], ['oven', '🔥', 'Oven'], ['name', '🏷️', 'Name'], ['menu', '⭐', 'Menu']],
    salad: [['bowl', '🥣', 'Bowl'], ['greens', '🥬', 'Greens'], ['toppings', '🥕', 'Toppings'], ['name', '🏷️', 'Name'], ['menu', '⭐', 'Menu']],
    dessert: [['cone', '🍰', 'Dessert'], ['scoops', '🍨', 'Scoops'], ['toppings', '🍒', 'Toppings'], ['name', '🏷️', 'Name'], ['menu', '⭐', 'Menu']],
    drink: [['drink', '🥤', 'Drink'], ['toppings', '🍋', 'Toppings'], ['name', '🏷️', 'Name'], ['menu', '⭐', 'Menu']],
  };
  // Only gelato has scoops.
  const tabShown = (it, page) => page !== 'scoops' || (it.kind || 'gelato') === 'gelato';

  const FROSTINGS = [
    ['#fff6e6', 'Vanilla'], ['#ffc2d6', 'Pink'], ['#6b3a22', 'Chocolate'], ['#bfe8ff', 'Blue'],
    ['#c9f2c7', 'Mint'], ['#fff07a', 'Lemon'], ['#d9c2ff', 'Purple'],
  ];
  const MUG_COLORS = [
    ['#ef476f', 'Pink'], ['#ff9f1c', 'Orange'], ['#ffd23f', 'Yellow'], ['#5cc96b', 'Green'],
    ['#4d96ff', 'Blue'], ['#9b6bff', 'Purple'], ['#f4f4f4', 'White'],
  ];
  const STRAWS = [
    ['none', 'No straw'], ['#ff5d73', 'Red'], ['#ff9f1c', 'Orange'], ['#ffd23f', 'Yellow'],
    ['#5cc96b', 'Green'], ['#4d96ff', 'Blue'], ['#9b6bff', 'Purple'], ['#ff8fb8', 'Pink'],
  ];

  const CUTS = [
    { id: 'none', label: 'Whole' },
    { id: 'slices', label: 'Slices' },
    { id: 'served', label: 'Take a slice' },
  ];
  const HALVES = [
    { id: 'whole', label: 'All over' },
    { id: 'half', label: 'Half and half' },
  ];
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789♥★!?'.split('');

  const SCOOP_NAMES = [['Scoop'], ['Bottom scoop', 'Top scoop'], ['Bottom scoop', 'Middle scoop', 'Top scoop']];
  const MORE_FLAVORS = ['vanilla', 'strawberry', 'chocolate'];

  const PRICES = { pizza: 8, salad: 5, dessert: 4, drink: 2 };
  const priceOf = (it) => it.price || PRICES[it.dish] || 1;
  const MAX_ORDER = 12;
  const MAX_MEALS = 30;
  const MEAL_NAMES = ['Birthday Dinner', 'Family Feast', 'Picnic Lunch', 'Party Platter', 'Sunday Supper', 'Fancy Dinner', 'Movie Night', 'Pizza Party'];

  const MAX_TOPPINGS = 120;
  const MAX_MENU = 60;
  const NAME_MAX = 30;
  const STORE_KEY = 'pizzeria.v1';

  const newSeed = () => (Math.random() * 1e9) | 0;
  const copy = (o) => JSON.parse(JSON.stringify(o));
  const dishOf = (id) => byId(K.DISHES, id);

  function freshItem(dish) {
    if (dish === 'salad') {
      return { dish, bowl: { color: '#8fd3ff', pattern: 'dots' }, greens: 'lettuce', dressing: 'none', bread: 'none', toppings: [], name: '', seed: newSeed() };
    }
    if (dish === 'dessert') {
      return {
        dish, kind: 'gelato', container: 'cone', cupColor: '#ff8fb8', scoops: ['vanilla'], sauce: 'none',
        cake: 'chocolate', frosting: '#ffc2d6', ends: 'chips', cookie: 'chocchip', toppings: [], name: '', seed: newSeed(),
      };
    }
    if (dish === 'drink') {
      return { dish, kind: 'lemonade', flavor: 'strawberry', mug: '#ef476f', straw: '#ff5d73', toppings: [], name: '', seed: newSeed() };
    }
    return { dish: 'pizza', crust: 'thin', shape: 'round', sauce: 'tomato', cheese: 'mozzarella', toppings: [], name: '', seed: newSeed() };
  }

  // ---------- state ----------

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORE_KEY)) || null;
    } catch (e) {
      return null;
    }
  }

  const saved = load() || {};
  const savedItems = saved.items || {};
  const state = {
    dish: K.DISHES.some((d) => d.id === saved.dish) ? saved.dish : 'pizza',
    items: {},
    menu: Array.isArray(saved.menu) ? saved.menu.filter((m) => m && TABS[m.dish]) : [],
    tabs: Object.assign({ pizza: 'crust', salad: 'bowl', dessert: 'cone', drink: 'drink' }, saved.tabs),
    topping: Object.assign({ pizza: 'pepperoni', salad: 'cherrytomato', dessert: 'sprinkles', drink: 'lemon' }, saved.topping),
    toppingSize: saved.toppingSize || 'medium',
    letter: saved.letter || 'A',
    ink: saved.ink || 'tomato',
    order: Array.isArray(saved.order) ? saved.order.filter((x) => typeof x === 'string') : [], // menu ids
    meals: Array.isArray(saved.meals) ? saved.meals.filter((m) => m && Array.isArray(m.order)) : [],
    side: 'left', // which half of a half-and-half pizza is being chosen
    sound: saved.sound === true, // off unless turned on
  };
  for (const d of K.DISHES) {
    const it = savedItems[d.id];
    // Older saves lack newer fields: fill them in from a fresh one.
    state.items[d.id] = it && it.dish === d.id ? Object.assign(freshItem(d.id), it) : freshItem(d.id);
    for (const t of state.items[d.id].toppings) t.born = -10; // no pop-in on reload
    if (!TABS[d.id].some(([p]) => p === state.tabs[d.id])) state.tabs[d.id] = TABS[d.id][0][0];
    if (!K.TOPPING_BY_ID[d.id][state.topping[d.id]]) state.topping[d.id] = K.TOPPINGS[d.id][0].id;
  }
  const item = () => state.items[state.dish];
  const tab = () => state.tabs[state.dish];

  let saveTimer = 0;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(
          STORE_KEY,
          JSON.stringify({
            dish: state.dish,
            items: state.items,
            menu: state.menu,
            tabs: state.tabs,
            topping: state.topping,
            toppingSize: state.toppingSize,
            letter: state.letter,
            ink: state.ink,
            order: state.order,
            meals: state.meals,
            sound: state.sound,
          })
        );
      } catch (e) {
        /* storage full or blocked */
      }
    }, 250);
  }

  // ---------- gentle sounds (off by default) ----------

  const Sound = (() => {
    let ac = null;
    function audio() {
      if (!state.sound) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) ac = new AC();
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    function tone(freq, start, dur, vol, type) {
      const a = audio();
      if (!a) return;
      const t0 = a.currentTime + start;
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(a.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    }
    // Each topping always plays the same note, so sounds are predictable.
    const NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 1976, 2093];
    return {
      pop(dish, type) {
        const i = Math.max(0, K.TOPPINGS[dish].findIndex((t) => t.id === type));
        const f = NOTES[i % NOTES.length];
        tone(f, 0, 0.18, 0.07);
        tone(f * 2, 0.02, 0.12, 0.015);
      },
      tick() {
        tone(660, 0, 0.1, 0.04);
      },
      undo() {
        tone(440, 0, 0.12, 0.05);
        tone(392, 0.08, 0.14, 0.04);
      },
      oven() {
        tone(196, 0, 0.6, 0.05, 'triangle');
        tone(247, 0.2, 0.6, 0.04, 'triangle');
      },
      toss() {
        for (let i = 0; i < 5; i++) tone(520 + i * 90 + Math.random() * 40, i * 0.08, 0.1, 0.04);
      },
      ding() {
        tone(1568, 0, 0.8, 0.06);
        tone(2093, 0.01, 0.6, 0.02);
      },
      chime() {
        tone(784, 0, 0.4, 0.06);
        tone(988, 0.13, 0.4, 0.06);
        tone(1175, 0.26, 0.6, 0.06);
      },
    };
  })();

  // ---------- undo (one history for each dish) ----------

  const history = { pizza: [], salad: [], dessert: [], drink: [] };
  function remember() {
    const h = history[state.dish];
    h.push(JSON.stringify(item()));
    if (h.length > 60) h.shift();
    updateUndo();
  }
  function undo() {
    const h = history[state.dish];
    if (!h.length) return;
    const back = JSON.parse(h.pop());
    for (const t of back.toppings) t.born = -10;
    state.items[state.dish] = back;
    Sound.undo();
    refreshControls();
    save();
    updateUndo();
  }
  function updateUndo() {
    $('undo').disabled = history[state.dish].length === 0;
  }

  /** Make a change that can be undone. */
  function change(fn, quiet) {
    remember();
    fn(item());
    if (!quiet) Sound.tick();
    refreshControls();
    save();
  }

  // ---------- stage ----------

  const canvas = $('stage');
  const ctx = canvas.getContext('2d');
  let W = 1;
  let H = 1;
  let DPR = 1;
  let S = 100; // pixels per unit
  let OX = 0;
  let OY = 0;
  let hopStart = -10;
  let clock = 0;

  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    layout();
  }

  /** Fit the dish between the buttons at the top and the bottom. */
  function layout() {
    const b = K.BOUNDS[state.dish];
    const top = 104;
    const bottom = Math.min(58, H * 0.1);
    const availW = W - 24;
    const availH = Math.max(40, H - top - bottom);
    S = Math.min(availW / (b.x1 - b.x0), availH / (b.y1 - b.y0));
    OX = W / 2 - ((b.x0 + b.x1) / 2) * S;
    OY = top + availH / 2 - ((b.y0 + b.y1) / 2) * S;
  }

  const toUnit = (px, py) => ({ x: (px - OX) / S, y: (py - OY) / S });

  function popScale(t) {
    const age = clock - (t.born == null ? -10 : t.born);
    if (age >= 0.35) return 1;
    const k = age / 0.35;
    return Math.max(0, 1 + Math.sin(k * Math.PI) * 0.25) * Math.min(1, k * 2.5);
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (serving) {
      drawTable();
      requestAnimationFrame(frame);
      return;
    }
    const hop = clock - hopStart < 0.5 ? Math.sin(((clock - hopStart) / 0.5) * Math.PI) * 0.06 : 0;
    ctx.save();
    ctx.translate(OX, OY - hop * S);
    ctx.scale(S, S);
    if (baking) drawBaking();
    else if (tossing) {
      const v = tossedView();
      ctx.rotate(v.rot);
      K.drawDish(ctx, v.item, { time: clock, toppingScale: popScale });
    } else K.drawDish(ctx, item(), { time: clock, toppingScale: popScale });
    ctx.restore();

    requestAnimationFrame(frame);
  }

  // ---------- the oven ----------

  const BAKE_TIME = 3.4;
  let baking = null;

  function bake() {
    if (baking || state.dish !== 'pizza') return;
    const it = item();
    baking = { t0: clock, was: !!it.baked };
    if (!it.baked) change((p) => (p.baked = true), true);
    Sound.oven();
    refreshControls();
  }

  /** A brick oven: the pizza slides in, bakes in the glow, and slides back out. */
  function drawBaking() {
    const k = (clock - baking.t0) / BAKE_TIME;
    if (k >= 1) {
      baking = null;
      Sound.ding();
      toast(item().shape === 'calzone' ? 'Your calzone is baked!' : 'Your pizza is baked! The cheese is all bubbly.');
      hopStart = clock;
      refreshControls();
      K.drawDish(ctx, item(), { time: clock });
      return;
    }
    const ease = (x) => x * x * (3 - 2 * x);
    const into = ease(clamp(k / 0.22, 0, 1)); // sliding in
    const out = ease(clamp((k - 0.78) / 0.22, 0, 1)); // sliding out
    const inside = into * (1 - out);
    const fade = clamp(Math.min(k / 0.12, (1 - k) / 0.12), 0, 1);
    const flick = Math.sin(clock * 13) * 0.04 + Math.sin(clock * 7.3) * 0.03;

    // The oven behind.
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = '#b4532f';
    ctx.beginPath();
    ctx.arc(0, 0.32, 0.78, Math.PI, 0);
    ctx.lineTo(0.78, 0.5);
    ctx.lineTo(-0.78, 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,190,0.35)';
    ctx.lineWidth = 0.012;
    for (let row = 0; row < 7; row++) {
      const y = 0.46 - row * 0.12;
      ctx.beginPath();
      ctx.moveTo(-0.8, y);
      ctx.lineTo(0.8, y);
      ctx.stroke();
      for (let col = -7; col <= 7; col++) {
        const x = col * 0.12 + (row % 2) * 0.06;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 0.12);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.beginPath();
    ctx.arc(0, 0.32, 0.78, Math.PI, 0);
    ctx.lineTo(0.78, 0.5);
    ctx.lineTo(-0.78, 0.5);
    ctx.closePath();
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fill();
    ctx.restore();
    // The opening, glowing orange.
    ctx.save();
    ctx.globalAlpha = fade;
    const g = ctx.createRadialGradient(0, 0.3, 0.05, 0, 0.25, 0.6);
    g.addColorStop(0, '#ffcf5a');
    g.addColorStop(0.5 + flick, '#ff7b29');
    g.addColorStop(1, '#5a1d0c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0.34, 0.5, Math.PI, 0);
    ctx.lineTo(0.5, 0.46);
    ctx.lineTo(-0.5, 0.46);
    ctx.closePath();
    ctx.fill();
    // Little flames at the back.
    for (let i = 0; i < 7; i++) {
      const x = -0.36 + i * 0.12;
      const h = 0.12 + Math.sin(clock * (5 + i) + i) * 0.04;
      ctx.fillStyle = i % 2 ? 'rgba(255,200,60,0.85)' : 'rgba(255,120,40,0.85)';
      ctx.beginPath();
      ctx.moveTo(x - 0.05, 0.16);
      ctx.quadraticCurveTo(x, 0.16 - h * 2, x + 0.05, 0.16);
      ctx.fill();
    }
    ctx.restore();

    // The pizza: big on the table, small inside the oven.
    const it = item();
    const show = k < 0.5 && !baking.was ? Object.assign({}, it, { baked: false }) : it;
    ctx.save();
    const sc = 1 - inside * 0.48;
    ctx.translate(0, inside * 0.25);
    ctx.scale(sc, sc * (1 - inside * 0.45));
    K.drawDish(ctx, show, { time: clock, plate: inside < 0.5 });
    if (inside > 0) {
      ctx.globalAlpha = inside * (0.25 + flick);
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath();
      ctx.arc(0, 0, 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // The front of the oven's arch.
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = '#8f3b1f';
    ctx.lineWidth = 0.06;
    ctx.beginPath();
    ctx.arc(0, 0.34, 0.53, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#8f3b1f';
    ctx.fillRect(-0.82, 0.46, 1.64, 0.08);
    ctx.restore();
  }

  // ---------- tossing the salad ----------

  const TOSS_TIME = 1.1;
  let tossing = null;

  function toss() {
    if (tossing || state.dish !== 'salad') return;
    const from = new Map();
    const oldSeed = item().seed;
    change((it) => {
      it.seed = newSeed();
      for (const t of it.toppings) {
        from.set(t, [t.x, t.y]);
        const a = Math.random() * Math.PI * 2;
        const d = Math.sqrt(Math.random()) * 0.38;
        t.x = Math.cos(a) * d;
        t.y = Math.sin(a) * d;
        if (TILTED.includes(t.type)) t.rot = Math.random() * Math.PI * 2;
      }
    }, true);
    tossing = { t0: clock, from, oldSeed, jump: new Map([...from.keys()].map((t) => [t, 0.15 + Math.random() * 0.2])) };
    Sound.toss();
  }

  /** The salad while it is being tossed: the bowl wiggles and everything jumps. */
  function tossedView() {
    const k = (clock - tossing.t0) / TOSS_TIME;
    const it = item();
    if (k >= 1) {
      tossing = null;
      return { item: it, rot: 0 };
    }
    const e = k * k * (3 - 2 * k);
    const view = Object.assign({}, it, {
      seed: k < 0.5 ? tossing.oldSeed : it.seed,
      toppings: it.toppings.map((t) => {
        const f = tossing.from.get(t);
        if (!f) return t;
        const up = Math.sin(k * Math.PI) * (tossing.jump.get(t) || 0.2);
        return Object.assign({}, t, { x: f[0] + (t.x - f[0]) * e, y: f[1] + (t.y - f[1]) * e - up });
      }),
    });
    return { item: view, rot: Math.sin(k * Math.PI * 4) * 0.08 * (1 - k) };
  }

  // ---------- touching the dish ----------

  function toppingAt(u) {
    const list = item().toppings;
    for (let i = list.length - 1; i >= 0; i--) {
      const t = list[i];
      const reach = K.toppingReach(state.dish, t);
      if (Math.hypot(u.x - t.x, u.y - (t.y + reach.cy)) < reach.r + 0.02) return t;
    }
    return null;
  }

  const TILTED = ['pepper', 'onion', 'pineapple', 'ham', 'basil', 'mushroom', 'avocado', 'carrot', 'crouton', 'cheese', 'egg', 'walnut', 'heart', 'star', 'mint', 'cookie',
    'chicken', 'spinach', 'friedegg', 'anchovy', 'redpepper'];

  let hiddenNote = 0;

  function placeTopping(u) {
    if (item().toppings.length >= MAX_TOPPINGS) {
      toast("There's no room for any more toppings!");
      return;
    }
    const dish = state.dish;
    const type = state.topping[dish];
    const spin = type === 'letter' ? (Math.random() - 0.5) * 0.3
      : dish !== 'dessert' && TILTED.includes(type) ? Math.random() * Math.PI * 2
        : TILTED.includes(type) ? (Math.random() - 0.5) * 0.6 : 0;
    change((it) => {
      const t = {
        type,
        x: u.x,
        y: u.y,
        rot: spin,
        size: sizeValue(state.toppingSize),
        seed: newSeed(),
        born: clock,
      };
      if (type === 'letter') {
        t.ch = state.letter;
        t.ink = state.ink;
      }
      it.toppings.push(t);
    }, true);
    if (item().shape === 'calzone' && clock - hiddenNote > 4) {
      hiddenNote = clock;
      toast('It goes inside the calzone! 🤫');
    }
    Sound.pop(dish, type);
  }

  let drag = null;

  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (baking || tossing || serving) return;
    const r = canvas.getBoundingClientRect();
    const px = ev.clientX - r.left;
    const py = ev.clientY - r.top;
    const u = toUnit(px, py);
    drag = { id: ev.pointerId, px, py, u, t: toppingAt(u), moved: false };
    canvas.setPointerCapture(ev.pointerId);
  });

  canvas.addEventListener('pointermove', (ev) => {
    if (!drag || ev.pointerId !== drag.id || !drag.t) return;
    const r = canvas.getBoundingClientRect();
    const px = ev.clientX - r.left;
    const py = ev.clientY - r.top;
    if (!drag.moved && Math.hypot(px - drag.px, py - drag.py) < 8) return;
    if (!drag.moved) {
      // Start moving: remember for undo and bring it to the front.
      drag.moved = true;
      remember();
      const list = item().toppings;
      list.splice(list.indexOf(drag.t), 1);
      list.push(drag.t);
      drag.ox = drag.t.x - drag.u.x;
      drag.oy = drag.t.y - drag.u.y;
    }
    const u = toUnit(px, py);
    drag.t.x = clamp(u.x + drag.ox, -OX / S, (W - OX) / S);
    drag.t.y = clamp(u.y + drag.oy, -OY / S, (H - OY) / S);
  });

  function endPointer(ev, cancelled) {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (d.moved) {
      save();
      return;
    }
    if (cancelled) return;
    if (tab() === 'toppings') placeTopping(d.u);
    else hopStart = clock; // a little hop says "hello"
  }
  canvas.addEventListener('pointerup', (ev) => endPointer(ev, false));
  canvas.addEventListener('pointercancel', (ev) => endPointer(ev, true));

  // ---------- toast ----------

  let toastTimer = 0;
  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }

  function bump(el) {
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }

  // ---------- names ----------

  const ADJECTIVES = ['Sunny', 'Happy', 'Cozy', 'Super', 'Little', 'Jolly', 'Sparkly', 'Dreamy', 'Silly', 'Rainbow',
    'Moonlight', 'Lucky', 'Merry', 'Snuggly', 'Bouncy', 'Twinkly', 'Giggly', 'Fancy', 'Magic', 'Sweet'];

  function favoriteTopping(it) {
    const counts = {};
    for (const t of it.toppings) if (t.type !== 'letter') counts[t.type] = (counts[t.type] || 0) + 1;
    const best = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    return best ? K.TOPPING_BY_ID[it.dish][best].label : null;
  }

  function makeName(it) {
    let main;
    let noun;
    if (it.dish === 'salad') {
      main = favoriteTopping(it) || byId(K.GREENS, it.greens).label;
      noun = pick(['Salad', 'Bowl', 'Garden', 'Crunch']);
    } else if (it.dish === 'drink') {
      const kind = byId(K.DRINKS, it.kind);
      main = kind.id === 'milkshake' ? byId(K.SHAKE_FLAVORS, it.flavor).label : favoriteTopping(it) || pick(['Fizzy', 'Cool', 'Sippy', 'Splashy']);
      noun = kind.id === 'milkshake' ? 'Shake' : kind.id === 'cocoa' ? pick(['Cocoa', 'Hot Chocolate']) : kind.id === 'soda' ? 'Soda'
        : kind.id === 'orange' ? 'Juice' : 'Lemonade';
    } else if (it.dish === 'dessert' && (it.kind || 'gelato') !== 'gelato') {
      const kind = it.kind;
      main = kind === 'cake' ? byId(K.CAKE_FLAVORS, it.cake).label
        : kind === 'cookie' ? byId(K.COOKIES, it.cookie).label
        : kind === 'cannoli' ? byId(K.CANNOLI_ENDS, it.ends).label
        : favoriteTopping(it) || pick(['Yummy', 'Fruity', 'Creamy']);
      noun = { cake: pick(['Cake', 'Cake Slice']), tiramisu: 'Tiramisu', cannoli: 'Cannoli', cookie: 'Cookie', fruit: 'Fruit Cup' }[kind];
    } else if (it.dish === 'dessert') {
      const top = it.scoops[it.scoops.length - 1];
      main = top === 'cookies' ? 'Cookie' : byId(K.FLAVORS, top).label.replace(' chip', '');
      noun = it.container === 'cone' ? pick(['Cone', 'Dream', 'Delight']) : pick(['Sundae', 'Dream', 'Delight', 'Treat']);
    } else {
      const cheese = byId(K.CHEESES, it.cheese);
      const sauce = byId(K.SAUCES, it.sauce);
      main = favoriteTopping(it) || (cheese.id !== 'none' ? (cheese.id === 'four' ? 'Cheesy' : cheese.label) : sauce.id !== 'none' ? sauce.label : 'Plain');
      noun = it.shape === 'calzone' ? 'Calzone' : it.shape === 'heart' ? pick(['Sweetheart', 'Love Pizza', 'Pizza']) : pick(['Pizza', 'Pie', 'Special', 'Supreme', 'Delight']);
    }
    for (let i = 0; i < 6; i++) {
      const name = `${pick(ADJECTIVES)} ${main} ${noun}`;
      if (name !== it.name && name.length <= NAME_MAX) return name;
    }
    return `${main} ${noun}`.slice(0, NAME_MAX);
  }

  function plainName(it) {
    if (it.dish === 'drink') return byId(K.DRINKS, it.kind).label;
    if (it.dish === 'dessert' && it.kind && it.kind !== 'gelato') return byId(K.DESSERT_KINDS, it.kind).label;
    return dishOf(it.dish).label;
  }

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

  /** A little picture of a whole dish. */
  function drawMini(cv, it, opts) {
    const { w, h } = sizeMini(cv);
    if (w < 2) return;
    const c = cv.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, w, h);
    const b = K.BOUNDS[it.dish];
    const s = Math.min((w * 0.94) / (b.x1 - b.x0), (h * 0.94) / (b.y1 - b.y0));
    c.save();
    c.translate(w / 2 - ((b.x0 + b.x1) / 2) * s, h / 2 - ((b.y0 + b.y1) / 2) * s);
    c.scale(s, s);
    K.drawDish(c, it, Object.assign({ time: 0 }, opts));
    c.restore();
  }

  function drawMiniTopping(cv, dish, look, fit) {
    const { w, h } = sizeMini(cv);
    if (w < 2) return;
    const c = cv.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, w, h);
    const info = K.TOPPING_BY_ID[dish][look.type];
    const s = ((Math.min(w, h) * 0.42) / (info.r + 0.01)) * (fit || 1);
    c.save();
    c.translate(w / 2, h / 2 - (info.cy || 0) * s);
    c.scale(s, s);
    K.drawTopping(c, Object.assign({ x: 0, y: 0, rot: 0, seed: 7 }, look), 0, 1);
    c.restore();
  }

  function swatches(container, colors, get, set) {
    container.innerHTML = '';
    for (const [hex, name] of colors) {
      const b = document.createElement('button');
      b.className = 'swatch';
      b.style.setProperty('--c', hex);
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
    for (const it of items) {
      const b = document.createElement('button');
      b.className = 'look';
      b.dataset.value = it.id;
      b.setAttribute('aria-label', it.label);
      const cv = document.createElement('canvas');
      const span = document.createElement('span');
      span.textContent = it.label;
      b.append(cv, span);
      b.addEventListener('click', () => onPick(it.id));
      container.appendChild(b);
    }
  }

  function chips(container, items, onPick) {
    container.innerHTML = '';
    for (const it of items) {
      const b = document.createElement('button');
      b.className = 'chip';
      b.dataset.value = it.id;
      const dot = document.createElement('i');
      dot.style.background = it.color;
      b.append(dot, document.createTextNode(it.label));
      b.addEventListener('click', () => onPick(it.id));
      container.appendChild(b);
    }
  }

  function mark(container, value) {
    for (const b of container.children) {
      const on = b.dataset.value === String(value);
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  /** A pick that changes the dish (and can be undone). */
  const set = (key) => (v) => {
    if (item()[key] !== v) change((it) => (it[key] = v));
  };

  function buildControls() {
    // Dish buttons on the stage.
    const dishes = $('dishes');
    dishes.innerHTML = '';
    for (const d of K.DISHES) {
      const b = document.createElement('button');
      b.dataset.value = d.id;
      b.textContent = d.icon;
      b.title = d.label;
      b.setAttribute('aria-label', d.label);
      b.addEventListener('click', () => setDish(d.id));
      dishes.appendChild(b);
    }

    lookButtons($('crusts'), K.CRUSTS, set('crust'));
    lookButtons($('shapes'), K.SHAPES, set('shape'));
    // On a half-and-half pizza, sauce and cheese go on the half being chosen.
    const halfKey = (key) => (item().half && state.side === 'right' ? key + '2' : key);
    const setHalf = (key) => (v) => {
      const k = halfKey(key);
      if (item()[k] !== v) change((it) => (it[k] = v));
    };
    lookButtons($('sauces'), K.SAUCES, setHalf('sauce'));
    lookButtons($('cheeses'), K.CHEESES, setHalf('cheese'));
    lookButtons($('halves'), HALVES, (v) => {
      const half = v === 'half';
      if (!!item().half === half) return;
      change((it) => {
        it.half = half;
        if (half) {
          if (!it.sauce2) it.sauce2 = it.sauce === 'tomato' ? 'pesto' : 'tomato';
          if (!it.cheese2) it.cheese2 = it.cheese;
          state.side = 'right';
        }
      });
    });
    for (const b of $('sides').children) {
      b.addEventListener('click', () => {
        state.side = b.dataset.value;
        Sound.tick();
        refreshControls();
      });
    }
    lookButtons($('cuts'), CUTS, set('cut'));
    $('bake').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      bake();
    });
    const keys = $('letters');
    keys.innerHTML = '';
    for (const ch of LETTERS) {
      const b = document.createElement('button');
      b.className = 'key';
      b.dataset.value = ch;
      b.textContent = ch;
      b.setAttribute('aria-label', 'Letter ' + ch);
      b.addEventListener('click', () => {
        state.letter = ch;
        Sound.tick();
        refreshControls();
        save();
      });
      keys.appendChild(b);
    }
    chips($('inks'), K.INKS, (v) => {
      state.ink = v;
      Sound.tick();
      refreshControls();
      save();
    });

    swatches($('bowlColors'), BOWL_COLORS, () => item().bowl.color, (v) => change((it) => (it.bowl.color = v)));
    lookButtons($('bowlPatterns'), K.BOWL_PATTERNS, (v) => {
      if (item().bowl.pattern !== v) change((it) => (it.bowl.pattern = v));
    });
    lookButtons($('greens'), K.GREENS, set('greens'));
    lookButtons($('breads'), K.BREADS, set('bread'));
    $('toss').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      toss();
    });
    lookButtons($('dressings'), K.DRESSINGS, set('dressing'));

    lookButtons($('containers'), K.CONTAINERS, set('container'));
    swatches($('cupColors'), CUP_COLORS, () => item().cupColor, (v) => change((it) => {
      it.cupColor = v;
      it.container = 'cup'; // a cup color needs a cup
    }));
    lookButtons($('scoopCounts'), [1, 2, 3].map((n) => ({ id: String(n), label: n === 1 ? '1 scoop' : n + ' scoops' })), (v) => {
      const n = Number(v);
      if (item().scoops.length === n) return;
      change((it) => {
        while (it.scoops.length < n) it.scoops.push(MORE_FLAVORS[it.scoops.length] || 'vanilla');
        it.scoops.length = n;
      });
    });
    const rows = $('scoopRows');
    rows.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const g = document.createElement('div');
      g.className = 'group scoopRow';
      const h = document.createElement('h2');
      const box = document.createElement('div');
      box.className = 'chips';
      chips(box, K.FLAVORS, (v) => {
        if (item().scoops[i] !== v) change((it) => (it.scoops[i] = v));
      });
      g.append(h, box);
      rows.appendChild(g);
    }
    lookButtons($('dessertSauces'), K.DESSERT_SAUCES, set('sauce'));
    lookButtons($('dessertKinds'), K.DESSERT_KINDS, (v) => {
      if ((item().kind || 'gelato') === v) return;
      change((it) => (it.kind = v));
    });
    lookButtons($('cakeFlavors'), K.CAKE_FLAVORS, set('cake'));
    swatches($('frostings'), FROSTINGS, () => item().frosting, set('frosting'));
    lookButtons($('cannoliEnds'), K.CANNOLI_ENDS, set('ends'));
    lookButtons($('cookies'), K.COOKIES, set('cookie'));

    lookButtons($('drinks'), K.DRINKS, set('kind'));
    lookButtons($('shakeFlavors'), K.SHAKE_FLAVORS, set('flavor'));
    swatches($('mugColors'), MUG_COLORS, () => item().mug, set('mug'));
    swatches($('straws'), STRAWS, () => item().straw, set('straw'));
    $('straws').firstChild.classList.add('none');
    $('straws').firstChild.textContent = '✕';

    const prices = $('prices');
    prices.innerHTML = '';
    for (let n = 1; n <= 9; n++) {
      const b = document.createElement('button');
      b.className = 'key price';
      b.dataset.value = String(n);
      b.textContent = '$' + n;
      b.setAttribute('aria-label', n + (n === 1 ? ' dollar' : ' dollars'));
      b.addEventListener('click', () => {
        if (priceOf(item()) !== n) change((it) => (it.price = n));
      });
      prices.appendChild(b);
    }

    lookButtons($('toppingSizes'), TOPPING_SIZES, (v) => {
      state.toppingSize = v;
      Sound.tick();
      refreshControls();
      save();
    });

    // Typing a name: one undo step each time she starts typing.
    const input = $('nameInput');
    input.maxLength = NAME_MAX;
    let fresh = true;
    input.addEventListener('focus', () => {
      fresh = true;
    });
    input.addEventListener('input', () => {
      if (fresh) {
        remember();
        fresh = false;
      }
      item().name = input.value.slice(0, NAME_MAX);
      refreshName();
      save();
    });
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') input.blur();
    });
    input.addEventListener('change', () => Sound.tick());
  }

  /** The tabs and the topping buttons change with the dish. */
  function buildForDish() {
    buildTabs();
    lookButtons($('toppings'), K.TOPPINGS[state.dish], (v) => {
      state.topping[state.dish] = v;
      Sound.tick();
      refreshControls();
      save();
    });
    const noun = dishOf(state.dish).label.toLowerCase();
    $('toppingHint').textContent = `Tap the ${noun} to add. Drag to move.`;
    $('bake').hidden = state.dish !== 'pizza';
    $('nameLabel').textContent = `Name your ${noun}`;
    $('nameInput').placeholder = `Type a name for your ${noun}`;
  }

  function buildTabs() {
    const it = item();
    if (!tabShown(it, tab())) state.tabs[state.dish] = TABS[state.dish][0][0];
    const nav = $('tabs');
    nav.innerHTML = '';
    for (const [page, icon, label] of TABS[state.dish]) {
      if (!tabShown(it, page)) continue;
      const b = document.createElement('button');
      b.className = 'tab';
      b.setAttribute('role', 'tab');
      b.dataset.tab = page;
      const ti = document.createElement('span');
      ti.className = 'ti';
      ti.textContent = icon;
      b.append(ti, document.createTextNode(label));
      if (page === 'menu') {
        const n = document.createElement('span');
        n.className = 'count';
        n.id = 'menuCount';
        b.appendChild(n);
      }
      b.addEventListener('click', () => setTab(page));
      nav.appendChild(b);
    }
    const count = $('menuCount');
    if (count) count.textContent = state.menu.length ? state.menu.length : '';
  }

  function refreshName() {
    const it = item();
    const tag = $('nameTag');
    const named = !!it.name.trim();
    tag.textContent = named ? it.name : `✏️ Name your ${dishOf(it.dish).label.toLowerCase()}`;
    tag.classList.toggle('empty', !named);
  }

  function refreshControls() {
    const it = item();
    // Undo, New or the menu can switch a dessert to or from gelato.
    if (state.dish === 'dessert' && !!document.querySelector('.tab[data-tab="scoops"]') !== tabShown(it, 'scoops')) buildTabs();
    const page = tab();
    // Show the right page first, so its pictures can be measured.
    for (const b of document.querySelectorAll('.tab')) {
      const on = b.dataset.tab === page;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (const p of document.querySelectorAll('.page')) p.hidden = p.dataset.page !== page;
    mark($('dishes'), state.dish);

    const plain = Object.assign({}, it, { toppings: [] });
    const minis = (id, fn) => {
      for (const b of $(id).children) fn(b.querySelector('canvas'), b.dataset.value);
    };
    const with_ = (extra) => Object.assign({}, plain, extra);
    const noPlate = { plate: false };

    if (it.dish === 'pizza') {
      const right = it.half && state.side === 'right';
      mark($('crusts'), it.crust);
      mark($('shapes'), it.shape);
      mark($('sauces'), right ? it.sauce2 : it.sauce);
      mark($('cheeses'), right ? it.cheese2 : it.cheese);
      mark($('halves'), it.half ? 'half' : 'whole');
      mark($('sides'), state.side);
      mark($('cuts'), it.cut || 'none');
      $('sides').hidden = !it.half;
      $('sauceLabel').textContent = it.half ? (right ? 'Sauce on the right half' : 'Sauce on the left half') : 'Sauce';
      $('cheeseLabel').textContent = it.half ? (right ? 'Cheese on the right half' : 'Cheese on the left half') : 'Cheese';
      const calzone = it.shape === 'calzone';
      $('cutGroup').classList.toggle('dim', calzone);
      $('bake').disabled = !!baking;
      $('bake').textContent = it.baked ? '🔥 Bake it again' : '🔥 Into the oven!';
      $('bakeHint').textContent = it.baked
        ? (calzone ? 'Baked! Golden and toasty.' : 'Baked! The cheese is all bubbly.')
        : 'Bake it until it is golden and the cheese is bubbly.';
      if (page === 'crust') {
        minis('crusts', (cv, v) => drawMini(cv, with_({ crust: v, cut: 'none' }), noPlate));
        minis('shapes', (cv, v) => drawMini(cv, with_({ shape: v, cut: 'none' }), noPlate));
      }
      if (page === 'sauce') {
        const one = with_({ half: false, cut: 'none' });
        minis('sauces', (cv, v) => drawMini(cv, Object.assign({}, one, { sauce: v, cheese: 'none', shape: 'round' }), noPlate));
        minis('cheeses', (cv, v) => drawMini(cv, Object.assign({}, one, { cheese: v, shape: 'round', sauce: right ? it.sauce2 : it.sauce }), noPlate));
        minis('halves', (cv, v) => drawMini(cv, with_({
          half: v === 'half', shape: 'round', cut: 'none',
          sauce2: it.sauce2 || (it.sauce === 'tomato' ? 'pesto' : 'tomato'), cheese2: it.cheese2 || it.cheese,
        }), noPlate));
      }
      if (page === 'oven') minis('cuts', (cv, v) => drawMini(cv, Object.assign({}, it, { cut: v, shape: calzone ? 'round' : it.shape }), noPlate));
    } else if (it.dish === 'salad') {
      mark($('bowlColors'), it.bowl.color);
      mark($('bowlPatterns'), it.bowl.pattern);
      mark($('greens'), it.greens);
      mark($('dressings'), it.dressing);
      mark($('breads'), it.bread || 'none');
      if (page === 'bowl') {
        minis('bowlPatterns', (cv, v) => drawMini(cv, with_({ bread: 'none', bowl: Object.assign({}, it.bowl, { pattern: v }) })));
        minis('breads', (cv, v) => drawMini(cv, with_({ bread: v })));
      }
      if (page === 'greens') {
        minis('greens', (cv, v) => drawMini(cv, with_({ greens: v, dressing: 'none' })));
        minis('dressings', (cv, v) => drawMini(cv, with_({ dressing: v })));
      }
    } else if (it.dish === 'drink') {
      mark($('drinks'), it.kind);
      mark($('shakeFlavors'), it.flavor);
      mark($('mugColors'), it.mug);
      mark($('straws'), it.straw);
      $('shakeGroup').hidden = it.kind !== 'milkshake';
      $('mugGroup').hidden = it.kind !== 'cocoa';
      if (page === 'drink') {
        minis('drinks', (cv, v) => drawMini(cv, with_({ kind: v })));
        minis('shakeFlavors', (cv, v) => drawMini(cv, with_({ flavor: v })));
      }
    } else {
      const kind = it.kind || 'gelato';
      mark($('dessertKinds'), kind);
      mark($('cakeFlavors'), it.cake);
      mark($('frostings'), it.frosting);
      mark($('cannoliEnds'), it.ends);
      mark($('cookies'), it.cookie);
      $('gelatoGroup').hidden = kind !== 'gelato';
      $('cakeGroup').hidden = kind !== 'cake';
      $('cannoliGroup').hidden = kind !== 'cannoli';
      $('cookieGroup').hidden = kind !== 'cookie';
      if (page === 'cone') {
        minis('dessertKinds', (cv, v) => drawMini(cv, with_({ kind: v })));
        if (kind === 'cake') minis('cakeFlavors', (cv, v) => drawMini(cv, with_({ cake: v })));
        if (kind === 'cannoli') minis('cannoliEnds', (cv, v) => drawMini(cv, with_({ ends: v })));
        if (kind === 'cookie') minis('cookies', (cv, v) => drawMini(cv, with_({ cookie: v })));
      }
      mark($('containers'), it.container);
      mark($('cupColors'), it.cupColor);
      mark($('scoopCounts'), String(it.scoops.length));
      mark($('dessertSauces'), it.sauce);
      $('cupColorGroup').classList.toggle('dim', it.container !== 'cup');
      const rows = $('scoopRows').children;
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        row.hidden = i >= it.scoops.length;
        // Top scoop first, the way they are stacked.
        row.style.order = String(-i);
        row.querySelector('h2').textContent = (SCOOP_NAMES[it.scoops.length - 1] || [])[i] || '';
        mark(row.querySelector('.chips'), it.scoops[i]);
      }
      if (page === 'cone') minis('containers', (cv, v) => drawMini(cv, with_({ container: v })));
      if (page === 'scoops') {
        minis('scoopCounts', (cv, v) => {
          const n = Number(v);
          const sc = it.scoops.slice(0, n);
          while (sc.length < n) sc.push(MORE_FLAVORS[sc.length]);
          drawMini(cv, with_({ scoops: sc, sauce: 'none' }));
        });
        minis('dessertSauces', (cv, v) => drawMini(cv, with_({ sauce: v, scoops: it.scoops.slice(-1) })));
      }
    }

    const toppingType = state.topping[state.dish];
    const lettering = state.dish === 'pizza' && toppingType === 'letter';
    $('letterGroup').hidden = !lettering;
    $('inkGroup').hidden = !lettering;
    mark($('letters'), state.letter);
    mark($('inks'), state.ink);
    mark($('toppings'), toppingType);
    mark($('toppingSizes'), state.toppingSize);
    if (page === 'toppings') {
      const look = (type) => ({ type, ch: state.letter, ink: state.ink });
      minis('toppings', (cv, v) => drawMiniTopping(cv, state.dish, look(v)));
      minis('toppingSizes', (cv, v) => drawMiniTopping(cv, state.dish, look(toppingType), sizeValue(v) / 1.45));
    }

    mark($('prices'), String(priceOf(it)));
    const input = $('nameInput');
    if (document.activeElement !== input && input.value !== it.name) input.value = it.name;
    refreshName();

    const soundBtn = $('sound');
    soundBtn.textContent = state.sound ? '🔈 Sound on' : '🔇 Sound off';
    soundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
    const count = $('menuCount');
    if (count) count.textContent = state.menu.length ? state.menu.length : '';
  }

  function setTab(page) {
    state.tabs[state.dish] = page;
    refreshControls();
    if (page === 'menu') renderMenu();
    $('panel').scrollTop = 0;
    save();
  }

  function setDish(dish) {
    if (state.dish === dish) return;
    state.dish = dish;
    Sound.tick();
    buildForDish();
    layout();
    hopStart = clock;
    refreshControls();
    if (tab() === 'menu') renderMenu();
    updateUndo();
    $('panel').scrollTop = 0;
    save();
  }

  // ---------- the menu ----------

  function renderMenu() {
    renderTicket();
    renderMeals();
    const el = $('menu');
    el.innerHTML = '';
    $('menuHint').textContent = state.menu.length
      ? 'Tap one to make it again.'
      : 'Your menu is empty. Press ⭐ Save to put something on it.';
    for (const d of K.DISHES) {
      const list = state.menu.filter((m) => m.dish === d.id);
      if (!list.length) continue;
      const sec = document.createElement('section');
      sec.className = 'menuSection';
      const h = document.createElement('h3');
      h.textContent = `${d.icon} ${d.many}`;
      const grid = document.createElement('div');
      grid.className = 'menuGrid';
      for (const it of list) grid.appendChild(menuCard(it));
      sec.append(h, grid);
      el.appendChild(sec);
    }
  }

  function menuCard(m) {
    const card = document.createElement('div');
    card.className = 'menuItem';
    const open = document.createElement('button');
    open.className = 'menuOpen';
    const named = !!(m.name || '').trim();
    open.setAttribute('aria-label', 'Make ' + (named ? m.name : 'this ' + plainName(m).toLowerCase()) + ' again');
    const cv = document.createElement('canvas');
    const label = document.createElement('span');
    label.className = 'menuName' + (named ? '' : ' empty');
    label.textContent = named ? m.name : plainName(m);
    const price = document.createElement('span');
    price.className = 'menuPrice';
    price.textContent = '$' + priceOf(m);
    open.append(cv, label, price);
    open.addEventListener('click', () => {
      endServe();
      const dish = m.dish;
      if (state.dish !== dish) {
        state.tabs[dish] = 'menu';
        setDish(dish);
      }
      change(() => {
        const it = copy(m);
        for (const t of it.toppings) t.born = -10;
        state.items[dish] = it;
      });
      hopStart = clock;
      toast(named ? `Here is ${m.name}!` : 'Here it is!');
    });
    const del = document.createElement('button');
    del.className = 'menuDel';
    del.textContent = '✕';
    del.setAttribute('aria-label', 'Take off the menu');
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
      const i = state.menu.indexOf(m);
      if (i >= 0) state.menu.splice(i, 1);
      cleanOrder();
      save();
      refreshControls();
      renderMenu();
    });
    const add = document.createElement('button');
    add.className = 'menuAdd';
    add.textContent = '➕';
    add.setAttribute('aria-label', 'Order ' + (named ? m.name : 'this ' + plainName(m).toLowerCase()));
    add.addEventListener('click', () => {
      bump(add);
      orderOne(m.id);
    });
    card.append(open, del, add);
    requestAnimationFrame(() => drawMini(cv, m));
    return card;
  }

  // ---------- the restaurant: an order ticket, the table, and meals ----------

  const menuById = (id) => state.menu.find((m) => m.id === id);
  let serving = false;

  function cleanOrder() {
    state.order = state.order.filter(menuById);
  }

  function orderOne(id) {
    cleanOrder();
    if (state.order.length >= MAX_ORDER) {
      toast('The table is full! Serve it first.');
      return;
    }
    state.order.push(id);
    Sound.tick();
    save();
    renderTicket();
    const m = menuById(id);
    toast(m && m.name.trim() ? `One ${m.name}, coming up!` : 'Coming up!');
  }

  function unorderOne(id) {
    const i = state.order.lastIndexOf(id);
    if (i < 0) return;
    state.order.splice(i, 1);
    Sound.tick();
    save();
    renderTicket();
  }

  /** The order, grouped: [{ m, n }] in the order they were first ordered. */
  function orderLines(order) {
    const lines = [];
    for (const id of order) {
      const m = menuById(id);
      if (!m) continue;
      const line = lines.find((l) => l.m === m);
      if (line) line.n++;
      else lines.push({ m, n: 1 });
    }
    return lines;
  }
  const orderTotal = (order) => orderLines(order).reduce((sum, l) => sum + l.n * priceOf(l.m), 0);
  const nameOf = (m) => (m.name || '').trim() || plainName(m);

  function renderTicket() {
    cleanOrder();
    const el = $('ticket');
    el.innerHTML = '';
    const h = document.createElement('h3');
    h.textContent = '🧾 Order';
    el.appendChild(h);
    const lines = orderLines(state.order);
    if (!lines.length) {
      const p = document.createElement('p');
      p.className = 'ticketEmpty';
      p.textContent = state.menu.length ? 'Tap ➕ on a dish to order it.' : 'Save some dishes to the menu, then order them here.';
      el.appendChild(p);
    }
    for (const { m, n } of lines) {
      const row = document.createElement('div');
      row.className = 'ticketLine';
      const minus = document.createElement('button');
      minus.className = 'qty';
      minus.textContent = '−';
      minus.setAttribute('aria-label', 'One less ' + nameOf(m));
      minus.addEventListener('click', () => unorderOne(m.id));
      const what = document.createElement('span');
      what.className = 'what';
      what.textContent = `${dishOf(m.dish).icon} ${n > 1 ? n + ' × ' : ''}${nameOf(m)}`;
      const plus = document.createElement('button');
      plus.className = 'qty';
      plus.textContent = '+';
      plus.setAttribute('aria-label', 'One more ' + nameOf(m));
      plus.addEventListener('click', () => orderOne(m.id));
      const cost = document.createElement('span');
      cost.className = 'cost';
      cost.textContent = '$' + n * priceOf(m);
      row.append(minus, what, plus, cost);
      el.appendChild(row);
    }
    if (lines.length) {
      const total = document.createElement('div');
      total.className = 'ticketTotal';
      total.innerHTML = '<span>Total</span>';
      const t = document.createElement('span');
      t.textContent = '$' + orderTotal(state.order);
      total.appendChild(t);
      el.appendChild(total);

      const acts = document.createElement('div');
      acts.className = 'ticketActs';
      const serve = document.createElement('button');
      serve.className = 'bake';
      serve.textContent = '🍽️ Serve it!';
      serve.addEventListener('click', () => startServe());
      const clear = document.createElement('button');
      clear.className = 'plain';
      clear.textContent = 'Clear';
      clear.addEventListener('click', () => {
        state.order = [];
        endServe();
        Sound.undo();
        save();
        renderTicket();
      });
      acts.append(serve, clear);
      el.appendChild(acts);

      const keep = document.createElement('div');
      keep.className = 'ticketKeep';
      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'words';
      input.id = 'mealName';
      input.maxLength = NAME_MAX;
      input.placeholder = 'Name this meal';
      input.autocomplete = 'off';
      input.setAttribute('aria-label', 'Name this meal');
      const keepBtn = document.createElement('button');
      keepBtn.className = 'plain';
      keepBtn.textContent = '⭐ Save meal';
      keepBtn.addEventListener('click', () => {
        if (state.meals.length >= MAX_MEALS) {
          toast('There are lots of meals! Take one off first.');
          return;
        }
        const name = input.value.trim().slice(0, NAME_MAX) || pick(MEAL_NAMES);
        state.meals.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, order: state.order.slice() });
        Sound.chime();
        toast(`${name} is saved!`);
        save();
        renderMenu();
      });
      keep.append(input, keepBtn);
      el.appendChild(keep);
    }
  }

  function renderMeals() {
    const el = $('meals');
    el.innerHTML = '';
    for (const meal of state.meals) meal.order = meal.order.filter(menuById);
    if (!state.meals.length) return;
    const h = document.createElement('h3');
    h.textContent = '🍽️ Meals';
    el.appendChild(h);
    for (const meal of state.meals) {
      const card = document.createElement('div');
      card.className = 'menuItem mealItem';
      const open = document.createElement('button');
      open.className = 'menuOpen mealOpen';
      open.setAttribute('aria-label', 'Order ' + meal.name);
      const name = document.createElement('span');
      name.className = 'menuName';
      name.textContent = meal.name;
      const what = document.createElement('span');
      what.className = 'mealWhat';
      what.textContent = meal.order.length ? meal.order.map((id) => dishOf(menuById(id).dish).icon).join('') : 'Empty';
      const price = document.createElement('span');
      price.className = 'menuPrice';
      price.textContent = '$' + orderTotal(meal.order);
      open.append(name, what, price);
      open.addEventListener('click', () => {
        if (!meal.order.length) return;
        state.order = meal.order.slice(0, MAX_ORDER);
        Sound.tick();
        save();
        renderTicket();
        startServe();
      });
      const del = document.createElement('button');
      del.className = 'menuDel';
      del.textContent = '✕';
      del.setAttribute('aria-label', 'Take off ' + meal.name);
      let armed = 0;
      del.addEventListener('click', () => {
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
        state.meals = state.meals.filter((x) => x !== meal);
        save();
        renderMeals();
      });
      card.append(open, del);
      el.appendChild(card);
    }
  }

  function startServe() {
    cleanOrder();
    if (!state.order.length) return;
    serving = { t0: clock };
    $('stageWrap').classList.add('serving');
    Sound.chime();
    toast(pick(['Dinner is served! 🍽️', 'Enjoy your meal! 😋', 'Here you go! 🍽️']));
  }

  function endServe() {
    if (!serving) return;
    serving = false;
    $('stageWrap').classList.remove('serving');
    hopStart = clock;
  }

  /** The order, laid out on a checked tablecloth. */
  function drawTable() {
    const lines = orderLines(state.order);
    const plates = [];
    for (const l of lines) for (let i = 0; i < l.n; i++) plates.push(l.m);
    if (!plates.length) {
      endServe();
      return;
    }
    // The tablecloth.
    const top = 60;
    const bottom = 12;
    const x0 = 10;
    const x1 = W - 10;
    const y1 = H - bottom;
    ctx.save();
    ctx.fillStyle = 'rgba(80,40,20,0.18)';
    ctx.beginPath();
    ctx.roundRect(x0 + 3, top + 5, x1 - x0, y1 - top, 22);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x0, top, x1 - x0, y1 - top, 22);
    ctx.fillStyle = '#fffaf2';
    ctx.fill();
    ctx.clip();
    const sq = 26;
    ctx.fillStyle = 'rgba(228,87,46,0.28)';
    for (let x = x0; x < x1; x += sq * 2) ctx.fillRect(x, top, sq, y1 - top);
    for (let y = top; y < y1; y += sq * 2) ctx.fillRect(x0, y, x1 - x0, sq);
    ctx.restore();

    // A grid of places, as big as they can be.
    const n = plates.length;
    const aw = x1 - x0 - 16;
    const ah = y1 - top - 16 - 44; // room for the total
    let best = { cols: 1, size: 0 };
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const size = Math.min(aw / cols, ah / rows);
      if (size > best.size) best = { cols, size };
    }
    const cols = best.cols;
    const rows = Math.ceil(n / cols);
    const cw = aw / cols;
    const ch = ah / rows;
    const font = Math.max(10, Math.min(15, ch * 0.09));
    const age = clock - serving.t0;
    for (let i = 0; i < n; i++) {
      const m = plates[i];
      const r = Math.floor(i / cols);
      const inRow = r === rows - 1 ? n - r * cols : cols;
      const c = i % cols;
      const cx = x0 + 8 + (aw - inRow * cw) / 2 + (c + 0.5) * cw;
      const cy = top + 8 + (r + 0.5) * ch;
      // Each place arrives in turn.
      const k = Math.max(0, Math.min(1, (age - i * 0.12) / 0.35));
      if (k <= 0) continue;
      const pop = k < 1 ? Math.sin(k * Math.PI) * 0.15 + k : 1;
      const b = K.BOUNDS[m.dish];
      const room = ch - font * 1.6;
      const s = Math.min((cw * 0.86) / (b.x1 - b.x0), (room * 0.9) / (b.y1 - b.y0)) * pop;
      ctx.save();
      ctx.translate(cx, cy - font * 0.8);
      ctx.translate(-((b.x0 + b.x1) / 2) * s, -((b.y0 + b.y1) / 2) * s);
      ctx.scale(s, s);
      K.drawDish(ctx, m, { time: clock });
      ctx.restore();
      ctx.globalAlpha = k;
      const label = nameOf(m);
      ctx.font = `700 ${font}px system-ui, sans-serif`;
      const fits = ctx.measureText(label).width;
      if (fits > cw - 18) ctx.font = `700 ${Math.max(8, (font * (cw - 18)) / fits)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = Math.min(cw - 6, ctx.measureText(label).width + 14);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.roundRect(cx - tw / 2, cy + ch / 2 - font * 1.55, tw, font * 1.4, font * 0.7);
      ctx.fill();
      ctx.fillStyle = '#4a2a1f';
      ctx.fillText(label, cx, cy + ch / 2 - font * 0.85, cw - 14);
      ctx.globalAlpha = 1;
    }
    // The bill.
    const total = `🧾 Total: $${orderTotal(state.order)}`;
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(total).width + 24;
    ctx.fillStyle = '#4a2a1f';
    ctx.beginPath();
    ctx.roundRect(W / 2 - tw / 2, y1 - 38, tw, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(total, W / 2, y1 - 24);
  }

  function saveToMenu() {
    const it = item();
    const c = copy(it);
    for (const t of c.toppings) delete t.born;
    const i = it.id ? state.menu.findIndex((m) => m.id === it.id) : -1;
    const named = it.name.trim();
    if (i >= 0) {
      state.menu[i] = c;
      toast(named ? `${named} is updated on the menu!` : 'Updated on the menu!');
    } else {
      if (state.menu.length >= MAX_MENU) {
        toast('The menu is full. Take one off first.');
        return;
      }
      it.id = c.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      state.menu.unshift(c);
      toast(named ? `${named} is on the menu!` : 'It is on the menu!');
    }
    save();
    hopStart = clock;
    bump($('save'));
    const menuTab = document.querySelector('.tab[data-tab="menu"]');
    if (menuTab) bump(menuTab);
    refreshControls();
    if (tab() === 'menu') renderMenu();
    Sound.chime();
  }

  // ---------- start ----------

  function init() {
    buildControls();
    buildForDish();
    $('undo').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      undo();
    });
    $('newDish').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      change(() => (state.items[state.dish] = freshItem(state.dish)));
      hopStart = clock;
    });
    $('save').addEventListener('click', saveToMenu);
    $('backToKitchen').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      Sound.tick();
      endServe();
    });
    $('nameTag').addEventListener('click', () => {
      setTab('name');
      $('nameInput').focus();
    });
    $('randomName').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      change((it) => (it.name = makeName(it)));
      hopStart = clock;
    });
    $('sound').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      state.sound = !state.sound;
      if (state.sound) Sound.chime();
      refreshControls();
      save();
    });
    $('clearToppings').addEventListener('click', () => {
      if (item().toppings.length) change((it) => (it.toppings = []));
    });
    document.addEventListener('touchstart', () => {}, { passive: true }); // :active on iPhone

    resize();
    refreshControls();
    if (tab() === 'menu') renderMenu();
    updateUndo();

    const onResize = () => {
      resize();
      refreshControls();
      if (tab() === 'menu') renderMenu();
    };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(canvas.parentElement);
    else window.addEventListener('resize', onResize);

    requestAnimationFrame((t) => {
      last = t;
      requestAnimationFrame(frame);
    });
  }

  init();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();

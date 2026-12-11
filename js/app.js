(function () {
  'use strict';

  const K = window.Sushi;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const byId = (list, id) => list.find((x) => x.id === id) || list[0];

  // ---------- choices ----------

  const PLATE_COLORS = [
    ['#f4f1ea', 'White'], ['#2b2b2b', 'Black'], ['#b8322a', 'Red'], ['#2f5f8f', 'Blue'],
    ['#a9c9b0', 'Pale green'], ['#f4c2c9', 'Pink'], ['#f2d27a', 'Yellow'], ['#8a5a3a', 'Brown'],
  ];
  const BOWL_COLORS = [
    ['#9b2a22', 'Red'], ['#2b2b2b', 'Black'], ['#2f4f6f', 'Blue'], ['#f4f1ea', 'White'],
    ['#a9c9b0', 'Pale green'], ['#f4c2c9', 'Pink'], ['#f2d27a', 'Yellow'], ['#5c8a6a', 'Green'],
  ];

  const TOPPING_SIZES = [
    { id: 'small', label: 'Small', value: 0.75 },
    { id: 'medium', label: 'Medium', value: 1 },
    { id: 'big', label: 'Big', value: 1.45 },
  ];
  const sizeValue = (id) => byId(TOPPING_SIZES, id).value;

  const nums = (a, b) => {
    const out = [];
    for (let n = a; n <= b; n++) out.push({ id: String(n), label: String(n) });
    return out;
  };
  const isKind = (...kinds) => (it) => kinds.includes(it.kind);

  /*
   * What can be picked for each dish, page by page. A group is one row of
   * choices:
   *   look: buttons with a little picture (key, list)
   *   swatch: colors (key, list of [hex, name])
   *   multi: pick several, up to max (key is a list)
   *   count: how many (key is a list, filled from fill)
   *   pieceSel: which piece is being picked (key is a list)
   *   pieceLook: what that piece is (key is a list)
   * show(it) hides a group when it does not apply. mini(v) says how its
   * pictures differ from the dish.
   */
  const PLATE_PAGE = ['plate', '🍽️', 'Plate', [
    { type: 'look', label: 'Serve it on', key: 'plate', list: K.PLATES, mini: (v) => ({ plate: v, toppings: [] }) },
    { type: 'swatch', label: 'Plate color', key: 'plateColor', list: PLATE_COLORS, show: (it) => K.COLORED_PLATES.includes(it.plate) },
  ]];

  const PAGES = {
    nigiri: [
      PLATE_PAGE,
      ['fish', '🐟', 'Fish', [
        { type: 'count', label: 'How many pieces?', key: 'pieces', max: 4, fill: ['salmon', 'tuna', 'yellowtail', 'shrimp'], noun: 'piece' },
        { type: 'pieceSel', key: 'pieces' },
        { type: 'pieceLook', key: 'pieces', list: K.FISH, zoom: { x0: -0.42, x1: 0.46, y0: -0.12, y1: 0.36 } },
      ]],
    ],
    maki: [
      PLATE_PAGE,
      ['roll', '🍥', 'Roll', [
        { type: 'look', label: 'Roll', key: 'roll', list: K.ROLLS },
        { type: 'look', label: 'Outside', key: 'coating', list: K.COATINGS, show: (it) => it.roll === 'ura' },
        { type: 'look', label: 'How many pieces?', key: 'count', list: [{ id: '4', label: '4' }, { id: '6', label: '6' }, { id: '8', label: '8' }] },
        { type: 'look', label: 'Sauce on top', key: 'sauce', list: K.MAKI_SAUCES },
      ]],
      ['filling', '🥒', 'Filling', [
        { type: 'multi', label: 'Pick up to 3 fillings', key: 'fillings', list: K.FILLINGS, max: 3 },
      ]],
    ],
    appetizer: [
      PLATE_PAGE,
      ['food', '🥟', 'Appetizer', [
        { type: 'look', label: 'Pick an appetizer', key: 'kind', list: K.APPETIZERS },
        { type: 'look', label: 'How many?', key: 'count', list: nums(3, 6), show: isKind('gyoza') },
        { type: 'look', label: 'Cooked', key: 'style', list: K.GYOZA_STYLES, show: isKind('gyoza') },
        { type: 'multi', label: 'Pick the tempura', key: 'tempura', list: K.TEMPURA, max: 5, show: isKind('tempura') },
        { type: 'swatch', label: 'Bowl color', key: 'bowlColor', list: BOWL_COLORS, show: isKind('edamame', 'miso', 'seaweed') },
      ]],
    ],
    dessert: [
      PLATE_PAGE,
      ['sweet', '🍡', 'Dessert', [
        { type: 'look', label: 'Pick a dessert', key: 'kind', list: K.DESSERTS },
        { type: 'count', label: 'How many scoops?', key: 'scoops', max: 3, fill: ['greentea', 'redbean', 'blacksesame'], noun: 'scoop', show: isKind('icecream') },
        { type: 'pieceSel', key: 'scoops', show: isKind('icecream') },
        { type: 'pieceLook', key: 'scoops', list: K.ICE_FLAVORS, show: isKind('icecream'), zoom: { x0: -0.42, x1: 0.42, y0: -0.18, y1: 0.42 } },
        { type: 'swatch', label: 'Bowl color', key: 'bowlColor', list: BOWL_COLORS, show: isKind('icecream') },
        { type: 'look', label: 'Season', key: 'season', list: K.SEASONS, show: isKind('fruit') },
        { type: 'count', label: 'How many?', key: 'mochi', max: 4, fill: ['strawberry', 'greentea', 'vanilla', 'mango'], noun: 'mochi', show: isKind('mochi') },
        { type: 'pieceSel', key: 'mochi', show: isKind('mochi') },
        { type: 'pieceLook', key: 'mochi', list: K.MOCHI_FLAVORS, show: isKind('mochi'), zoom: { x0: -0.36, x1: 0.36, y0: -0.06, y1: 0.36 } },
        { type: 'look', label: 'Dango', key: 'dango', list: K.DANGO, show: isKind('dango') },
        { type: 'look', label: 'How many sticks?', key: 'skewers', list: nums(1, 3), show: isKind('dango') },
        { type: 'look', label: 'Picture on top', key: 'stamp', list: K.STAMPS, show: isKind('dorayaki') },
        { type: 'look', label: 'Filling', key: 'filling', list: K.TAIYAKI_FILLINGS, show: isKind('taiyaki') },
        { type: 'look', label: 'Sauce', key: 'sauce', list: K.DESSERT_SAUCES, show: isKind('tempuraice') },
      ]],
    ],
    drink: [
      ['drink', '🍵', 'Drink', [
        { type: 'look', label: 'Pick a drink', key: 'kind', list: K.DRINKS },
        { type: 'swatch', label: 'Cup color', key: 'cupColor', list: BOWL_COLORS, show: isKind('greentea', 'matcha') },
        { type: 'look', label: 'Flavor', key: 'ramune', list: K.RAMUNE, show: isKind('ramune') },
      ]],
    ],
  };

  // The tabs for each dish: [page, icon, label].
  const TABS = {};
  for (const d of K.DISHES) {
    TABS[d.id] = PAGES[d.id].map(([page, icon, label]) => [page, icon, label])
      .concat([['toppings', '🌸', 'Extras'], ['name', '🏷️', 'Name'], ['menu', '📜', 'Menu']]);
  }
  const FIRST_GARNISH = { nigiri: 'wasabi', maki: 'ginger', appetizer: 'shiso', dessert: 'sakura', drink: 'lemon' };

  const PRICES = { nigiri: 4, maki: 6, appetizer: 5, dessert: 4, drink: 2 };
  const priceOf = (it) => it.price || PRICES[it.dish] || 1;
  const MAX_ORDER = 12;
  const MAX_MEALS = 30;
  const MEAL_NAMES = ['Birthday Dinner', 'Family Feast', 'Picnic Lunch', 'Sushi Party', 'Sunday Supper', 'Fancy Dinner', 'Moon Viewing', 'Cherry Blossom Lunch'];

  const MAX_TOPPINGS = 120;
  const MAX_MENU = 60;
  const NAME_MAX = 30;
  const STORE_KEY = 'sushiya.v1';

  const newSeed = () => (Math.random() * 1e9) | 0;
  const copy = (o) => JSON.parse(JSON.stringify(o));
  const dishOf = (id) => byId(K.DISHES, id);

  function freshItem(dish) {
    const base = { dish, toppings: [], name: '', seed: newSeed() };
    const plate = { plate: 'round', plateColor: '#f4f1ea' };
    if (dish === 'nigiri') return Object.assign(base, plate, { pieces: ['salmon', 'salmon'] });
    if (dish === 'maki') {
      return Object.assign(base, plate, { plate: 'long', roll: 'hoso', coating: 'sesame', sauce: 'none', count: '6', fillings: ['cucumber'] });
    }
    if (dish === 'appetizer') {
      return Object.assign(base, plate, { kind: 'gyoza', count: '5', style: 'fried', tempura: ['shrimp', 'sweetpotato', 'pepper'], bowlColor: '#9b2a22' });
    }
    if (dish === 'dessert') {
      return Object.assign(base, plate, {
        kind: 'icecream', scoops: ['greentea'], bowlColor: '#2f4f6f', season: 'spring', mochi: ['strawberry', 'greentea', 'vanilla'],
        dango: 'hanami', skewers: '2', stamp: 'smile', filling: 'redbean', sauce: 'chocolate',
      });
    }
    return Object.assign(base, { kind: 'greentea', cupColor: '#5c8a6a', ramune: 'original' });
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
    dish: K.DISHES.some((d) => d.id === saved.dish) ? saved.dish : 'nigiri',
    items: {},
    menu: Array.isArray(saved.menu) ? saved.menu.filter((m) => m && TABS[m.dish]) : [],
    tabs: Object.assign({}, saved.tabs),
    topping: Object.assign({}, FIRST_GARNISH, saved.topping),
    toppingSize: saved.toppingSize || 'medium',
    order: Array.isArray(saved.order) ? saved.order.filter((x) => typeof x === 'string') : [], // menu ids
    meals: Array.isArray(saved.meals) ? saved.meals.filter((m) => m && Array.isArray(m.order)) : [],
    piece: 0, // which piece (of nigiri, scoops or mochi) is being picked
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

  const history = {};
  for (const d of K.DISHES) history[d.id] = [];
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
    K.drawDish(ctx, item(), { time: clock, toppingScale: popScale });
    ctx.restore();

    requestAnimationFrame(frame);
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

  // Garnishes that land at any angle, and ones that only tip a little.
  const TILTED = ['wasabi', 'ginger', 'shiso', 'lemon', 'sesame', 'onion', 'sakura', 'maple', 'kiku'];
  const TIPPED = ['baran', 'chopsticks', 'heart', 'star'];

  function placeTopping(u) {
    if (item().toppings.length >= MAX_TOPPINGS) {
      toast("There's no room for any more!");
      return;
    }
    const dish = state.dish;
    const type = state.topping[dish];
    const spin = TILTED.includes(type) ? Math.random() * Math.PI * 2 : TIPPED.includes(type) ? (Math.random() - 0.5) * 0.6 : 0;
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
      it.toppings.push(t);
    }, true);
    Sound.pop(dish, type);
  }

  let drag = null;

  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    if (serving) return;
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
    'Moonlight', 'Lucky', 'Merry', 'Snuggly', 'Bouncy', 'Twinkly', 'Giggly', 'Fancy', 'Magic', 'Sweet', 'Ocean', 'Blossom'];

  function makeName(it) {
    let main = '';
    let noun;
    const kind = it.kind;
    if (it.dish === 'nigiri') {
      const kinds = new Set(it.pieces);
      main = kinds.size > 2 ? 'Rainbow' : byId(K.FISH, it.pieces[0]).label;
      noun = pick(['Nigiri', 'Sushi', 'Nigiri']);
    } else if (it.dish === 'maki') {
      main = byId(K.FILLINGS, it.fillings[0]).label.replace(' tempura', '');
      noun = { hoso: 'Maki', ura: pick(['Roll', 'Dragon Roll', 'Roll']), futo: 'Big Roll' }[it.roll] || 'Roll';
    } else if (it.dish === 'appetizer') {
      if (kind === 'tempura') main = byId(K.TEMPURA, it.tempura[0]).label;
      noun = byId(K.APPETIZERS, kind).label;
      if (kind === 'tempura') noun = 'Tempura';
    } else if (it.dish === 'dessert') {
      if (kind === 'icecream') {
        main = byId(K.ICE_FLAVORS, it.scoops[it.scoops.length - 1]).label;
        noun = 'Ice Cream';
      } else if (kind === 'mochi') {
        main = byId(K.MOCHI_FLAVORS, it.mochi[0]).label;
        noun = 'Mochi';
      } else if (kind === 'fruit') {
        main = byId(K.SEASONS, it.season).label;
        noun = 'Fruit';
      } else if (kind === 'taiyaki') {
        main = byId(K.TAIYAKI_FILLINGS, it.filling).label.replace(' cream', '');
        noun = 'Taiyaki';
      } else if (kind === 'tempuraice') {
        noun = 'Tempura Ice Cream';
      } else {
        noun = byId(K.DESSERTS, kind).label;
      }
    } else {
      if (kind === 'ramune') main = byId(K.RAMUNE, it.ramune).label;
      noun = kind === 'ramune' ? 'Ramune' : byId(K.DRINKS, kind).label.replace('Iced ', '');
    }
    const core = main ? `${main} ${noun}` : noun;
    for (let i = 0; i < 6; i++) {
      const name = `${pick(ADJECTIVES)} ${core}`;
      if (name !== it.name && name.length <= NAME_MAX) return name;
    }
    return core.slice(0, NAME_MAX);
  }

  function plainName(it) {
    if (it.dish === 'appetizer') return byId(K.APPETIZERS, it.kind).label;
    if (it.dish === 'dessert') return byId(K.DESSERTS, it.kind).label;
    if (it.dish === 'drink') return byId(K.DRINKS, it.kind).label;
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
    const b = (opts && opts.bounds) || K.BOUNDS[it.dish];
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

  // ---------- building the pages of choices ----------

  const PIECE_NOUN = { pieces: 'piece', scoops: 'scoop', mochi: 'mochi' };
  const PIECE_WHAT = { pieces: 'Fish', scoops: 'Flavor', mochi: 'Flavor' };
  const plural = (n, noun) => `${n} ${n === 1 || noun === 'mochi' ? noun : noun + 's'}`;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  let built = []; // { g, page, el, box, h }

  function fillGroup(g, box) {
    const key = g.key;
    if (g.type === 'look') {
      lookButtons(box, g.list, (v) => {
        if (item()[key] === v) return;
        if (key === 'kind') state.piece = 0;
        change((it) => (it[key] = v));
      });
    } else if (g.type === 'swatch') {
      swatches(box, g.list, () => item()[key], set(key));
    } else if (g.type === 'multi') {
      lookButtons(box, g.list, (v) => {
        const list = item()[key];
        if (list.includes(v)) {
          if (list.length === 1) {
            toast('Keep at least one!');
            return;
          }
          change((it) => (it[key] = list.filter((x) => x !== v)));
        } else if (list.length >= g.max) {
          toast(`That's ${g.max}! Tap one to take it out first.`);
        } else {
          change((it) => (it[key] = list.concat([v])));
        }
      });
    } else if (g.type === 'count') {
      const opts = [];
      for (let n = 1; n <= g.max; n++) opts.push({ id: String(n), label: plural(n, g.noun) });
      lookButtons(box, opts, (v) => {
        const n = Number(v);
        if (item()[key].length === n) return;
        change((it) => {
          const list = it[key];
          while (list.length < n) list.push(g.fill[list.length] || g.fill[0]);
          list.length = n;
        });
        state.piece = Math.min(state.piece, n - 1);
        if (n > 1) state.piece = n - 1; // pick the new one next
        refreshControls();
      });
    } else if (g.type === 'pieceSel') {
      for (let i = 0; i < 4; i++) {
        const b = document.createElement('button');
        b.dataset.value = String(i);
        b.addEventListener('click', () => {
          state.piece = i;
          Sound.tick();
          refreshControls();
        });
        box.appendChild(b);
      }
    } else if (g.type === 'pieceLook') {
      lookButtons(box, g.list, (v) => {
        const i = state.piece;
        if (item()[key][i] !== v) change((it) => (it[key][i] = v));
      });
    }
  }

  function buildPages() {
    const holder = $('dishPages');
    holder.innerHTML = '';
    built = [];
    for (const [page, , , groups] of PAGES[state.dish]) {
      const p = document.createElement('div');
      p.className = 'page';
      p.dataset.page = page;
      p.hidden = true;
      for (const g of groups) {
        const el = document.createElement('div');
        el.className = 'group';
        let h = null;
        if (g.label || g.type === 'pieceLook') {
          h = document.createElement('h2');
          h.textContent = g.label || '';
          el.appendChild(h);
        }
        const box = document.createElement('div');
        box.className = g.type === 'swatch' ? 'swatches' : g.type === 'pieceSel' ? 'sides' : 'choices';
        el.appendChild(box);
        p.appendChild(el);
        fillGroup(g, box);
        built.push({ g, page, el, box, h });
      }
      holder.appendChild(p);
    }
  }

  function refreshGroups(it, page) {
    const plain = Object.assign({}, it, { toppings: [] });
    const with_ = (extra) => Object.assign({}, plain, extra);
    const minis = (box, fn, bounds) => {
      for (const b of box.children) {
        const cv = b.querySelector('canvas');
        if (cv) drawMini(cv, fn(b.dataset.value), bounds ? { bounds } : undefined);
      }
    };
    for (const { g, page: p, el, box, h } of built) {
      const shown = !g.show || g.show(it);
      el.hidden = !shown;
      if (!shown) continue;
      const key = g.key;
      const list = it[key];
      const drawing = p === page;
      if (g.type === 'look' || g.type === 'swatch') {
        mark(box, it[key]);
        if (drawing && g.type === 'look') minis(box, (v) => with_(g.mini ? g.mini(v) : { [key]: v }));
      } else if (g.type === 'multi') {
        for (const b of box.children) {
          const on = list.includes(b.dataset.value);
          b.classList.toggle('selected', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        if (drawing) minis(box, (v) => with_({ [key]: [v] }));
      } else if (g.type === 'count') {
        mark(box, String(list.length));
        if (drawing) {
          minis(box, (v) => {
            const n = Number(v);
            const l = list.slice(0, n);
            while (l.length < n) l.push(g.fill[l.length] || g.fill[0]);
            return with_({ [key]: l });
          });
        }
      } else if (g.type === 'pieceSel') {
        el.hidden = list.length < 2;
        state.piece = clamp(state.piece, 0, list.length - 1);
        Array.from(box.children).forEach((b, i) => {
          b.hidden = i >= list.length;
          b.textContent = `${cap(PIECE_NOUN[key])} ${i + 1}`;
        });
        mark(box, String(state.piece));
      } else if (g.type === 'pieceLook') {
        const i = clamp(state.piece, 0, list.length - 1);
        h.textContent = list.length > 1 ? `${PIECE_WHAT[key]} for ${PIECE_NOUN[key]} ${i + 1}` : PIECE_WHAT[key];
        mark(box, list[i]);
        if (drawing) minis(box, (v) => with_({ [key]: [v] }), g.zoom);
      }
    }
  }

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

  /** The tabs, pages and garnish buttons change with the dish. */
  function buildForDish() {
    state.piece = 0;
    buildPages();
    buildTabs();
    lookButtons($('toppings'), K.TOPPINGS[state.dish], (v) => {
      state.topping[state.dish] = v;
      Sound.tick();
      refreshControls();
      save();
    });
    const noun = dishOf(state.dish).label.toLowerCase();
    $('nameLabel').textContent = `Name your ${noun}`;
    $('nameInput').placeholder = `Type a name for your ${noun}`;
  }

  function buildTabs() {
    const nav = $('tabs');
    nav.innerHTML = '';
    for (const [page, icon, label] of TABS[state.dish]) {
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
    const page = tab();
    // Show the right page first, so its pictures can be measured.
    for (const b of document.querySelectorAll('.tab')) {
      const on = b.dataset.tab === page;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (const p of document.querySelectorAll('.page')) p.hidden = p.dataset.page !== page;
    mark($('dishes'), state.dish);
    refreshGroups(it, page);

    const toppingType = state.topping[state.dish];
    mark($('toppings'), toppingType);
    mark($('toppingSizes'), state.toppingSize);
    if (page === 'toppings') {
      const look = (type) => ({ type });
      for (const b of $('toppings').children) drawMiniTopping(b.querySelector('canvas'), state.dish, look(b.dataset.value));
      for (const b of $('toppingSizes').children) {
        drawMiniTopping(b.querySelector('canvas'), state.dish, look(toppingType), sizeValue(b.dataset.value) / 1.45);
      }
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
    toast(pick(['Here it comes! 🍣', 'Enjoy your meal! 😋', 'Itadakimasu! 🥢']));
  }

  function endServe() {
    if (!serving) return;
    serving = false;
    $('stageWrap').classList.remove('serving');
    hopStart = clock;
  }

  /** The order, laid out on a checked tablecloth. */
  /** The order goes round and round on a conveyor belt. */
  function drawTable() {
    const lines = orderLines(state.order);
    const plates = [];
    for (const l of lines) for (let i = 0; i < l.n; i++) plates.push(l.m);
    if (!plates.length) {
      endServe();
      return;
    }
    const x0 = 10;
    const x1 = W - 10;
    const y0 = 58;
    const y1 = H - 10;
    const w = x1 - x0;
    const h = y1 - y0;
    const flat = w >= h; // the long way across
    const long = flat ? w : h;
    const short = flat ? h : w;
    const bw = clamp(short * 0.3, 64, 200); // belt width
    const R = (short - bw) / 2; // radius of the turns, along the middle of the belt
    const Ls = Math.max(0, long - short); // length of each straight
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const perimeter = 2 * Ls + 2 * Math.PI * R;
    const map = (u, v) => (flat ? [cx + u, cy + v] : [cx + v, cy + u]);

    /** A point d along the middle of the belt. */
    function along(d) {
      d = ((d % perimeter) + perimeter) % perimeter;
      if (d < Ls) return map(-Ls / 2 + d, -R);
      d -= Ls;
      const arc = Math.PI * R;
      if (d < arc) {
        const a = -Math.PI / 2 + d / R;
        return map(Ls / 2 + Math.cos(a) * R, Math.sin(a) * R);
      }
      d -= arc;
      if (d < Ls) return map(Ls / 2 - d, R);
      d -= Ls;
      const a = Math.PI / 2 + d / R;
      return map(-Ls / 2 + Math.cos(a) * R, Math.sin(a) * R);
    }

    function loop(r) {
      ctx.beginPath();
      if (flat) {
        ctx.moveTo(cx - Ls / 2, cy - r);
        ctx.lineTo(cx + Ls / 2, cy - r);
        ctx.arc(cx + Ls / 2, cy, r, -Math.PI / 2, Math.PI / 2);
        ctx.lineTo(cx - Ls / 2, cy + r);
        ctx.arc(cx - Ls / 2, cy, r, Math.PI / 2, (Math.PI * 3) / 2);
      } else {
        ctx.moveTo(cx + r, cy - Ls / 2);
        ctx.lineTo(cx + r, cy + Ls / 2);
        ctx.arc(cx, cy + Ls / 2, r, 0, Math.PI);
        ctx.lineTo(cx - r, cy - Ls / 2);
        ctx.arc(cx, cy - Ls / 2, r, Math.PI, Math.PI * 2);
      }
      ctx.closePath();
    }

    // The wooden counter in the middle.
    ctx.save();
    loop(Math.max(4, R - bw / 2));
    ctx.fillStyle = '#e2b373';
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(140,85,40,0.25)';
    ctx.lineWidth = 2;
    for (let k = -long; k < long; k += 14) {
      ctx.beginPath();
      if (flat) {
        ctx.moveTo(x0, cy + k * 0.4);
        ctx.lineTo(x1, cy + k * 0.4 + 6);
      } else {
        ctx.moveTo(cx + k * 0.4, y0);
        ctx.lineTo(cx + k * 0.4 + 6, y1);
      }
      ctx.stroke();
    }
    ctx.restore();

    // The belt: a steel edge, then slats that slide along.
    const speed = perimeter / 28;
    ctx.save();
    ctx.lineJoin = 'round';
    loop(R);
    ctx.strokeStyle = 'rgba(60,40,30,0.25)';
    ctx.lineWidth = bw + 6;
    ctx.stroke();
    ctx.strokeStyle = '#a7adb3';
    ctx.lineWidth = bw;
    ctx.stroke();
    ctx.strokeStyle = '#efe9dc';
    ctx.lineWidth = bw - 12;
    ctx.stroke();
    ctx.setLineDash([2, 26]);
    ctx.lineDashOffset = -clock * speed;
    ctx.strokeStyle = "rgba(120,110,100,0.18)";
    ctx.stroke();
    ctx.restore();

    // The plates, in turn, riding the belt.
    const n = plates.length;
    const cell = bw * 1.02;
    const age = clock - serving.t0;
    const font = clamp(cell * 0.12, 10, 14);
    for (let i = 0; i < n; i++) {
      const k = clamp((age - i * 0.15) / 0.35, 0, 1);
      if (k <= 0) continue;
      const m = plates[i];
      const [px, py] = along(clock * speed - (i * perimeter) / n);
      const pop = k < 1 ? Math.sin(k * Math.PI) * 0.15 + k : 1;
      const b = K.BOUNDS[m.dish];
      const s = Math.min(cell / (b.x1 - b.x0), (cell * 0.8) / (b.y1 - b.y0)) * pop;
      ctx.save();
      ctx.translate(px, py - font * 0.4);
      ctx.translate(-((b.x0 + b.x1) / 2) * s, -((b.y0 + b.y1) / 2) * s);
      ctx.scale(s, s);
      K.drawDish(ctx, m, { time: clock });
      ctx.restore();
      // Its name, on a little card.
      const label = nameOf(m);
      ctx.globalAlpha = k;
      ctx.font = `700 ${font}px system-ui, sans-serif`;
      const fits = ctx.measureText(label).width;
      if (fits > cell * 1.1) ctx.font = `700 ${Math.max(8, (font * cell * 1.1) / fits)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = Math.min(cell * 1.15, ctx.measureText(label).width + 12);
      const ly = py + cell * 0.36;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.roundRect(px - tw / 2, ly - font * 0.7, tw, font * 1.4, font * 0.7);
      ctx.fill();
      ctx.fillStyle = '#3d2a20';
      ctx.fillText(label, px, ly, cell * 1.1);
      ctx.globalAlpha = 1;
    }

    // The bill, on the counter.
    const total = `🧾 Total: $${orderTotal(state.order)}`;
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(total).width + 24;
    ctx.fillStyle = '#3d2a20';
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - 14, tw, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(total, cx, cy);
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

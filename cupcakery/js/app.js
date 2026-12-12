(function () {
  'use strict';

  const K = window.Cupcake;
  const $ = (id) => document.getElementById(id);
  const { bump } = Playtime;
  const toast = (text) => Playtime.toast(text, 1800);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- palettes ----------

  const LINER_COLORS = [
    ['#ff8fb8', 'Pink'], ['#ef476f', 'Red'], ['#ff9f43', 'Orange'], ['#ffd23f', 'Yellow'],
    ['#5cc96b', 'Green'], ['#2ec4b6', 'Teal'], ['#4d96ff', 'Blue'], ['#9b6bff', 'Purple'],
    ['#f4f4f4', 'White'], ['#8d5524', 'Brown'], ['#c0c6cc', 'Silver'], ['#e8b931', 'Gold'],
  ];

  const FROSTING_COLORS = [
    ['#ff9ec7', 'Pink'], ['#ff5d73', 'Strawberry'], ['#ffb38a', 'Peach'], ['#ffe36e', 'Lemon'],
    ['#9ff0c8', 'Mint'], ['#8fd3ff', 'Sky blue'], ['#c9a7ff', 'Lavender'], ['#fff6e6', 'Vanilla'],
    ['#7a4a2e', 'Chocolate'], ['rainbow', 'Rainbow'],
  ];

  const CANDY_COLORS = [
    ['#ff8fb8', 'Pink'], ['#ef476f', 'Red'], ['#ff9f43', 'Orange'], ['#ffd23f', 'Yellow'],
    ['#5cc96b', 'Green'], ['#4d96ff', 'Blue'], ['#9b6bff', 'Purple'], ['#ffffff', 'White'],
    ['#e8b931', 'Gold'], ['#7a4a2e', 'Chocolate'], ['rainbow', 'Rainbow'],
  ];

  const TOPPING_SIZES = [
    { id: 'small', label: 'Small', value: 0.7 },
    { id: 'medium', label: 'Medium', value: 1 },
    { id: 'big', label: 'Big', value: 1.45 },
  ];
  const sizeValue = (id) => (TOPPING_SIZES.find((z) => z.id === id) || TOPPING_SIZES[1]).value;

  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789♥★!?'.split('');

  const MAX_TOPPINGS = 150;
  const MAX_SHELF = 40;
  const STORE_KEY = 'cupcakery.v1';

  const newCupcake = () => ({
    liner: { color: '#ff8fb8', pattern: 'stripes' },
    cake: 'vanilla',
    frosting: { color: '#fff6e6', style: 'swirl' },
    toppings: [],
  });

  const copy = (o) => JSON.parse(JSON.stringify(o));

  // ---------- state ----------

  function load() {
    let own = null;
    try {
      own = JSON.parse(localStorage.getItem(STORE_KEY)) || null;
    } catch (e) {
      own = null;
    }
    // Opened from a shared link: show their shelf instead (nothing is saved while visiting).
    const shared = Playtime.share.visit('cupcakery');
    if (shared) {
      const shelf = sharedShelf(shared);
      return Object.assign({}, own, { shelf, tab: 'shelf', cup: shelf.length ? copy(shelf[0]) : newCupcake() });
    }
    return own;
  }

  /** The cupcakes in a shared link, checked over. */
  function sharedShelf(shared) {
    const list = Array.isArray(shared.shelf) ? shared.shelf : [];
    return list
      .filter((c) => c && c.liner && typeof c.liner === 'object' && c.frosting && typeof c.frosting === 'object')
      .map((c) => Object.assign(newCupcake(), c, {
        toppings: (Array.isArray(c.toppings) ? c.toppings : []).filter((t) => t && typeof t === 'object').slice(0, 150),
      }))
      .slice(0, MAX_SHELF);
  }

  const saved = load() || {};
  const state = {
    cup: saved.cup || newCupcake(),
    shelf: Array.isArray(saved.shelf) ? saved.shelf : [],
    tab: saved.tab || 'cupcake',
    topping: saved.topping || 'sprinkles',
    candy: saved.candy || '#ff8fb8',
    letter: saved.letter || 'A',
    toppingSize: saved.toppingSize || 'medium',
    sound: saved.sound === true, // off unless turned on
  };
  for (const t of state.cup.toppings) t.born = -10; // no pop-in on reload

  let saveTimer = 0;
  function save() {
    if (Playtime.share.visiting) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(
          STORE_KEY,
          JSON.stringify({
            cup: state.cup,
            shelf: state.shelf,
            tab: state.tab,
            topping: state.topping,
            candy: state.candy,
            letter: state.letter,
            toppingSize: state.toppingSize,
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
    const { tone } = Playtime.audio(() => state.sound);
    // Each topping always plays the same note, so sounds are predictable.
    const NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
    return {
      pop(type) {
        const i = Math.max(0, K.TOPPINGS.findIndex((t) => t.id === type));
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
    history.push(JSON.stringify(state.cup));
    if (history.length > 60) history.shift();
    updateUndo();
  }
  function undo() {
    if (!history.length) return;
    state.cup = JSON.parse(history.pop());
    for (const t of state.cup.toppings) t.born = -10;
    Sound.undo();
    refreshControls();
    save();
    updateUndo();
  }
  function updateUndo() {
    $('undo').disabled = history.length === 0;
  }

  /** Make a change that can be undone. */
  function change(fn, quiet) {
    remember();
    fn();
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
  let S = 100; // pixels per cupcake unit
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
    // Cupcake spans about x -0.6..0.6 and y -0.95..0.7 (leaving room for a candle on top).
    S = Math.min((W * 0.86) / 1.24, (H * 0.88) / 1.65);
    OX = W / 2;
    OY = H / 2 + 0.125 * S;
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
    const hop = clock - hopStart < 0.5 ? Math.sin(((clock - hopStart) / 0.5) * Math.PI) * 0.07 : 0;
    ctx.save();
    ctx.translate(OX, OY - hop * S);
    ctx.scale(S, S);
    K.drawCupcake(ctx, state.cup, { time: clock, toppingScale: popScale });
    ctx.restore();

    requestAnimationFrame(frame);
  }

  // ---------- touching the cupcake ----------

  function toppingAt(u) {
    const list = state.cup.toppings;
    for (let i = list.length - 1; i >= 0; i--) {
      const t = list[i];
      const reach = K.toppingReach(t);
      if (Math.hypot(u.x - t.x, u.y - (t.y + reach.cy)) < reach.r + 0.02) return t;
    }
    return null;
  }

  function placeTopping(u) {
    if (state.cup.toppings.length >= MAX_TOPPINGS) {
      toast('That cupcake is full of toppings!');
      return;
    }
    const info = K.TOPPING_BY_ID[state.topping];
    const tilt = ['heart', 'star', 'flower', 'gumdrop'].includes(state.topping);
    change(() => {
      state.cup.toppings.push({
        type: state.topping,
        x: u.x,
        y: u.y,
        rot: tilt ? (Math.random() - 0.5) * 0.7 : 0,
        color: info && info.colored ? state.candy : null,
        size: sizeValue(state.toppingSize),
        ch: state.topping === 'letter' ? state.letter : undefined,
        seed: (Math.random() * 1e9) | 0,
        born: clock,
      });
    }, true);
    Sound.pop(state.topping);
  }

  let drag = null;

  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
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
      const list = state.cup.toppings;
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
    if (state.tab === 'toppings') placeTopping(d.u);
    else hopStart = clock; // a little hop says "hello"
  }
  canvas.addEventListener('pointerup', (ev) => endPointer(ev, false));
  canvas.addEventListener('pointercancel', (ev) => endPointer(ev, true));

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

  function drawMiniCupcake(cv, cup, opts) {
    const { w, h } = sizeMini(cv);
    const c = cv.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, w, h);
    const s = Math.min(w / 1.05, h / 1.6);
    c.save();
    c.translate(w / 2, h / 2 + 0.12 * s);
    c.scale(s, s);
    K.drawCupcake(c, cup, Object.assign({ time: 0, plate: false }, opts));
    c.restore();
  }

  function drawMiniTopping(cv, look, fit) {
    const { w, h } = sizeMini(cv);
    const c = cv.getContext('2d');
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, w, h);
    const info = K.TOPPING_BY_ID[look.type];
    const s = ((Math.min(w, h) * 0.42) / (info.r + 0.02)) * (fit || 1);
    c.save();
    c.translate(w / 2, h / 2 - info.cy * s);
    c.scale(s, s);
    K.drawTopping(c, Object.assign({ x: 0, y: 0, rot: 0, seed: 7 }, look), 0, 1);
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

  function buildControls() {
    swatches($('linerColors'), LINER_COLORS, () => state.cup.liner.color, (v) => change(() => (state.cup.liner.color = v)));
    lookButtons($('linerPatterns'), K.LINER_PATTERNS, (v) => {
      if (state.cup.liner.pattern !== v) change(() => (state.cup.liner.pattern = v));
    });
    chips($('flavors'), K.FLAVORS, (v) => {
      if (state.cup.cake !== v) change(() => (state.cup.cake = v));
    });
    swatches($('frostingColors'), FROSTING_COLORS, () => state.cup.frosting.color, (v) => change(() => (state.cup.frosting.color = v)));
    lookButtons($('frostingStyles'), K.FROSTING_STYLES, (v) => {
      if (state.cup.frosting.style !== v) change(() => (state.cup.frosting.style = v));
    });
    const pick = (fn) => {
      fn();
      Sound.tick();
      refreshControls();
      save();
    };
    lookButtons($('toppings'), K.TOPPINGS, (v) => pick(() => (state.topping = v)));
    swatches($('candyColors'), CANDY_COLORS, () => state.candy, (v) => pick(() => (state.candy = v)));
    lookButtons($('toppingSizes'), TOPPING_SIZES, (v) => pick(() => (state.toppingSize = v)));
    const keys = $('letters');
    keys.innerHTML = '';
    for (const ch of LETTERS) {
      const b = document.createElement('button');
      b.className = 'key';
      b.dataset.value = ch;
      b.textContent = ch;
      b.setAttribute('aria-label', 'Letter ' + ch);
      b.addEventListener('click', () => pick(() => (state.letter = ch)));
      keys.appendChild(b);
    }
  }

  function refreshControls() {
    const cup = state.cup;
    // Show the right page first, so its pictures can be measured.
    for (const b of document.querySelectorAll('.tab')) {
      const on = b.dataset.tab === state.tab;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (const p of document.querySelectorAll('.page')) p.hidden = p.dataset.page !== state.tab;
    mark($('linerColors'), cup.liner.color);
    mark($('linerPatterns'), cup.liner.pattern);
    mark($('flavors'), cup.cake);
    mark($('frostingColors'), cup.frosting.color);
    mark($('frostingStyles'), cup.frosting.style);
    mark($('toppings'), state.topping);
    mark($('candyColors'), state.candy);
    mark($('toppingSizes'), state.toppingSize);
    mark($('letters'), state.letter);
    $('letterGroup').hidden = state.topping !== 'letter';
    const soundBtn = $('sound');
    soundBtn.textContent = state.sound ? '🔈 Sound on' : '🔇 Sound off';
    soundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false');

    const plain = Object.assign({}, cup, { toppings: [] });
    for (const b of $('linerPatterns').children) {
      drawMiniCupcake(b.querySelector('canvas'), Object.assign({}, plain, { liner: Object.assign({}, cup.liner, { pattern: b.dataset.value }) }));
    }
    for (const b of $('frostingStyles').children) {
      drawMiniCupcake(b.querySelector('canvas'), Object.assign({}, plain, { frosting: Object.assign({}, cup.frosting, { style: b.dataset.value }) }));
    }
    for (const b of $('toppings').children) {
      drawMiniTopping(b.querySelector('canvas'), { type: b.dataset.value, color: state.candy, ch: state.letter });
    }
    const current = { type: state.topping, color: state.candy, ch: state.letter };
    for (const b of $('toppingSizes').children) {
      drawMiniTopping(b.querySelector('canvas'), current, sizeValue(b.dataset.value) / 1.45);
    }
    const info = K.TOPPING_BY_ID[state.topping];
    $('candyGroup').classList.toggle('dim', !(info && info.colored));

    $('shelfCount').textContent = state.shelf.length ? state.shelf.length : '';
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
      ? 'Tap a cupcake to decorate it again.'
      : 'Your shelf is empty. Press ⭐ Save to put a cupcake here.';
    $('shareShelf').hidden = !state.shelf.length || !!Playtime.share.visiting;
    state.shelf.forEach((cup, i) => {
      const card = document.createElement('div');
      card.className = 'shelfItem';
      const open = document.createElement('button');
      open.className = 'shelfCup';
      open.setAttribute('aria-label', 'Decorate cupcake ' + (i + 1));
      const cv = document.createElement('canvas');
      open.appendChild(cv);
      open.addEventListener('click', () => {
        change(() => {
          state.cup = copy(cup);
          for (const t of state.cup.toppings) t.born = -10;
        });
        hopStart = clock;
        toast('Here it is!');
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
      requestAnimationFrame(() => drawMiniCupcake(cv, cup, { time: 0 }));
    });
  }

  function saveToShelf() {
    if (state.shelf.length >= MAX_SHELF) {
      toast('The shelf is full. Remove one first.');
      return;
    }
    const c = copy(state.cup);
    for (const t of c.toppings) delete t.born;
    state.shelf.unshift(c);
    save();
    hopStart = clock;
    bump($('save'));
    bump(document.querySelector('.tab[data-tab="shelf"]'));
    refreshControls();
    if (state.tab === 'shelf') renderShelf();
    toast('Saved to your shelf!');
    Sound.chime();
  }

  // ---------- sharing ----------

  function shareShelf() {
    if (!state.shelf.length) {
      toast('Save some cupcakes to your shelf first.');
      return;
    }
    const shelf = copy(state.shelf);
    for (const c of shelf) for (const t of c.toppings) delete t.born;
    Playtime.share.send({ app: 'cupcakery', data: { shelf }, title: 'Cupcakes', text: 'Look at my cupcakes! 🧁' });
  }

  function startVisit() {
    const theirs = copy(state.shelf); // what was shared, whatever happens on the shelf meanwhile
    const n = theirs.length;
    Playtime.share.bar({
      text: n === 1 ? '🧁 A cupcake, shared with you!' : `🧁 ${n} cupcakes, shared with you!`,
      keepLabel: n === 1 ? '⭐ Keep it' : '⭐ Keep them',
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
        return add.length < n
          ? `${add.length} of them fit on your shelf!`
          : add.length === 1 ? 'It is on your shelf!' : 'They are on your shelf!';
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
    $('newCup').addEventListener('click', (ev) => {
      bump(ev.currentTarget);
      change(() => (state.cup = newCupcake()));
      hopStart = clock;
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
    $('clearToppings').addEventListener('click', () => {
      if (state.cup.toppings.length) change(() => (state.cup.toppings = []));
    });
    document.addEventListener('touchstart', () => {}, { passive: true }); // :active on iPhone

    resize();
    refreshControls();
    if (state.tab === 'shelf') renderShelf();
    updateUndo();

    const onResize = () => {
      resize();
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

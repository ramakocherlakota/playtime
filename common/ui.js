/* Playtime: pieces of the page shared by the apps (sounds, toasts, the remove picker, the
   resizable panel, keeping the screen on). Loaded before each app's own app.js. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // ---------- sounds ----------

  /**
   * A tiny synth. isOn() says whether sound is wanted right now.
   * tone(freq, start, dur, vol, opts): opts is a wave type ('triangle') or
   * { type, to (glide to this pitch), attack }.
   */
  function audio(isOn) {
    let ac = null;
    function get() {
      if (!isOn() || document.visibilityState !== 'visible') return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ac) ac = new AC();
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    function tone(freq, start, dur, vol, opts) {
      const a = get();
      if (!a) return;
      if (typeof opts === 'string') opts = { type: opts };
      opts = opts || {};
      const t0 = a.currentTime + start;
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = opts.type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur * 0.8);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.06, t0 + (opts.attack || 0.015));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(a.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    }
    const now = () => (ac ? ac.currentTime : performance.now() / 1000);
    return { audio: get, tone, now };
  }

  // ---------- little messages and bounces ----------

  let toastTimer = 0;
  /** Show a short message in #toast for a moment (ms, two seconds unless given). */
  function toast(text, ms) {
    let el = $('toast');
    if (!el) {
      // Apps without a toast of their own (forest, jungle, fishbowl) get a plain one.
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'ptToast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
      void el.offsetWidth; // so it can fade in
    }
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2000);
  }

  /** Little "boing" so a press is obvious even after the finger lifts. */
  function bump(el) {
    el.classList.remove('bump');
    void el.offsetWidth; // restart the animation
    el.classList.add('bump');
  }

  // ---------- choosing which one to remove ----------
  // "Remove" opens a list of everything there, grouped by kind ("3 monkeys"),
  // with a little picture of each one. Tap a picture and that one goes.
  // Needs #picker, #pickerTitle, #pickerList and #pickerDone in the page.

  /** backId: the button to give focus back to when the picker closes. */
  function picker(backId) {
    let source = null;
    let busy = false;

    function open(src) {
      source = src;
      $('picker').hidden = false;
      fill(-1);
    }

    function close() {
      if (!source) return;
      source = null;
      $('picker').hidden = true;
      $('pickerList').innerHTML = '';
      const back = $(backId);
      if (back && !back.disabled) back.focus({ preventScroll: true });
    }

    function fill(focusAt) {
      if (!source) return;
      const groups = source.groups().filter((g) => g.items.length);
      if (!groups.length) {
        close();
        return;
      }
      $('pickerTitle').textContent = source.title;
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
            if (busy) return;
            busy = true;
            it.remove();
            b.classList.add('gone');
            setTimeout(() => {
              busy = false;
              fill(at);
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

    function setup() {
      $('pickerDone').addEventListener('click', close);
      $('picker').addEventListener('click', (ev) => {
        if (ev.target === ev.currentTarget) close();
      });
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && source) close();
      });
    }

    return { open, close, setup, isOpen: () => !!source };
  }

  /** Group things by kind, in the order the kinds are offered, oldest first. */
  function groupBy(things, order, keyOf, names, draw, remove) {
    return order.map((k) => {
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

  // ---------- resizable divider ----------
  // The controls panel sits below the scene, or beside it on a phone held sideways.
  // Drag #divider to resize; double-tap it to go back to the normal size.

  /** opts: { sizes: () => state.panelSize, save, minBottom, minSceneBottom } */
  function panel(opts) {
    const sideQuery = window.matchMedia('(orientation: landscape) and (max-height: 560px)');
    const isSide = () => sideQuery.matches;

    function clampPanel(px) {
      const total = isSide() ? window.innerWidth : window.innerHeight;
      const minPanel = isSide() ? 200 : opts.minBottom;
      const minScene = isSide() ? 160 : opts.minSceneBottom;
      return clamp(px, minPanel, Math.max(minPanel, total - minScene - 22));
    }

    function apply() {
      const app = $('app');
      const key = isSide() ? 'side' : 'bottom';
      const frac = opts.sizes()[key];
      document.body.classList.toggle('side', isSide());
      if (frac == null) {
        app.style.removeProperty('--panel-size');
        return;
      }
      const total = isSide() ? window.innerWidth : window.innerHeight;
      app.style.setProperty('--panel-size', Math.round(clampPanel(frac * total)) + 'px');
    }

    function setup() {
      const divider = $('divider');
      let dragging = false;

      function moveTo(ev) {
        const side = isSide();
        const total = side ? window.innerWidth : window.innerHeight;
        const pos = side ? ev.clientX : ev.clientY;
        const px = clampPanel(total - pos - 11);
        opts.sizes()[side ? 'side' : 'bottom'] = px / total;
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
        opts.save();
      };
      divider.addEventListener('pointerup', stop);
      divider.addEventListener('pointercancel', stop);

      divider.addEventListener('dblclick', () => {
        opts.sizes()[isSide() ? 'side' : 'bottom'] = null;
        apply();
        opts.save();
      });

      window.addEventListener('resize', apply);
    }

    return { apply, setup, isSide };
  }

  // ---------- keeping the screen on ----------

  /** Keep the screen awake while want() is true. Returns update(), to call when want() may have changed. */
  function wakeLock(want) {
    let lock = null;
    async function update() {
      const on = want() && document.visibilityState === 'visible';
      try {
        if (on && !lock && navigator.wakeLock) {
          lock = await navigator.wakeLock.request('screen');
          lock.addEventListener('release', () => {
            lock = null;
          });
        } else if (!on && lock) {
          await lock.release();
          lock = null;
        }
      } catch (e) {
        lock = null;
      }
    }
    document.addEventListener('visibilitychange', update);
    return update;
  }

  // ---------- offline copy ----------

  function registerWorker() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
  }

  window.Playtime = { audio, toast, bump, picker, groupBy, namesFrom, panel, wakeLock, registerWorker };
})();

/* Playtime: sharing by link. What is shared rides in the link itself, after the #, so it is
   never sent to the server and nothing is stored anywhere:
     .../playtime/forest/#share=forest~z<compressed data>
   Opening such a link is a visit: the app shows the shared things instead of its own, saves
   nothing, and shows a bar with "Keep" and "Back to mine". Loaded after common/ui.js. */
(() => {
  'use strict';

  const VERSION = 1;
  const MAX_OUT = 512 * 1024; // the most a link may unpack to

  // ---------- base64url and UTF-8 ----------

  function toB64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromB64(text) {
    const s = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  // ---------- inflate (raw DEFLATE, RFC 1951), so a link can be read straight away ----------

  const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073,
    4097, 6145, 8193, 12289, 16385, 24577];
  const DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const CL_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

  function huffman(lengths) {
    const count = new Uint16Array(16);
    const offs = new Uint16Array(16);
    for (const l of lengths) count[l]++;
    count[0] = 0;
    for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
    const symbol = new Uint16Array(lengths.length);
    for (let i = 0; i < lengths.length; i++) if (lengths[i]) symbol[offs[lengths[i]]++] = i;
    return { count, symbol };
  }

  let FIXED = null;
  function fixedCodes() {
    if (!FIXED) {
      const l = [];
      for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
      FIXED = { lit: huffman(l), dist: huffman(new Array(30).fill(5)) };
    }
    return FIXED;
  }

  function inflate(src) {
    let pos = 0;
    let buf = 0;
    let cnt = 0;
    let out = new Uint8Array(1024);
    let n = 0;

    function bits(k) {
      while (cnt < k) {
        if (pos >= src.length) throw new Error('short');
        buf |= src[pos++] << cnt;
        cnt += 8;
      }
      const v = buf & ((1 << k) - 1);
      buf >>>= k;
      cnt -= k;
      return v;
    }
    function put(b) {
      if (n >= out.length) {
        if (out.length >= MAX_OUT) throw new Error('too big');
        const bigger = new Uint8Array(Math.min(MAX_OUT, out.length * 2));
        bigger.set(out);
        out = bigger;
      }
      out[n++] = b;
    }
    function decode(h) {
      let code = 0;
      let first = 0;
      let index = 0;
      for (let len = 1; len < 16; len++) {
        code |= bits(1);
        const c = h.count[len];
        if (code - c < first) return h.symbol[index + (code - first)];
        index += c;
        first += c;
        first <<= 1;
        code <<= 1;
      }
      throw new Error('bad code');
    }

    let last = 0;
    while (!last) {
      last = bits(1);
      const type = bits(2);
      if (type === 0) {
        buf = 0;
        cnt = 0;
        if (pos + 4 > src.length) throw new Error('short');
        const len = src[pos] | (src[pos + 1] << 8);
        const nlen = src[pos + 2] | (src[pos + 3] << 8);
        if ((len ^ 0xffff) !== nlen) throw new Error('bad stored block');
        pos += 4;
        if (pos + len > src.length) throw new Error('short');
        for (let i = 0; i < len; i++) put(src[pos++]);
        continue;
      }
      let lit;
      let dist;
      if (type === 1) {
        ({ lit, dist } = fixedCodes());
      } else if (type === 2) {
        const nlit = bits(5) + 257;
        const ndist = bits(5) + 1;
        const ncode = bits(4) + 4;
        const cl = new Array(19).fill(0);
        for (let i = 0; i < ncode; i++) cl[CL_ORDER[i]] = bits(3);
        const clh = huffman(cl);
        const lengths = [];
        while (lengths.length < nlit + ndist) {
          const sym = decode(clh);
          if (sym < 16) lengths.push(sym);
          else {
            let rep;
            let val = 0;
            if (sym === 16) {
              if (!lengths.length) throw new Error('bad repeat');
              val = lengths[lengths.length - 1];
              rep = 3 + bits(2);
            } else if (sym === 17) rep = 3 + bits(3);
            else rep = 11 + bits(7);
            while (rep--) lengths.push(val);
          }
        }
        if (lengths.length > nlit + ndist) throw new Error('bad lengths');
        lit = huffman(lengths.slice(0, nlit));
        dist = huffman(lengths.slice(nlit));
      } else {
        throw new Error('bad block');
      }
      for (;;) {
        const sym = decode(lit);
        if (sym < 256) put(sym);
        else if (sym === 256) break;
        else {
          const li = sym - 257;
          if (li >= 29) throw new Error('bad length');
          const len = LBASE[li] + bits(LEXT[li]);
          const di = decode(dist);
          if (di >= 30) throw new Error('bad distance');
          const d = DBASE[di] + bits(DEXT[di]);
          if (d > n) throw new Error('too far back');
          for (let i = 0; i < len; i++) put(out[n - d]);
        }
      }
    }
    return out.subarray(0, n);
  }

  async function deflate(bytes) {
    const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }

  // ---------- making and reading links ----------

  /** The link that shares `data` from `app`. */
  async function link(app, data) {
    const json = new TextEncoder().encode(JSON.stringify({ v: VERSION, d: data }));
    let body;
    try {
      body = 'z' + toB64(await deflate(json));
    } catch (e) {
      body = 'j' + toB64(json); // no CompressionStream: send it as it is
    }
    return location.origin + location.pathname + '#share=' + app + '~' + body;
  }

  /** What the link in the address bar shares with `app`, or null. */
  function read(app) {
    const m = /^#share=([a-z]+)~([zj])([A-Za-z0-9_-]+)$/.exec(location.hash);
    if (!m || m[1] !== app) return null;
    try {
      const raw = fromB64(m[3]);
      const bytes = m[2] === 'z' ? inflate(raw) : raw;
      const msg = JSON.parse(new TextDecoder().decode(bytes));
      if (!msg || msg.v !== VERSION || !msg.d || typeof msg.d !== 'object') return null;
      return clean(msg.d, 0);
    } catch (e) {
      return null;
    }
  }

  /** Keep only plain data of sensible sizes; anything odd is dropped. */
  function clean(v, depth) {
    if (depth > 8) return null;
    if (typeof v === 'string') return v.slice(0, 200);
    if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
    if (typeof v === 'boolean' || v === null) return v;
    if (Array.isArray(v)) return v.slice(0, 400).map((x) => clean(x, depth + 1));
    if (typeof v === 'object') {
      const o = {};
      for (const k of Object.keys(v).slice(0, 60)) {
        if (k.length > 40 || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        o[k] = clean(v[k], depth + 1);
      }
      return o;
    }
    return null;
  }

  // ---------- sending ----------

  /** Share `data`: the phone's share sheet where there is one, otherwise copy the link. */
  async function send({ app, data, title, text }) {
    const url = await link(app, data);
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return 'shared';
      } catch (e) {
        if (e && e.name === 'AbortError') return 'cancelled';
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      Playtime.toast('Link copied! Paste it in a message. 💌', 2600);
      return 'copied';
    } catch (e) {
      showLink(url);
      return 'shown';
    }
  }

  /** Last resort: show the link so it can be copied by hand. */
  function showLink(url) {
    const box = document.createElement('div');
    box.className = 'modal shareModal';
    box.innerHTML = '<div class="card" role="dialog" aria-modal="true" aria-label="Share link"><h2>Share this link</h2>' +
      '<textarea readonly rows="4"></textarea><button class="shareDone">Done</button></div>';
    const ta = box.querySelector('textarea');
    ta.value = url;
    const close = () => box.remove();
    box.querySelector('.shareDone').addEventListener('click', close);
    box.addEventListener('click', (ev) => ev.target === box && close());
    document.body.appendChild(box);
    ta.focus();
    ta.select();
  }

  // ---------- visiting ----------

  /** Go back to your own things. */
  function leave() {
    location.replace(location.pathname + location.search);
  }

  /**
   * The bar shown while visiting.
   * opts: { text, keepLabel, keep() (returns a message, or false to stay), confirm (ask twice first) }
   */
  function bar(opts) {
    const el = document.createElement('div');
    el.className = 'visitBar';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Visiting');
    const msg = document.createElement('div');
    msg.className = 'visitText';
    msg.innerHTML = '<strong></strong><span>Just looking: changes here aren’t kept.</span>';
    msg.querySelector('strong').textContent = opts.text;
    const keep = document.createElement('button');
    keep.className = 'visitKeep';
    keep.textContent = opts.keepLabel;
    const back = document.createElement('button');
    back.className = 'visitBack';
    back.textContent = '🏠 Back to mine';
    back.addEventListener('click', leave);
    let armed = 0;
    keep.addEventListener('click', () => {
      if (opts.confirm && !armed) {
        keep.classList.add('armed');
        keep.textContent = opts.confirm;
        armed = setTimeout(() => {
          armed = 0;
          keep.classList.remove('armed');
          keep.textContent = opts.keepLabel;
        }, 4000);
        return;
      }
      clearTimeout(armed);
      const said = opts.keep();
      if (said === false) return;
      keep.disabled = true;
      back.disabled = true;
      Playtime.toast(said || 'Kept! 💛', 2000);
      setTimeout(leave, 1300);
    });
    const acts = document.createElement('div');
    acts.className = 'visitActs';
    acts.append(keep, back);
    el.append(msg, acts);
    document.body.prepend(el);
    document.body.classList.add('visiting');
    const fit = () => document.body.style.setProperty('--visit-h', el.offsetHeight + 'px');
    fit();
    window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(el);
    window.dispatchEvent(new Event('resize'));
  }

  /** Read your own saved things straight from storage (while visiting, the page shows someone else's). */
  function own(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch (e) {
      return {};
    }
  }

  /** Write your own saved things, keeping a copy of what was there in `<key>.before`. */
  function keepOwn(key, data) {
    try {
      const before = localStorage.getItem(key);
      if (before) localStorage.setItem(key + '.before', before);
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  // A link opened while the app is already showing: start again with it.
  window.addEventListener('hashchange', () => {
    if (/^#share=/.test(location.hash) || share.visiting) location.reload();
  });

  /**
   * Called from an app's load(). If the address bar shares something with this app, returns it
   * (and from then on share.visiting is set, so the app saves nothing); otherwise null.
   */
  function visit(app) {
    const data = read(app);
    if (data) share.visiting = { app, data };
    return data;
  }

  const share = { visiting: null, link, read, send, visit, bar, leave, own, keepOwn, inflate };
  window.Playtime.share = share;
})();

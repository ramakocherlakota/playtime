/* Playtime: the restaurant shared by the pizzeria and the sushi bar — the menu, the order
   ticket, saved meals, and serving an order. Each app draws the served order itself.
   Loaded after common/ui.js and before the app's own app.js. */
(() => {
  'use strict';

  /**
   * app gives what the restaurant needs from the app:
   *   state (menu, order, meals, items, tabs, dish), K (the dish drawings, with DISHES),
   *   plainName(item), priceOf(item), dishOf(id), drawMini(canvas, item), item(), tab(),
   *   setDish(id), change(fn), save(), refreshControls(), Sound (tick, undo, chime),
   *   clock() (seconds), hop() (make the dish bounce), serveToasts (things to say when serving),
   *   limits: MAX_ORDER, MAX_MEALS, MAX_MENU, NAME_MAX, MEAL_NAMES.
   * Returns renderMenu, renderTicket, startServe, endServe, saveToMenu, orderLines, orderTotal,
   * nameOf and serving() (false, or { t0 } while an order is on the table).
   */
  function restaurant(app) {
    const { state, K, plainName, priceOf, dishOf, drawMini, item, tab, setDish, change, save, refreshControls, Sound } = app;
    const { MAX_ORDER, MAX_MEALS, MAX_MENU, NAME_MAX, MEAL_NAMES } = app;
    const { toast, bump } = Playtime;
    const $ = (id) => document.getElementById(id);
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const copy = (o) => JSON.parse(JSON.stringify(o));

    // ---------- the menu ----------

    function renderMenu() {
      renderTicket();
      renderMeals();
      const el = $('menu');
      el.innerHTML = '';
      $('menuHint').textContent = state.menu.length
        ? 'Tap one to make it again.'
        : 'Your menu is empty. Press ⭐ Save to put something on it.';
    $('shareMenu').hidden = !state.menu.length || !!Playtime.share.visiting;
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
        app.hop();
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
      serving = { t0: app.clock() };
      $('stageWrap').classList.add('serving');
      Sound.chime();
      toast(pick(app.serveToasts));
    }

    function endServe() {
      if (!serving) return;
      serving = false;
      $('stageWrap').classList.remove('serving');
      app.hop();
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
      app.hop();
      bump($('save'));
      const menuTab = document.querySelector('.tab[data-tab="menu"]');
      if (menuTab) bump(menuTab);
      refreshControls();
      if (tab() === 'menu') renderMenu();
      Sound.chime();
    }

    // ---------- sharing the menu (common/share.js) ----------

    function shareMenu() {
      if (!state.menu.length) {
        toast('Save some dishes to your menu first.');
        return;
      }
      const menu = copy(state.menu);
      for (const m of menu) for (const t of m.toppings || []) delete t.born;
      Playtime.share.send({ app: app.share.app, data: { menu, meals: copy(state.meals) }, title: app.share.title, text: app.share.text });
    }

    function startVisit() {
      const theirs = { menu: copy(state.menu), meals: copy(state.meals) }; // what was shared
      const n = theirs.menu.length;
      Playtime.share.bar({
        text: `${app.share.icon} A menu with ${n === 1 ? 'one dish' : n + ' dishes'}, shared with you!`,
        keepLabel: n === 1 ? '⭐ Keep it' : '⭐ Keep them',
        keep() {
          const own = Playtime.share.own(app.share.key);
          const menu = Array.isArray(own.menu) ? own.menu : [];
          const meals = Array.isArray(own.meals) ? own.meals : [];
          const have = new Set(menu.map((m) => m.id));
          const fresh = theirs.menu.filter((m) => !have.has(m.id));
          if (!fresh.length) {
            toast('You have all of these already!');
            return false;
          }
          const add = fresh.slice(0, Math.max(0, MAX_MENU - menu.length));
          if (!add.length) {
            toast('Your menu is full. Take some off first.');
            return false;
          }
          own.menu = add.concat(menu);
          // Meals come too, if everything in them is now on the menu.
          const onMenu = new Set(own.menu.map((m) => m.id));
          const mealIds = new Set(meals.map((m) => m.id));
          const newMeals = theirs.meals.filter((m) => !mealIds.has(m.id) && m.order.every((id) => onMenu.has(id)));
          own.meals = newMeals.concat(meals).slice(0, MAX_MEALS);
          if (!Playtime.share.keepOwn(app.share.key, own)) return false;
          if (add.length < fresh.length) return `${add.length} of them fit on your menu!`;
          return add.length === 1 ? 'It is on your menu!' : `${add.length} dishes added to your menu!`;
        },
      });
    }

    return {
      shareMenu, startVisit,
      renderMenu, renderTicket, startServe, endServe, saveToMenu,
      orderLines, orderTotal, nameOf, serving: () => serving,
    };
  }

  window.Playtime.restaurant = restaurant;
})();

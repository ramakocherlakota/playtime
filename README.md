# Playtime

A home page for a set of calm, phone-friendly little apps:

- [Fishbowl](fishbowl/): make your own fish and watch them swim.
- [Cupcakery](cupcakery/): bake and decorate cupcakes.
- [Princesses](princesses/): princess dress-up.
- [Forest](forest/): plant trees and watch the animals, day and night.
- [Jungle](jungle/): palm trees, a crocodile pool and jungle animals that hide when the tiger comes.
- [Pizzeria](pizzeria/): make pizzas, salads, desserts and drinks, put them on the menu, and serve a meal.
- [Sushiya](sushiya/): make sushi, rolls and treats, and send your order round on the conveyor belt.

Each app lives in its own folder here, and the whole repository is served by GitHub Pages
(**Settings → Pages → Deploy from a branch → `main` / (root)**), so the apps are at
`https://<username>.github.io/playtime/<app>/`. All the apps share one site, so each keeps
its saved things under its own storage key (`fishbowl.v1`, `pizzeria.v1` and so on).

Every app has a 🏠 button that comes back to this page.

## Shared code

`common/` holds what the apps share. Each app loads it with `../common/...` and lists it in
its own `sw.js`, so it still works offline:

- `draw.js` (`window.Draw`): color helpers (`shade`, `hexToRgb`), a seeded random generator and
  canvas path helpers (`circle`, `ellipse`, `blob`, `poly`, `shine`...).
- `ui.js` (`window.Playtime`): the little synth behind each app's sounds, toasts and bounces,
  the "which one should go?" picker, the resizable panel, keeping the screen on, and
  registering the service worker.
- `share.js`: sharing by link. The shared things are packed into the link after `#share=`
  (compressed), so nothing is sent to the server or stored anywhere. Opening a link is a
  visit: the app shows the shared things, saves nothing, and offers to keep them (cupcakes
  and princesses go onto your shelf, restaurant dishes and meals onto your menu; a forest, jungle or fishbowl replaces yours, after
  asking twice, with the old one kept in storage under `<app>.v1.before`).
- `restaurant.js`: the menu, order ticket, saved meals and serving, for the pizzeria and the
  sushi bar.
- `sw.js`: the offline logic; each app's `sw.js` names its cache and files, then imports it.
- `playtime.css`: the 🏠 button and the picker. `scene.css` is the forest and jungle
  stylesheet; `kitchen.css` holds what the pizzeria and sushi bar styles have in common.

When you change a file in `common/`, bump the cache version in the `sw.js` of every app that
uses it.

To try the apps locally, serve this folder (`python3 -m http.server`) and open
http://localhost:8000/.

To add an app, put it in a new folder, add another `<li>` to the list in `index.html`, and put
its icon in `icons/apps/`. Give it a 🏠 link to `../` and the `common/` files it needs.

The apps used to have their own repositories (and their own addresses, like
`github.io/fishbowl/`); those now only point here. Their history was kept when they moved.

Licensed under CC BY-NC-SA 4.0; see [LICENSE](LICENSE).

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

To add an app, put it in a new folder, add another `<li>` to the list in `index.html`, and put
its icon in `icons/apps/`.

The apps used to have their own repositories (and their own addresses, like
`github.io/fishbowl/`); those now only point here. Their history was kept when they moved.

Licensed under CC BY-NC-SA 4.0; see [LICENSE](LICENSE).

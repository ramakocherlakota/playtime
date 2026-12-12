# Fishbowl

A calm, touch-friendly fish tank for phones and tablets. Make your own fish by choosing a color, pattern, second color and shape, then watch them swim.

- **Tap the water** to drop food. The fish swim over to eat it.
- **Tap a fish** to paint it with the current choices. It does a happy wiggle.
- **Remove…** shows all the animals in the bowl, grouped by kind ("5 fish, 1 turtle"), with a little picture of each one: tap the one that should swim away.
- **Just watch** hides the controls and keeps the screen awake. Tap 🎨 to bring the controls back.
- **Gentle bubble sounds**, off until you tap 🔇 Sound off: an occasional bubble from the tank, a plop when food drops, little bloops when the fish eat.
- No flashing, no scores or timers. Everything is saved on the device. Nothing is sent anywhere.
- Works offline. It can be added to the home screen ("Add to Home Screen" in Safari, "Install app" in Chrome).

## Run locally

It uses files from `../common/`, so serve the whole playtime folder (no build step):

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/fishbowl/.

## Deploy

Part of [Playtime](../): it is deployed with the playtime repository and served at `https://<username>.github.io/playtime/fishbowl/`.

## Adding more animals

`js/creatures.js` has a `KINDS` registry with fish, turtles and jellyfish. Each kind provides `shapes`, a `draw(ctx, creature, pose)` function that draws in unit coordinates facing right, an `extent()` function, and movement hints (`speed`, `wagRate`, `flips`, `drifts`).

## Files

- `index.html`: the page and control panel
- `css/style.css`: layout (bottom panel in portrait, side panel in landscape)
- `js/creatures.js`: drawing for fish shapes and patterns
- `js/app.js`: the tank, movement, food, bubbles, controls and saving
- `sw.js`, `manifest.webmanifest`, `icons/`: offline support and home-screen app
- `../common/` (`draw.js`, `ui.js`, `playtime.css`): code shared with the other Playtime apps

## License

[CC BY-NC-SA 4.0](LICENSE): free to copy, share and change with credit, but not to sell or use commercially. Changed versions must use the same license.

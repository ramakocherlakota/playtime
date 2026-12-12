# Cupcakery

A calm, touch-friendly cupcake decorating app for phones and tablets.

- **Cupcake:** pick the paper color and pattern, and the cake flavor.
- **Frosting:** pick a color (or rainbow) and a style: swirl, dome, rose or drip.
- **Toppings:** pick sprinkles, pearls, a cherry, a berry, hearts, stars, gumdrops, flowers, candy letters or candles, in small, medium or big. Tap the cupcake to add one, and drag to move it. Everything except the berry uses the chosen topping color, which can also be rainbow. Letters come with a keyboard (A–Z, 0–9, ♥ ★ ! ?) for spelling a name or an age.
- **Undo** reverses the last change. **New** starts a fresh cupcake, and Undo can bring the old one back.
- **⭐ Save** puts the cupcake on the shelf. Tap a cupcake on the shelf to decorate it again.

Sounds are off unless turned on with the 🔇 button. They are soft tones, and each topping always plays the same note. There are no timers or scores. Everything is saved on the device and nothing is sent anywhere. It works offline and can be added to the home screen.

## Run locally

It uses files from `../common/`, so serve the whole playtime folder (no build step):

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/cupcakery/.

## Deploy

Part of [Playtime](../): it is deployed with the playtime repository and served at `https://<username>.github.io/playtime/cupcakery/`.

## Files

- `js/cupcake.js`: drawing for liners, cake, frosting styles and toppings (in unit coordinates)
- `js/app.js`: the decorating screen, undo, the shelf and saving
- `css/style.css`: layout (panel below in portrait, beside in landscape)
- `sw.js`, `manifest.webmanifest`, `icons/`: offline support and home-screen app
- `../common/` (`draw.js`, `ui.js`, `playtime.css`): code shared with the other Playtime apps

## License

[CC BY-NC-SA 4.0](LICENSE): free to copy, share and change with credit, but not to sell or use commercially. Changed versions must use the same license.

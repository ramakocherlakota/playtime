# Sushiya

A calm, touch-friendly sushi bar for phones and tablets. Make nigiri, maki rolls, appetizers, desserts and drinks, give each one a name and a price, put them on the menu, then order a meal and watch it go round on the conveyor belt.

Pick what to make with the buttons at the top: 🍣 nigiri, 🍥 maki roll, 🥟 appetizer, 🍡 dessert or 🍵 drink.

- **Plate:** a round, square or long plate (in eight colors), a wooden board, a sushi boat or a big leaf.
- **Nigiri:** one to four pieces, each with its own topping: tuna, salmon, yellowtail, shrimp, eel, sweet egg, octopus, scallop, salmon roe or avocado.
- **Maki roll:** thin, inside out (plain rice, sesame, black sesame, orange roe or green roe on the outside) or big. Four, six or eight pieces, up to three fillings (cucumber, avocado, tuna, salmon, crab, egg, carrot, shrimp tempura, cream cheese, mango) and spicy mayo or sweet sauce on top.
- **Appetizer:** gyoza (three to six, pan fried or steamed, with dipping sauce), tempura (shrimp, sweet potato, pumpkin, green pepper, mushroom), edamame, miso soup, takoyaki with dancing bonito flakes, or seaweed salad.
- **Dessert:** ice cream (one to three scoops: green tea, black sesame, red bean, vanilla, mango, yuzu, cherry blossom, roasted tea), seasonal fruit (spring, summer, autumn or winter), mochi ice cream, dango, dorayaki with a picture on top, taiyaki (with a bite showing the filling) or tempura ice cream.
- **Drink:** green tea, matcha with its whisk, iced barley tea, ramune soda in five flavors, or a melon soda float.
- **Extras:** tap the plate to add wasabi, ginger, a bamboo leaf, a shiso leaf, lemon, soy sauce, chopsticks, sesame, green onion, cherry blossoms, maple leaves, flowers, hearts and stars. Drag to move them. They come in small, medium or big.
- **Names and prices:** tap the sign above the dish (or the Name tab) to type a name, or press 🎲 to make one up, like "Sunny Salmon Nigiri". Pick a price from $1 to $9.
- **Undo** reverses the last change. **New** starts a fresh one, and Undo can bring the old one back.
- **⭐ Save** puts it on the menu. Tap a dish on the menu to make it again, and Save again to update it.
- **Ordering:** press ➕ on menu dishes to add them to the order, which adds up the total. **🍽️ Serve it!** sends the whole order slowly round the conveyor belt, each plate with its name. **Save meal** keeps the order with a name; tap a saved meal to serve it again.

Sounds are off unless turned on with the 🔇 button. They are soft tones, and each extra always plays the same note. There are no timers or scores. Everything is saved on the device and nothing is sent anywhere. It works offline and can be added to the home screen.

## Run locally

It uses files from `../common/`, so serve the whole playtime folder (no build step):

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/sushiya/.

## Deploy

Part of [Playtime](../): it is deployed with the playtime repository and served at `https://<username>.github.io/playtime/sushiya/`.

## Files

- `js/sushi.js`: drawing for every dish, plate and extra (in unit coordinates)
- `js/app.js`: the list of choices for each dish (the pages are built from it), names, prices, undo, the menu, orders, the conveyor belt, meals and saving
- `css/style.css`: layout (panel below in portrait, beside in landscape)
- `sw.js`, `manifest.webmanifest`, `icons/`: offline support and home-screen app
- `../common/` (`draw.js`, `ui.js`, `restaurant.js`, `kitchen.css`, `playtime.css`): code shared with the other Playtime apps

## License

[CC BY-NC-SA 4.0](LICENSE): free to copy, share and change with credit, but not to sell or use commercially. Changed versions must use the same license.

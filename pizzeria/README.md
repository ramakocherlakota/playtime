# Pizzeria

A calm, touch-friendly pizzeria for phones and tablets. Make pizzas, salads, desserts and drinks, give each one a name and a price, put them on the menu, then order a meal and serve it at the table.

Pick what to make with the buttons at the top: 🍕 pizza, 🥗 salad, 🍨 dessert or 🥤 drink.

- **Pizza:** pick the crust (thin, thick, stuffed or whole wheat) and the shape (round, square, heart or a folded calzone). Pick the sauce (tomato, white, pesto, BBQ or none) and the cheese (mozzarella, cheddar, four cheese, goat cheese or none), all over or **half and half**. Toppings: pepperoni, mushroom, olive, pepper, onion, pineapple, ham, sausage, tomato, basil, corn, jalapeño, chicken, spinach, fried egg, anchovy, red pepper flakes, parmesan, oregano, and **letters written in sauce** (tomato, pesto, cheese, BBQ or cream). On the 🔥 Oven tab, bake it in the brick oven until the cheese is bubbly, then cut it into slices or take a slice out.
- **Salad:** pick a bowl color and pattern, and a garlic knot, breadstick or roll on the side. Pick the greens (lettuce, spinach, kale, rocket or mixed) and a dressing (ranch, vinaigrette, Caesar, balsamic or honey mustard), and press **Toss** to mix it. Toppings: tomato, cucumber, carrot, crouton, egg, olive, corn, cheese, avocado, strawberry, blueberries and walnut.
- **Dessert:** gelato, a slice of layer cake (five flavors, any frosting color), tiramisu, a cannoli (choc chip, pistachio or cherry ends), a big cookie (choc chip, double choc, sprinkle or oatmeal) or a fruit cup. Gelato comes in a cone, a cup (in any color) or a glass, with one, two or three scoops: vanilla, chocolate, strawberry, pistachio, mint chip, lemon, blueberry, cookies & cream or bubblegum, and a sauce. Toppings: sprinkles, cherry, wafer, cream, strawberry, choc chips, nuts, mint leaf, cookie, heart, star and a candle.
- **Drink:** lemonade, pink lemonade, orange juice, a milkshake (six flavors), fizzy soda or hot chocolate in a mug, with a striped straw in any color (or none). Toppings: lemon, orange, cherry, cream, a little umbrella, ice, mint, strawberry, marshmallow and sprinkles.
- **Toppings:** tap the dish to add one, and drag to move it. Toppings come in small, medium or big.
- **Names and prices:** tap the sign above the dish (or the Name tab) to type a name, or press 🎲 to make one up, like "Sunny Mushroom Pizza". Pick a price from $1 to $9.
- **Undo** reverses the last change. **New** starts a fresh one, and Undo can bring the old one back.
- **⭐ Save** puts it on the menu. Tap a dish on the menu to make it again, and Save again to update it.
- **Ordering:** press ➕ on menu dishes to add them to the order ticket, which adds up the total. **🍽️ Serve it!** lays the whole order out on a checked tablecloth. **Save meal** keeps the order with a name (like "Birthday Dinner"); tap a saved meal to serve it again.

Sounds are off unless turned on with the 🔇 button. They are soft tones, and each topping always plays the same note. There are no timers or scores. Everything is saved on the device and nothing is sent anywhere. It works offline and can be added to the home screen.

## Run locally

It uses files from `../common/`, so serve the whole playtime folder (no build step):

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/pizzeria/.

## Deploy

Part of [Playtime](../): it is deployed with the playtime repository and served at `https://<username>.github.io/playtime/pizzeria/`.

## Files

- `js/pizza.js`: drawing for pizzas, salads, desserts, drinks and their toppings (in unit coordinates)
- `js/app.js`: making a dish, the oven, names, prices, undo, the menu, orders, meals and saving
- `css/style.css`: layout (panel below in portrait, beside in landscape)
- `sw.js`, `manifest.webmanifest`, `icons/`: offline support and home-screen app
- `../common/` (`draw.js`, `ui.js`, `restaurant.js`, `kitchen.css`, `playtime.css`): code shared with the other Playtime apps

## License

[CC BY-NC-SA 4.0](LICENSE): free to copy, share and change with credit, but not to sell or use commercially. Changed versions must use the same license.

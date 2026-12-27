# Pili Play PH

Prototype storefront for [Pili Play PH](https://www.facebook.com/profile.php?id=61596446412951), an online toy shop in Mandaue City, Cebu.

Live: https://kitdaniellim.github.io/pili-play-ph/

Customers pick toys, fill up the order form, and the site writes the finished order into the shop's Messenger chat. The form applies the shop's own rules: cash only for same-day pick-up, the 8 PM and 9 PM cut-offs, online payment for delivery and later days.

## Run it

```
npm install
npm run dev
npm test
npm run build
```

Pushing to `main` tests, builds and publishes to GitHub Pages.

## Where things are

- `src/config/shop.json`: contact details, cut-off hours, payment methods
- `src/config/products.ts`: toys, prices, designs, photos
- `src/lib/rules.ts`: ordering rules (tested)
- `src/lib/orders.ts`: keeps orders in the customer's browser tab for now. Replace the bodies of `saveOrder` and `getOrder` to use Supabase

Product names, prices and photos come from the shop's Facebook and Instagram posts. The acrylic markers and building blocks have no posted price, so they show "Ask for price".

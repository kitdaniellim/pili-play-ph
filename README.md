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

Pushing to `main` tests, builds and publishes to GitHub Pages. The build also writes the home page into `index.html` (`scripts/prerender.mjs`), so it shows before any script loads.

## Where things are

- `src/config/shop.json`: contact details, cut-off hours, payment methods, gift budget
- `src/config/products.ts`: toys, prices, designs, and which picture sits on which colour
- `src/lib/rules.ts`: ordering rules (tested)
- `src/lib/orders.ts`: keeps orders in the customer's browser tab for now. Replace the bodies of `saveOrder`, `getOrder` and `latestOrder` to use Supabase
- `src/config/songs.ts`: the xylophone's songs
- `src/ui/scenes.tsx`, `src/ui/Basket.tsx`: the flat drawings
- `.env`: the site's address, used for shared links, their previews and the 404 page. Change it when the shop gets its own domain

## Adding a toy

1. Cut it out of the photo and save `public/toys/<name>-s.webp` (560 px) and `-l.webp` (1100 px), or use the whole photo from `public/photos`.
2. Add it to `products.ts`. If the photo sliced the toy, put that side against the tile's edge.
3. Pick a tile colour that isn't the toy's own.
4. Make its share picture with `scripts/share-images.mjs` (the steps are at the top of the file). The build stops if a toy has none. Run it after a price change too, because the price is in the picture.

Product names, prices and photos come from the shop's Facebook and Instagram posts.

## Before launch

Some answers are samples made up for the MVP. Find them all with `grep -rn SAMPLE src/config`, replace them with the shop's own, then remove the `noindex` lines in `index.html` and `scripts/prerender.mjs`. The footer no longer says that details are samples, so don't send the link to customers before this is done:

- prices of the acrylic markers and both building block sizes
- ages and small-parts warnings of the 8-in-1 and food cutting sets
- delivery areas and fee, reply time, what happens with a broken toy, GCash

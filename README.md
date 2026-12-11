# Fasheek Magazine

Fasheek Magazine is a high-fashion styling magazine. December 2026 is **The Future Issue**: long reads, numbered in Roman numerals.

1. **More color.** The black wardrobe is so yesterday.
2. **Fruit.** The animal print is so yesterday.
3. **Hats.** The bare head is so yesterday.

Each story opens on a large photograph. The first paragraphs are free. The rest of the long read sits behind a subscription prompt. The front page also plays two films: the runway, and champagne on the yacht.

## Read it

```bash
npm install
npm run dev
```

The dev server runs at [http://127.0.0.1:3847](http://127.0.0.1:3847).

## Edit the words

Every page has an **Edit** button in the header, beside Search. It opens the lines on that page, including the story itself, the masthead, and the footer. Save keeps your version in this browser. Restore original puts the printed text back.

## Subscription

The opening of a story is free. **Subscribe to continue reading** locks the rest. Monthly is $2.99 and the year is $23, both through Stripe Checkout. Access is saved in the browser that finished checkout. An email address does not open someone else’s subscription. A subscription saved only in the browser, with no Stripe customer, no longer opens the issue.

The published app reads `STRIPE_SECRET_KEY`. That is the secret key from the Stripe dashboard, under Developers and API keys. The first checkout creates the Fasheek Magazine prices in that Stripe account. Set `APP_ORIGIN` to the public site address, with no path, so Stripe can send a subscriber back after checkout. Locally the return stays on this dev server.

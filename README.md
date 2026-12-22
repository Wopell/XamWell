<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/ab6ef9ac-4398-4d36-a30a-61e82cf0f470

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

Checkout works locally without extra setup: if no Mercado Pago token is
configured, the checkout screen asks for one and saves it to `.env`. That form,
and the simulated payment it links to, exist only in `npm run dev`.

## Deploy to Vercel

Vercel builds the store with Vite and publishes each file in `api/` as a serverless
function. `vercel.json` sets the framework, because the Vercel project was created
from an uploaded folder and would publish `public/` instead of the build. Use
Node.js 22 or newer.

Pushes to `main` go live. Pushes to any other branch get their own preview URL.

Set these in **Project Settings → Environment Variables**, then redeploy
(changes don't reach deployments that already exist):

| Variable | Required | Value |
| --- | --- | --- |
| `MERCADOPAGO_ACCESS_TOKEN` | Yes | Access token from the [Mercado Pago developer panel](https://www.mercadopago.com.ar/developers/panel). Use the `APP_USR-…` token for Production and test credentials for Preview. Mark it as Sensitive. |
| `APP_URL` | Yes | Public URL of the store, starting with `https://`. Shoppers return here after paying, and Mercado Pago sends its payment notifications here. |
| `FIREBASE_SERVICE_ACCOUNT` | Yes | Lets the server save orders. Firebase console → Project settings → Service accounts → **Generate new private key**, then paste the whole JSON file as the value. Mark it as Sensitive. |
| `ADMIN_UIDS` | To see orders | Firebase user ids allowed to open the orders page, separated by commas. See [Orders page](#orders-page). |
| `MERCADOPAGO_WEBHOOK_SECRET` | No | Secret key from your Mercado Pago app → Webhooks. When set, notifications without a valid signature are refused. |

If a required one is missing, shoppers see an error with a retry button and the
function's logs say which variable to fix.

`GEMINI_API_KEY` isn't used by the store, so it doesn't need to be set on Vercel.

Then publish the database rules: Firebase console → Firestore → choose the
database named in `firebase-applet-config.json` (`firestoreDatabaseId`) → Rules →
paste `firestore.rules` → **Publish**. Until you do, the old rules stay active
and any registered user can write themselves a paid order.

## Orders

1. Checkout asks for the delivery details, saves the order in the `orders`
   collection as `created` and sends the shopper to Mercado Pago with the order
   number.
2. A payment is recorded by whichever comes first: Mercado Pago's notification
   (`api/mercadopago-webhook.ts`) or the shopper returning to the store
   (`api/confirm-payment.ts`). Both ask Mercado Pago's API for the real payment
   and check its amount before changing the order.
3. The shopper sees the result, and the order appears in their profile.

| `paymentState` | Meaning |
| --- | --- |
| `created` | Went to pay and hasn't yet. Not shown to the shopper. |
| `pending` | Waiting for the money, e.g. cash at Rapipago. Don't ship yet. |
| `approved` | Paid. Ship it. |
| `rejected` | The payment failed. |
| `refunded` | Refunded or charged back. |
| `review` | In dispute, or the amount doesn't cover the order. Check it by hand. |

### Orders page

The store owner manages orders at `/?ver=pedidos`: what to send, to whom and
where, with a button to mark each order as sent and another to message the buyer
on WhatsApp. To get access:

1. Sign up in the store and open `/?ver=pedidos`. The page shows your account id.
2. Add that id to `ADMIN_UIDS` in Vercel and redeploy.

Access goes by account id because Firebase doesn't verify emails at sign-up, so
an email alone doesn't prove who someone is. After the first visit, the profile
also shows a "Pedidos de la tienda" button on that device.

### In the database

To ship an order, look at `delivery`: `method` is `shipping` or `pickup`, and
`phone` is the WhatsApp number to arrange it. Shipping isn't charged at checkout;
the form tells shoppers its cost is arranged separately (`src/components/DeliveryForm.tsx`).

The buyer's email is in `email`. An order paid twice lists the extra payments in
`duplicatePaymentIds`, so you can refund them. `fulfilled` is true once it was
sent or handed over. `todoAt` and `listedAt` are what the orders page sorts by:
`todoAt` exists only while there is something to do with the order.

Test payments may not trigger notifications, and Vercel's Deployment Protection
blocks them on preview deployments. Returning to the store still records the
payment in both cases.

Locally, `FIREBASE_SERVICE_ACCOUNT` in `.env` is optional: without it checkout
works, but orders aren't saved. With it, local purchases go to the real database.

## Prices

Prices (in USD) and the exchange rate are set in `src/data/pricing.ts`. The store
and the server read the same file, and the server ignores any price sent by the
browser. Commit and redeploy to change them.

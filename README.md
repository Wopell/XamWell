# XamWell

Online store for 3D-printed keychains and figures: React and Vite, with Firebase
for accounts and orders, and Mercado Pago for payments.

## Run locally

You need Node.js 22 or newer.

1. `npm install`
2. `npm run dev`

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
| `MERCADOPAGO_ACCESS_TOKEN` | Yes | Access token from the [Mercado Pago developer panel](https://www.mercadopago.com.ar/developers/panel). Production uses the store's real token; Preview uses a test seller's (see [Test payments](#test-payments)). Both start with `APP_USR-`, so the prefix doesn't tell them apart. Mark it as Sensitive. |
| `APP_URL` | Yes | Public URL of the store, starting with `https://`. Shoppers return here after paying, and Mercado Pago sends its payment notifications here. |
| `FIREBASE_SERVICE_ACCOUNT` | Yes | Lets the server save orders. A JSON key of the `xamwell-tienda` service account (Google Cloud console → IAM → Service accounts → Keys), pasted whole. That account can only reach the store's database, unlike the general key the Firebase console offers. Use a different key for Production and Preview. Mark it as Sensitive. |
| `ADMIN_UIDS` | To see orders | Firebase user ids allowed to open the orders page, separated by commas. See [Orders page](#orders-page). |
| `MERCADOPAGO_WEBHOOK_SECRET` | No | Secret key from your Mercado Pago app → Webhooks. When set, notifications without a valid signature are refused. |

If a required one is missing, shoppers see an error with a retry button and the
function's logs say which variable to fix.

Then publish the database rules: Firebase console → Firestore → choose the
database named in `firebase-applet-config.json` (`firestoreDatabaseId`) → Rules →
paste `firestore.rules` → **Publish**. Until you do, the old rules stay active
and any registered user can write themselves a paid order.

### Test payments

Mercado Pago only accepts a test purchase when both sides are test users. In the
developer panel, create a test **seller** and a test **buyer**, then:

1. Sign in to Mercado Pago as the test seller, create an application for Checkout
   Pro there and copy the access token from its **production** credentials. That
   is the Preview token.
2. Pay as the test buyer, with one of Mercado Pago's test cards and `APRO` as the
   cardholder's name to have it approved.

"Una de las partes con la que intentás hacer el pago es de prueba" means the token
or the buyer isn't a test one.

### Sign-in

Shoppers need an account, so turn on **Email/Password** in Firebase console →
Authentication → Sign-in method. While it's off, the store says sign-in is paused.
Password reset emails are sent by Firebase; edit their text and the sender's name
under Authentication → Templates.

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

### Withdrawals ("botón de arrepentimiento")

Argentine law requires a visible link on the first screen where shoppers can undo a
purchase without an account (Disposición 954/2025). It's at `/?ver=arrepentimiento`.
`api/withdrawals.ts` saves each request in the `withdrawals` collection and returns
its code right away.

Requests show up in the orders page under **Arrepentimientos**, and the order itself
warns not to send it. Refund the payment in Mercado Pago, then mark the request as
resolved. The store doesn't send emails: check that tab often and write to the shopper.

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

## Links

Every page has its own address, so any of them can go in a story or a message:
`/?pieza=pulpo` opens a product (the `id` in `src/data/products.ts`) and
`/?ver=coleccion&categoria=Navidad` a category. Changing a product's `id` breaks its
old links: they open the collection instead. The addresses are in `src/lib/navigation.ts`.

## Terms

Delivery times, the exchange period and the seller's details are in
`src/data/policies.ts`. The help page (`/?ver=ayuda`), the checkout and the
withdrawal page read them from there. Fill in `SELLER` to publish who sells, the
CUIT and the support hours.

## Prices

Prices (in USD) and the exchange rate are set in `src/data/pricing.ts`. The store
and the server read the same file, and the server ignores any price sent by the
browser. Commit and redeploy to change them.

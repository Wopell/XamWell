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

Vercel detects the Vite build and publishes `api/create-preference.ts` as a
serverless function. No `vercel.json` is needed.

Set these in **Project Settings → Environment Variables**, then redeploy
(changes don't reach deployments that already exist):

| Variable | Required | Value |
| --- | --- | --- |
| `MERCADOPAGO_ACCESS_TOKEN` | Yes | Access token from the [Mercado Pago developer panel](https://www.mercadopago.com.ar/developers/panel). Use the `APP_USR-…` token for Production and test credentials for Preview. Mark it as Sensitive. |
| `APP_URL` | Yes | Public URL of the store, starting with `https://`. Shoppers return here after paying. |

If either one is missing, shoppers see an error with a retry button and the
function's logs say which variable to fix.

`GEMINI_API_KEY` isn't used by the store, so it doesn't need to be set on Vercel.

## Prices

Prices (in USD) and the exchange rate are set in `src/data/pricing.ts`. The store
and the server read the same file, and the server ignores any price sent by the
browser. Commit and redeploy to change them.

// Vercel serverless function: POST /api/mercadopago-webhook
// Mercado Pago calls it when a payment changes. The address is sent with each
// checkout (server/checkout.ts), so there is nothing to set up in their panel.
import { serverEnv } from '../server/env.js';
import { handleWebhook } from '../server/payments.js';

export async function POST(request: Request): Promise<Response> {
  const body = await request.json().catch(() => null);

  const status = await handleWebhook(
    {
      query: new URL(request.url).searchParams,
      body,
      signature: request.headers.get('x-signature'),
      requestId: request.headers.get('x-request-id'),
    },
    serverEnv(),
  );

  return new Response(null, { status });
}

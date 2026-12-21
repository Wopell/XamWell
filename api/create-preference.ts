// Vercel serverless function: POST /api/create-preference
// `npm run dev` serves the same route from vite.config.ts.
import { createCheckout } from '../server/checkout.js';

export async function POST(request: Request): Promise<Response> {
  const payload = await request.json().catch(() => null);

  const { status, body } = await createCheckout(payload, {
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
    appUrl: process.env.APP_URL,
  });

  return Response.json(body, { status });
}

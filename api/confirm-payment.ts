// Vercel serverless function: POST /api/confirm-payment
// `npm run dev` serves the same route from vite.config.ts.
import { bearerToken, serverEnv } from '../server/env.js';
import { confirmPayment } from '../server/payments.js';

export async function POST(request: Request): Promise<Response> {
  const payload = await request.json().catch(() => null);
  const { accessToken, backend } = serverEnv();

  const { status, body } = await confirmPayment(payload, {
    accessToken,
    backend,
    idToken: bearerToken(request.headers.get('authorization')),
  });

  return Response.json(body, { status });
}

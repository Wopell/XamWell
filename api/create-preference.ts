// Vercel serverless function: POST /api/create-preference
// `npm run dev` serves the same route from vite.config.ts.
import { createCheckout } from '../server/checkout.js';
import { bearerToken, serverEnv } from '../server/env.js';

export async function POST(request: Request): Promise<Response> {
  const payload = await request.json().catch(() => null);
  const { accessToken, appUrl, backend } = serverEnv();

  const { status, body } = await createCheckout(payload, {
    accessToken,
    appUrl,
    backend,
    idToken: bearerToken(request.headers.get('authorization')),
  });

  return Response.json(body, { status });
}

// Vercel serverless function: POST /api/admin-orders
// `npm run dev` serves the same route from vite.config.ts.
import { handleAdminOrders } from '../server/adminOrders.js';
import { bearerToken, serverEnv } from '../server/env.js';

export async function POST(request: Request): Promise<Response> {
  const payload = await request.json().catch(() => null);
  const { adminUids, backend } = serverEnv();

  const { status, body } = await handleAdminOrders(payload, {
    adminUids,
    backend,
    idToken: bearerToken(request.headers.get('authorization')),
  });

  return Response.json(body, { status });
}

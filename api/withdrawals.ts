// Vercel serverless function: POST /api/withdrawals
// `npm run dev` serves the same route from vite.config.ts.
import { serverEnv } from '../server/env.js';
import { requestWithdrawal } from '../server/withdrawals.js';

export async function POST(request: Request): Promise<Response> {
  const payload = await request.json().catch(() => null);
  const { status, body } = await requestWithdrawal(payload, { backend: serverEnv().backend });
  return Response.json(body, { status });
}

// Vercel serverless function: GET /api/exchange-rate
// `npm run dev` serves the same route from vite.config.ts.
import { getExchangeRate } from '../server/exchangeRate.js';

export async function GET(): Promise<Response> {
  const { rate, live } = await getExchangeRate();
  // Vercel keeps the reply for everyone, so visitors don't wait for the services.
  const cache = live ? 's-maxage=600, stale-while-revalidate=3600' : 's-maxage=60';
  return Response.json({ rate }, { headers: { 'Cache-Control': `public, max-age=0, ${cache}` } });
}

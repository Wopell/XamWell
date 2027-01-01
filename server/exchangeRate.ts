// The day's "dólar blue" (selling price), which turns the catalog's USD prices
// into pesos. Both the prices on display and the charge use it.
import { FALLBACK_RATE, RATE_STEP } from '../src/data/pricing.js';

const MAX_AGE = 10 * 60_000;
const TIMEOUT = 3_000;
/** A service that answers but stopped updating is worse than one that is down. */
const MAX_QUOTE_AGE = 7 * 24 * 60 * 60_000;

interface Source {
  url: string;
  read: (data: any) => { value: unknown; updatedAt: unknown };
}

// Public services, no key needed. The first one is used; the second one backs it up.
const SOURCES: Source[] = [
  {
    url: 'https://dolarapi.com/v1/dolares/blue',
    read: (data) => ({ value: data?.venta, updatedAt: data?.fechaActualizacion }),
  },
  {
    url: 'https://api.bluelytics.com.ar/v2/latest',
    read: (data) => ({ value: data?.blue?.value_sell, updatedAt: data?.last_update }),
  },
];

export interface ExchangeRate {
  rate: number;
  /** False when no service could be trusted and this is the last known rate. */
  live: boolean;
}

// Lives as long as the server instance does.
let known: { rate: number; at: number } | null = null;

async function readSource({ url, read }: Source): Promise<number | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { value, updatedAt } = read(await response.json());
    if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new Error('No usable rate in the reply.');
    if (!(Date.now() - Date.parse(String(updatedAt)) < MAX_QUOTE_AGE)) throw new Error(`Outdated rate (${updatedAt}).`);
    return value;
  } catch (err) {
    console.error(`[exchange-rate] ${url}:`, err);
    return null;
  }
}

function chooseQuote(main: number | null, backup: number | null): number | null {
  // Two services that agree are believed whatever the number is.
  if (main !== null && backup !== null && Math.abs(main - backup) <= main * 0.1) return main;
  // Otherwise the number has to make sense. There is more room upwards because
  // the peso only loses value, and selling too cheap is the costly mistake.
  const reference = known?.rate ?? FALLBACK_RATE;
  return [main, backup].find((quote) => quote !== null && quote >= reference * 0.7 && quote <= reference * 3) ?? null;
}

export async function getExchangeRate({ maxAge = MAX_AGE } = {}): Promise<ExchangeRate> {
  if (known && Date.now() - known.at < maxAge) return { rate: known.rate, live: true };

  const [main, backup] = await Promise.all(SOURCES.map(readSource));
  const quote = chooseQuote(main, backup);
  if (quote === null) {
    console.error('[exchange-rate] No service gave a usable rate.');
    return { rate: known?.rate ?? FALLBACK_RATE, live: false };
  }

  known = { rate: Math.round(quote / RATE_STEP) * RATE_STEP, at: Date.now() };
  return { rate: known.rate, live: true };
}

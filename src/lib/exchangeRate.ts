import { FALLBACK_RATE } from '../data/pricing';

async function load(): Promise<number> {
  try {
    const response = await fetch('/api/exchange-rate', { signal: AbortSignal.timeout(8000) });
    const { rate } = await response.json();
    if (typeof rate === 'number' && rate > 0) return rate;
    throw new Error(`Respuesta inesperada (${response.status}).`);
  } catch (err) {
    // Si el servidor cobra con otra cotización, avisa antes de cobrar.
    console.error('No se pudo leer la cotización:', err);
    return FALLBACK_RATE;
  }
}

/** Se pide apenas carga la página, sin esperar a que se dibuje. */
export const currentExchangeRate = load();

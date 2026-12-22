// Creates the Mercado Pago checkout. Shared by the Vercel function
// (api/create-preference.ts) and the dev server middleware (vite.config.ts).
//
// The relative imports here and in src/data/products.ts end in `.js` on purpose:
// Vercel runs these files as native ES modules, where Node needs the extension.
// TypeScript and Vite both resolve `.js` to the `.ts` source.
import { MercadoPagoConfig, Preference } from 'mercadopago';
import { DOLAR_BLUE } from '../src/data/pricing.js';
import { PRODUCTS } from '../src/data/products.js';

const MAX_UNITS = 100;
const LOCAL_APP_URL = 'http://localhost:3000';

const PRODUCTS_BY_ID = new Map(PRODUCTS.map((product) => [product.id, product]));

export type CheckoutErrorCode =
  | 'invalid_cart'
  | 'not_configured'
  | 'invalid_credentials'
  | 'gateway_error';

export interface CheckoutResult {
  status: number;
  body: { init_point: string } | { code: CheckoutErrorCode; error: string };
}

export interface CheckoutConfig {
  accessToken: string | undefined;
  appUrl: string | undefined;
  /** Only the dev server sets this. It allows return URLs that aren't https. */
  localDev?: boolean;
}

// `error` is shown to shoppers as is, so it never carries internal details.
function fail(status: number, code: CheckoutErrorCode, error: string): CheckoutResult {
  return { status, body: { code, error } };
}

function getReturnOrigin({ appUrl, localDev }: CheckoutConfig): string | null {
  try {
    const url = new URL(appUrl ?? '');
    if (url.protocol === 'https:' || (localDev && url.protocol === 'http:')) return url.origin;
  } catch {
    // Missing or malformed: handled below.
  }
  return localDev ? LOCAL_APP_URL : null;
}

function getReturnUrl(origin: string, status: 'success' | 'failure' | 'pending'): string {
  const url = `${origin}/?status=${status}`;
  if (origin.startsWith('https://')) return url;
  // Local development only: Mercado Pago rejects http return URLs, so bounce
  // through an https redirect.
  return `https://httpbin.org/redirect-to?url=${encodeURIComponent(url)}`;
}

/**
 * `payload` is the untrusted request body: `{ productIds: string[] }`, one entry
 * per unit. Names, prices and the exchange rate always come from the catalog on
 * the server, never from the browser.
 */
export async function createCheckout(payload: unknown, config: CheckoutConfig): Promise<CheckoutResult> {
  const productIds = (payload as { productIds?: unknown } | null | undefined)?.productIds;
  if (!Array.isArray(productIds) || productIds.length === 0) {
    return fail(400, 'invalid_cart', 'El carrito está vacío.');
  }
  if (productIds.length > MAX_UNITS) {
    return fail(400, 'invalid_cart', `El carrito supera el máximo de ${MAX_UNITS} unidades por compra.`);
  }

  const quantities = new Map<string, number>();
  for (const id of productIds) {
    if (!PRODUCTS_BY_ID.has(id)) {
      return fail(400, 'invalid_cart', 'Un producto del carrito ya no está disponible.');
    }
    quantities.set(id, (quantities.get(id) ?? 0) + 1);
  }

  const items = [...quantities].map(([id, quantity]) => {
    const product = PRODUCTS_BY_ID.get(id)!;
    return {
      id,
      title: product.name,
      quantity,
      unit_price: Number((product.price * DOLAR_BLUE).toFixed(2)),
      currency_id: 'ARS',
    };
  });

  const unavailable = 'El pago no está disponible en este momento.';

  const accessToken = config.accessToken?.trim();
  if (!accessToken) {
    console.error('[checkout] MERCADOPAGO_ACCESS_TOKEN is not set.');
    return fail(503, 'not_configured', unavailable);
  }

  const origin = getReturnOrigin(config);
  if (!origin) {
    console.error('[checkout] APP_URL must be the public https:// URL of the store.');
    return fail(503, 'not_configured', unavailable);
  }

  try {
    const preference = await new Preference(new MercadoPagoConfig({ accessToken })).create({
      body: {
        items,
        back_urls: {
          success: getReturnUrl(origin, 'success'),
          failure: getReturnUrl(origin, 'failure'),
          pending: getReturnUrl(origin, 'pending'),
        },
        auto_return: 'approved',
      },
    });
    if (!preference.init_point) throw new Error('Mercado Pago returned no init_point.');
    return { status: 200, body: { init_point: preference.init_point } };
  } catch (err) {
    // The SDK throws the API's JSON error body, not an Error, for non-2xx replies.
    console.error('[checkout] Mercado Pago rejected the preference:', err);
    const status = (err as { status?: unknown } | null)?.status;
    if (status === 401 || status === 403) {
      return fail(502, 'invalid_credentials', unavailable);
    }
    return fail(502, 'gateway_error', 'No pudimos conectar con Mercado Pago.');
  }
}

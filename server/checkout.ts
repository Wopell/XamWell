// Creates the Mercado Pago checkout. Shared by the Vercel function
// (api/create-preference.ts) and the dev server middleware (vite.config.ts).
//
// The relative imports here and in src/data/products.ts end in `.js` on purpose:
// Vercel runs these files as native ES modules, where Node needs the extension.
// TypeScript and Vite both resolve `.js` to the `.ts` source.
import { MercadoPagoConfig, Preference } from 'mercadopago';
import { PRODUCTS } from '../src/data/products.js';
import { validateDelivery } from '../src/lib/delivery.js';
import { getExchangeRate } from './exchangeRate.js';
import type { OrderBackend } from './firebaseAdmin.js';
import { createOrder, deleteOrder } from './orders.js';

const MAX_UNITS = 100;
const LOCAL_APP_URL = 'http://localhost:3000';
/** How old the rate may be when it isn't the one the shopper saw. */
const RECHECK_AGE = 30_000;

const PRODUCTS_BY_ID = new Map(PRODUCTS.map((product) => [product.id, product]));

export type CheckoutErrorCode =
  | 'invalid_cart'
  | 'invalid_delivery'
  | 'not_configured'
  | 'auth_required'
  | 'price_changed'
  | 'order_not_saved'
  | 'invalid_credentials'
  | 'gateway_error';

export interface CheckoutResult {
  status: number;
  body: { init_point: string } | { code: CheckoutErrorCode; error: string; exchangeRate?: number };
}

export interface CheckoutConfig {
  accessToken: string | undefined;
  appUrl: string | undefined;
  /** Firebase ID token of the shopper. */
  idToken: string | null | undefined;
  /** Where orders are saved. Without it only the dev server lets people pay. */
  backend: OrderBackend | null;
  /** Only the dev server sets this. It allows return URLs that aren't https and paying without saving the order. */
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

// Not named `status`: Mercado Pago adds its own `status` parameter to this URL.
function getReturnUrl(origin: string, result: 'success' | 'failure' | 'pending', orderId: string | null): string {
  const url = `${origin}/?pago=${result}${orderId ? `&pedido=${orderId}` : ''}`;
  if (origin.startsWith('https://')) return url;
  // Local development only: Mercado Pago rejects http return URLs, so bounce
  // through an https redirect.
  return `https://httpbin.org/redirect-to?url=${encodeURIComponent(url)}`;
}

/**
 * `payload` is the untrusted request body: `{ productIds: string[], delivery, exchangeRate }`,
 * with one id per unit. Names, prices and the exchange rate always come from the
 * server. The browser's `exchangeRate` is the one the shopper saw: it is never
 * charged, only compared, so nobody pays a total they weren't shown.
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

  const { delivery, errors } = validateDelivery((payload as { delivery?: unknown }).delivery);
  if (Object.keys(errors).length > 0) {
    return fail(400, 'invalid_delivery', 'Revisá los datos de entrega.');
  }

  const products = productIds.map((id: string) => PRODUCTS_BY_ID.get(id)!);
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

  const buyer = config.backend ? await config.backend.verifyBuyer(config.idToken) : null;
  if (config.backend && !buyer) return fail(401, 'auth_required', 'Tu sesión venció. Ingresá de nuevo para pagar.');

  const shownRate = (payload as { exchangeRate?: unknown }).exchangeRate;
  let { rate: exchangeRate } = await getExchangeRate();
  // Another server instance may have shown the shopper a newer rate than this one knows.
  if (exchangeRate !== shownRate) ({ rate: exchangeRate } = await getExchangeRate({ maxAge: RECHECK_AGE }));
  if (exchangeRate !== shownRate) {
    const total = products.reduce((sum, product) => sum + product.price, 0) * exchangeRate;
    const result = fail(409, 'price_changed', `La cotización del dólar se actualizó mientras comprabas. El nuevo total es ARS ${total.toLocaleString('es-AR')}.`);
    return { ...result, body: { ...result.body, exchangeRate } };
  }

  const items = [...quantities].map(([id, quantity]) => {
    const product = PRODUCTS_BY_ID.get(id)!;
    return {
      id,
      title: product.name,
      quantity,
      unit_price: Number((product.price * exchangeRate).toFixed(2)),
      currency_id: 'ARS',
    };
  });

  let orderId: string | null = null;
  if (config.backend && buyer) {
    try {
      // Saved before paying, so every payment has an order waiting for it.
      orderId = await createOrder(config.backend.db, { buyer, products, delivery, exchangeRate });
    } catch (err) {
      console.error('[checkout] Could not save the order:', err);
      return fail(503, 'order_not_saved', unavailable);
    }
  } else if (config.localDev) {
    console.warn('[checkout] Development only: paying without saving the order.');
  } else {
    // Never charge for an order the store would lose.
    return fail(503, 'not_configured', unavailable);
  }

  try {
    const preference = await new Preference(new MercadoPagoConfig({ accessToken })).create({
      body: {
        items,
        back_urls: {
          success: getReturnUrl(origin, 'success', orderId),
          failure: getReturnUrl(origin, 'failure', orderId),
          pending: getReturnUrl(origin, 'pending', orderId),
        },
        auto_return: 'approved',
        ...(orderId ? { external_reference: orderId } : {}),
        // Mercado Pago only calls public https addresses.
        ...(orderId && origin.startsWith('https://')
          ? { notification_url: `${origin}/api/mercadopago-webhook?source_news=webhooks` }
          : {}),
      },
    });
    if (!preference.init_point) throw new Error('Mercado Pago returned no init_point.');
    return { status: 200, body: { init_point: preference.init_point } };
  } catch (err) {
    // The SDK throws the API's JSON error body, not an Error, for non-2xx replies.
    console.error('[checkout] Mercado Pago rejected the preference:', err);
    if (orderId) await deleteOrder(config.backend!.db, orderId).catch(() => {});
    const status = (err as { status?: unknown } | null)?.status;
    if (status === 401 || status === 403) {
      return fail(502, 'invalid_credentials', unavailable);
    }
    return fail(502, 'gateway_error', 'No pudimos conectar con Mercado Pago.');
  }
}

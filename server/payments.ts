// What happens after the shopper pays. Two independent paths record a payment:
// Mercado Pago's notification (webhook) and the shopper coming back to the
// store. Either one is enough. Both ask Mercado Pago's API for the real payment,
// so nothing in the incoming request is trusted.
import { InvalidWebhookSignatureError, MercadoPagoConfig, Payment, WebhookSignatureValidator } from 'mercadopago';
import type { OrderBackend } from './firebaseAdmin.js';
import { applyPayment, getOrder, isOrderId, isSettled, toPublicOrder, type GatewayPayment, type PublicOrder } from './orders.js';

const PAYMENT_ID = /^\d{1,20}$/;

function paymentClient(accessToken: string): Payment {
  return new Payment(new MercadoPagoConfig({ accessToken, options: { timeout: 8000 } }));
}

/** null when the payment doesn't exist in this Mercado Pago account. */
async function fetchPayment(accessToken: string, id: string): Promise<GatewayPayment | null> {
  try {
    return await paymentClient(accessToken).get({ id });
  } catch (err) {
    if ((err as { status?: unknown } | null)?.status === 404) return null;
    throw err;
  }
}

// --- Webhook ---

export interface WebhookRequest {
  query: URLSearchParams;
  /** Parsed JSON body, or null. */
  body: unknown;
  signature: string | null;
  requestId: string | null;
}

export interface WebhookConfig {
  accessToken: string | undefined;
  webhookSecret: string | undefined;
  backend: OrderBackend | null;
}

/**
 * Returns the HTTP status for Mercado Pago: 200 means "received, don't resend"
 * and any error makes it try again later.
 */
export async function handleWebhook(request: WebhookRequest, config: WebhookConfig): Promise<number> {
  const body = request.body as { type?: unknown; data?: { id?: unknown } } | null;
  const type = request.query.get('type') ?? body?.type;
  const paymentId = String(request.query.get('data.id') ?? body?.data?.id ?? '');

  if (config.webhookSecret?.trim()) {
    try {
      WebhookSignatureValidator.validate({
        xSignature: request.signature,
        xRequestId: request.requestId,
        dataId: request.query.get('data.id'),
        secret: config.webhookSecret.trim(),
      });
    } catch (err) {
      if (!(err instanceof InvalidWebhookSignatureError)) throw err;
      console.error(`[webhook] Rejected notification: ${err.reason}.`);
      return 401;
    }
  }

  // Other topics (merchant orders, the panel's test button) need no action.
  if (type !== 'payment' || !PAYMENT_ID.test(paymentId)) return 200;

  const accessToken = config.accessToken?.trim();
  if (!accessToken || !config.backend) {
    console.error('[webhook] The store is not configured; the payment was not recorded yet.');
    return 503;
  }

  try {
    const payment = await fetchPayment(accessToken, paymentId);
    if (payment) await applyPayment(config.backend.db, payment);
    return 200;
  } catch (err) {
    console.error(`[webhook] Could not record payment ${paymentId}:`, err);
    return 500;
  }
}

// --- Shopper coming back ---

export interface ConfirmResult {
  status: number;
  body: { order: PublicOrder } | { code: 'not_configured' | 'auth_required' | 'not_found' | 'server_error'; error: string };
}

export interface ConfirmConfig {
  accessToken: string | undefined;
  idToken: string | null | undefined;
  backend: OrderBackend | null;
}

/** `payload` is the untrusted request body: `{ orderId: string, paymentId?: string }`. */
export async function confirmPayment(payload: unknown, config: ConfirmConfig): Promise<ConfirmResult> {
  const { orderId, paymentId } = (payload ?? {}) as { orderId?: unknown; paymentId?: unknown };

  const accessToken = config.accessToken?.trim();
  if (!accessToken || !config.backend) {
    return { status: 503, body: { code: 'not_configured', error: 'No podemos consultar pedidos en este momento.' } };
  }

  try {
    const buyer = await config.backend.verifyBuyer(config.idToken);
    if (!buyer) return { status: 401, body: { code: 'auth_required', error: 'Ingresa a tu cuenta para ver el pedido.' } };

    const { db } = config.backend;
    let order = isOrderId(orderId) ? await getOrder(db, orderId) : null;
    // Same answer for "doesn't exist" and "belongs to someone else".
    if (!order || order.userId !== buyer.uid) {
      return { status: 404, body: { code: 'not_found', error: 'No encontramos ese pedido en tu cuenta.' } };
    }

    if (!isSettled(order.paymentState)) {
      try {
        order = (await refreshFromGateway(accessToken, config.backend, order.id, paymentId)) ?? order;
      } catch (err) {
        // The stored state is still true, and the webhook will bring news.
        console.error(`[orders] Could not check ${order.id} with Mercado Pago:`, err);
      }
    }
    return { status: 200, body: { order: toPublicOrder(order) } };
  } catch (err) {
    console.error('[orders] Could not confirm the payment:', err);
    return { status: 500, body: { code: 'server_error', error: 'No pudimos consultar tu pedido.' } };
  }
}

async function refreshFromGateway(accessToken: string, { db }: OrderBackend, orderId: string, paymentId: unknown) {
  // Direct lookup first: the search index can lag a few seconds behind.
  if (typeof paymentId === 'string' && PAYMENT_ID.test(paymentId)) {
    const payment = await fetchPayment(accessToken, paymentId);
    if (payment?.external_reference === orderId) {
      const updated = await applyPayment(db, payment);
      if (updated && isSettled(updated.paymentState)) return updated;
    }
  }

  const { results } = await paymentClient(accessToken).search({
    options: { external_reference: orderId, sort: 'date_created', criteria: 'asc' },
  });
  for (const payment of results ?? []) await applyPayment(db, payment);
  return getOrder(db, orderId);
}

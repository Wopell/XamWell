// Orders in Firestore. An order is written before the shopper leaves to pay and
// only changes state with what Mercado Pago's API says about its payment.
import { randomUUID } from 'node:crypto';
import { FieldValue, type Firestore, type Timestamp } from 'firebase-admin/firestore';
import type { Delivery } from '../src/lib/delivery.js';
import type { Product } from '../src/types.js';
import type { Buyer } from './firebaseAdmin.js';

export type PaymentState = 'created' | 'pending' | 'approved' | 'rejected' | 'refunded' | 'review';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  image: string;
  color: string;
  emoji: string;
}

/** What the shopper sees. The browser's `DbOrder` (src/lib/dbService.ts) mirrors it. */
export interface PublicOrder {
  id: string;
  userId: string;
  items: OrderItem[];
  /** In USD, like the catalog. */
  total: number;
  /** What Mercado Pago charged, with the exchange rate of that day. */
  totalArs: number;
  exchangeRate: number;
  date: string;
  delivery: Delivery;
  paymentState: PaymentState;
  /** Shipped or handed over. Set by the store owner. */
  fulfilled: boolean;
}

export interface StoredOrder extends PublicOrder {
  /** Without repeats. firestore.rules reads it to allow "verified purchase" reviews. */
  productIds: string[];
  email: string | null;
  paymentId: string | null;
  /** Other approved payments for the same order, to be refunded. */
  duplicatePaymentIds?: string[];
  createdAt?: Timestamp;
  /** Since when the order is in the owner's list. Missing on abandoned checkouts. */
  listedAt?: Timestamp;
  /** Present only while the owner has something to do with the order. */
  todoAt?: Timestamp;
  /** The shopper asked to undo the purchase and it hasn't been resolved (server/withdrawals.ts). */
  withdrawalCode?: string;
}

/** The fields we use from Mercado Pago's payment resource. */
export interface GatewayPayment {
  id?: number | string;
  status?: string;
  external_reference?: string;
  transaction_amount?: number;
  currency_id?: string;
  date_approved?: string | null;
}

const STATE_BY_STATUS: Record<string, PaymentState> = {
  approved: 'approved',
  authorized: 'pending',
  in_process: 'pending',
  pending: 'pending',
  rejected: 'rejected',
  cancelled: 'rejected',
  refunded: 'refunded',
  charged_back: 'refunded',
  in_mediation: 'review',
};

// Money moved: another attempt on the same order must not overwrite these.
const SETTLED = new Set<PaymentState>(['approved', 'refunded', 'review']);

export const isSettled = (state: PaymentState) => SETTLED.has(state);

/** There is money in, so the owner can send the order. */
export const isPaid = (state: PaymentState) => state === 'approved' || state === 'review';

const orderRef = (db: Firestore, id: string) => db.collection('orders').doc(id);

const ORDER_ID = /^XW-[0-9A-F]{10}$/;
export const isOrderId = (value: unknown): value is string => typeof value === 'string' && ORDER_ID.test(value);

export function toPublicOrder(order: StoredOrder): PublicOrder {
  const { id, userId, items, total, totalArs, exchangeRate, date, delivery, paymentState, fulfilled } = order;
  return { id, userId, items, total, totalArs, exchangeRate, date, delivery, paymentState, fulfilled };
}

/** `products` has one entry per unit. */
export async function createOrder(
  db: Firestore,
  { buyer, products, delivery, exchangeRate }: { buyer: Buyer; products: Product[]; delivery: Delivery; exchangeRate: number },
): Promise<string> {
  const id = `XW-${randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
  const total = products.reduce((sum, product) => sum + product.price, 0);

  const order: StoredOrder = {
    id,
    userId: buyer.uid,
    email: buyer.email,
    items: products.map(({ id, name, price, image = '', color, emoji = '' }) => ({ id, name, price, image, color, emoji })),
    productIds: [...new Set(products.map((product) => product.id))],
    total,
    totalArs: Number((total * exchangeRate).toFixed(2)),
    exchangeRate,
    date: new Date().toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires' }),
    delivery,
    paymentState: 'created',
    fulfilled: false,
    paymentId: null,
  };

  // create() fails if the id is taken, instead of overwriting someone's order.
  await orderRef(db, id).create({ ...order, createdAt: FieldValue.serverTimestamp() });
  return id;
}

export async function deleteOrder(db: Firestore, id: string): Promise<void> {
  await orderRef(db, id).delete();
}

export async function getOrder(db: Firestore, id: string): Promise<StoredOrder | null> {
  const snapshot = await orderRef(db, id).get();
  return snapshot.exists ? (snapshot.data() as StoredOrder) : null;
}

/**
 * Records a payment on its order. `payment` must come from Mercado Pago's API,
 * never from a request. Safe to call again with the same payment, and with
 * several payments for one order (a rejected card followed by a good one).
 */
export async function applyPayment(db: Firestore, payment: GatewayPayment): Promise<StoredOrder | null> {
  const orderId = payment.external_reference;
  if (!isOrderId(orderId) || payment.id == null) return null;

  const ref = orderRef(db, orderId);
  const paymentId = String(payment.id);

  return db.runTransaction(async (tx) => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists) return null;
    const order = snapshot.data() as StoredOrder;

    let state = STATE_BY_STATUS[payment.status ?? ''] ?? 'pending';
    if (state === 'approved' && (payment.currency_id !== 'ARS' || Number(payment.transaction_amount) + 0.01 < order.totalArs)) {
      console.error(`[orders] ${orderId}: payment ${paymentId} doesn't cover the order. Review it by hand.`);
      state = 'review';
    }

    if (order.paymentId && order.paymentId !== paymentId) {
      if (isSettled(order.paymentState)) {
        if (state === 'approved') {
          console.error(`[orders] ${orderId} was paid twice. Refund payment ${paymentId}.`);
          tx.update(ref, {
            duplicatePaymentIds: FieldValue.arrayUnion(paymentId),
            todoAt: order.todoAt ?? FieldValue.serverTimestamp(),
          });
        }
        return order;
      }
      // Two open attempts: one waiting for payment beats one that failed.
      if (order.paymentState === 'pending' && state === 'rejected') return order;
    }

    if (order.paymentId === paymentId && order.paymentState === state) return order;

    const change = { paymentState: state, paymentId };
    const now = FieldValue.serverTimestamp();
    const isListed = state !== 'rejected';
    tx.update(ref, {
      ...change,
      updatedAt: now,
      ...(isListed && !order.listedAt ? { listedAt: now } : {}),
      // A dispute needs the owner even if the order was already sent.
      todoAt: state === 'review' || (state === 'approved' && !order.fulfilled) ? (order.todoAt ?? now) : FieldValue.delete(),
      ...(state === 'approved' ? { paidAt: payment.date_approved ?? new Date().toISOString() } : {}),
    });
    return { ...order, ...change };
  });
}

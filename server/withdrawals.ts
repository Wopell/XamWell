// The "botón de arrepentimiento" that Argentine law requires from online stores
// (Disposición 954/2025): anyone can ask to undo a purchase, without an account,
// and gets a code for the request right away. The store owner sees the requests
// on the orders page. The refund itself is made by hand in Mercado Pago.
import { createHash } from 'node:crypto';
import { FieldValue, type Firestore, type Timestamp } from 'firebase-admin/firestore';
import { validateWithdrawal, type WithdrawalRequest } from '../src/lib/withdrawal.js';
import type { OrderBackend } from './firebaseAdmin.js';
import type { PaymentState, StoredOrder } from './orders.js';

// The form is open to anyone. Past this many unanswered requests it's a flood,
// not shoppers, and the form sends people to WhatsApp instead of filling the database.
const MAX_OPEN = 300;
const RECENTLY_RESOLVED = 30;

interface StoredWithdrawal extends WithdrawalRequest {
  code: string;
  createdAt?: Timestamp;
  /** Present only while the owner has to answer it. */
  openAt?: Timestamp;
  /** Present only once it was answered. */
  resolvedAt?: Timestamp;
}

/** What the store owner sees. The browser's `AdminWithdrawal` (src/lib/dbService.ts) mirrors it. */
export interface AdminWithdrawal extends WithdrawalRequest {
  code: string;
  createdAt: number;
  resolved: boolean;
  /** null when the shopper gave no order number, or one that doesn't exist. */
  order: {
    paymentState: PaymentState;
    fulfilled: boolean;
    totalArs: number;
    phone: string;
    /** The request came with the email that placed the order. */
    emailMatches: boolean;
  } | null;
}

export type WithdrawalErrorCode = 'invalid_request' | 'unavailable';

export interface WithdrawalResult {
  status: number;
  body: { code: string } | { code: WithdrawalErrorCode; error: string };
}

const CODE = /^AR-[0-9A-F]{10}$/;
export const isWithdrawalCode = (value: unknown): value is string => typeof value === 'string' && CODE.test(value);

const withdrawals = (db: Firestore) => db.collection('withdrawals');

/**
 * `payload` is the untrusted request body (see `WithdrawalRequest`). The reply is
 * the same whether or not the order exists, so nobody can use it to look up orders.
 */
export async function requestWithdrawal(payload: unknown, { backend }: { backend: OrderBackend | null }): Promise<WithdrawalResult> {
  const { request, errors } = validateWithdrawal(payload);
  if (Object.keys(errors).length > 0) {
    return { status: 400, body: { code: 'invalid_request', error: 'Revisá los datos.' } };
  }

  const unavailable: WithdrawalResult = { status: 503, body: { code: 'unavailable', error: 'No pudimos registrar tu pedido.' } };
  if (!backend) return unavailable;

  try {
    if ((await countOpenWithdrawals(backend.db)) >= MAX_OPEN) {
      console.error(`[withdrawals] ${MAX_OPEN} open requests: refusing new ones until some are resolved.`);
      return unavailable;
    }
    return { status: 200, body: { code: await saveWithdrawal(backend.db, request) } };
  } catch (err) {
    console.error('[withdrawals] Could not save the request:', err);
    return unavailable;
  }
}

async function saveWithdrawal(db: Firestore, request: WithdrawalRequest): Promise<string> {
  // The same request sent twice on the same day (a double click, a retry) gets the same code.
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
  const { name, email, orderId, message } = request;
  const digest = createHash('sha256').update(JSON.stringify([day, name, email, orderId, message])).digest('hex');
  const code = `AR-${digest.slice(0, 10).toUpperCase()}`;

  const ref = withdrawals(db).doc(code);
  const orderRef = orderId ? db.collection('orders').doc(orderId) : null;

  await db.runTransaction(async (tx) => {
    const [existing, order] = await Promise.all([tx.get(ref), orderRef ? tx.get(orderRef) : null]);
    if (existing.exists) return;
    const now = FieldValue.serverTimestamp();
    tx.create(ref, { code, name, email, orderId, message, createdAt: now, openAt: now });
    // Warns the owner on the order itself, so it isn't sent by mistake.
    if (orderRef && order?.exists) tx.update(orderRef, { withdrawalCode: code });
  });
  return code;
}

// `openAt` and `resolvedAt` exist only on the requests each query needs, and ordering
// by a field skips documents without it. That way there are no composite indexes.
export async function countOpenWithdrawals(db: Firestore): Promise<number> {
  return (await withdrawals(db).orderBy('openAt').count().get()).data().count;
}

/** Open requests, oldest first, then the ones resolved last. */
export async function listWithdrawals(db: Firestore): Promise<AdminWithdrawal[]> {
  const [open, resolved] = await Promise.all([
    withdrawals(db).orderBy('openAt', 'asc').limit(MAX_OPEN).get(),
    withdrawals(db).orderBy('resolvedAt', 'desc').limit(RECENTLY_RESOLVED).get(),
  ]);
  const requests = [...open.docs, ...resolved.docs].map((doc) => doc.data() as StoredWithdrawal);

  const orderIds = [...new Set(requests.map((request) => request.orderId).filter(Boolean))];
  const snapshots = orderIds.length > 0 ? await db.getAll(...orderIds.map((id) => db.collection('orders').doc(id))) : [];
  const orders = new Map(snapshots.filter((s) => s.exists).map((s) => [s.id, s.data() as StoredOrder]));

  return requests.map((request) => toAdminWithdrawal(request, orders.get(request.orderId)));
}

function toAdminWithdrawal({ code, name, email, orderId, message, createdAt, resolvedAt }: StoredWithdrawal, order?: StoredOrder): AdminWithdrawal {
  return {
    code,
    name,
    email,
    orderId,
    message,
    createdAt: createdAt?.toMillis() ?? 0,
    resolved: Boolean(resolvedAt),
    order: order
      ? {
          paymentState: order.paymentState,
          fulfilled: order.fulfilled,
          totalArs: order.totalArs,
          phone: order.delivery.phone,
          emailMatches: order.email?.toLowerCase() === email,
        }
      : null,
  };
}

/** Returns false if the request doesn't exist. */
export async function setWithdrawalResolved(db: Firestore, code: string, resolved: boolean): Promise<boolean> {
  const ref = withdrawals(db).doc(code);
  return db.runTransaction(async (tx) => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists) return false;
    const { orderId, createdAt } = snapshot.data() as StoredWithdrawal;
    const orderRef = orderId ? db.collection('orders').doc(orderId) : null;
    const order = orderRef ? await tx.get(orderRef) : null;

    tx.update(ref, {
      resolvedAt: resolved ? FieldValue.serverTimestamp() : FieldValue.delete(),
      // Undoing puts it back in its original place in the list.
      openAt: resolved ? FieldValue.delete() : (createdAt ?? FieldValue.serverTimestamp()),
    });
    if (orderRef && order?.exists) {
      const current = (order.data() as StoredOrder).withdrawalCode;
      if (!resolved) tx.update(orderRef, { withdrawalCode: code });
      else if (current === code) tx.update(orderRef, { withdrawalCode: FieldValue.delete() });
    }
    return true;
  });
}

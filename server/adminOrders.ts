// The store owner's order list. Access is by Firebase user id, not by email:
// Firebase doesn't verify emails at sign-up, so anyone could register the owner's.
import { FieldValue, type Firestore, type Query } from 'firebase-admin/firestore';
import type { OrderBackend } from './firebaseAdmin.js';
import { isOrderId, isPaid, toPublicOrder, type PublicOrder, type StoredOrder } from './orders.js';
import { countOpenWithdrawals, isWithdrawalCode, listWithdrawals, setWithdrawalResolved, type AdminWithdrawal } from './withdrawals.js';

const PAGE_SIZE = 50;
const MAX_TODO = 200;

export interface AdminOrder extends PublicOrder {
  email: string | null;
  paymentId: string | null;
  duplicatePaymentIds: string[];
  createdAt: number;
  /** In the owner's to-do list. */
  todo: boolean;
  /** Set while the shopper is waiting to undo the purchase: don't send it. */
  withdrawalCode: string | null;
}

export type AdminErrorCode = 'not_configured' | 'auth_required' | 'forbidden' | 'invalid_request' | 'not_found' | 'not_paid' | 'server_error';

export interface AdminResult {
  status: number;
  body:
    | { orders: AdminOrder[]; nextCursor: string | null; openWithdrawals: number }
    | { order: AdminOrder }
    | { withdrawals: AdminWithdrawal[] }
    | { resolved: boolean }
    | { code: AdminErrorCode; error: string };
}

export interface AdminConfig {
  idToken: string | null | undefined;
  /** Comma-separated Firebase user ids. */
  adminUids: string | undefined;
  backend: OrderBackend | null;
}

const fail = (status: number, code: AdminErrorCode, error: string): AdminResult => ({ status, body: { code, error } });

function toAdminOrder(order: StoredOrder): AdminOrder {
  return {
    ...toPublicOrder(order),
    email: order.email,
    paymentId: order.paymentId,
    duplicatePaymentIds: order.duplicatePaymentIds ?? [],
    createdAt: order.createdAt?.toMillis() ?? 0,
    todo: Boolean(order.todoAt),
    withdrawalCode: order.withdrawalCode ?? null,
  };
}

/**
 * `payload` is the untrusted request body, one of:
 * `{ action: 'list', view: 'todo' | 'all', cursor?: string }`
 * `{ action: 'fulfill', orderId: string, fulfilled: boolean }`
 * `{ action: 'withdrawals' }`
 * `{ action: 'resolve-withdrawal', code: string, resolved: boolean }`
 */
export async function handleAdminOrders(payload: unknown, config: AdminConfig): Promise<AdminResult> {
  if (!config.backend) return fail(503, 'not_configured', 'Falta configurar FIREBASE_SERVICE_ACCOUNT en el servidor.');

  try {
    const user = await config.backend.verifyBuyer(config.idToken);
    if (!user) return fail(401, 'auth_required', 'Ingresá con la cuenta de la tienda.');
    const admins = (config.adminUids ?? '').split(',').map((uid) => uid.trim()).filter(Boolean);
    if (!admins.includes(user.uid)) return fail(403, 'forbidden', 'Esta cuenta no administra la tienda.');

    const request = (payload ?? {}) as Record<string, unknown>;
    const { db } = config.backend;
    if (request.action === 'list') {
      const [orders, openWithdrawals] = await Promise.all([
        listOrders(db, request.view === 'all' ? 'all' : 'todo', request.cursor),
        countOpenWithdrawals(db),
      ]);
      return { status: 200, body: { ...orders, openWithdrawals } };
    }
    if (request.action === 'fulfill' && isOrderId(request.orderId) && typeof request.fulfilled === 'boolean') {
      return await setFulfilled(db, request.orderId, request.fulfilled);
    }
    if (request.action === 'withdrawals') return { status: 200, body: { withdrawals: await listWithdrawals(db) } };
    if (request.action === 'resolve-withdrawal' && isWithdrawalCode(request.code) && typeof request.resolved === 'boolean') {
      const found = await setWithdrawalResolved(db, request.code, request.resolved);
      return found ? { status: 200, body: { resolved: request.resolved } } : fail(404, 'not_found', 'Ese pedido de arrepentimiento ya no existe.');
    }
    return fail(400, 'invalid_request', 'No entendimos el pedido.');
  } catch (err) {
    console.error('[admin] Could not handle the request:', err);
    return fail(500, 'server_error', 'No pudimos consultar los pedidos.');
  }
}

// `todoAt` and `listedAt` exist only on the orders each list needs, and ordering
// by a field skips documents without it. That way neither list needs a composite
// index, and abandoned checkouts are never read.
async function listOrders(db: Firestore, view: 'todo' | 'all', cursor: unknown) {
  const orders = db.collection('orders');
  if (view === 'todo') {
    const snapshot = await orders.orderBy('todoAt', 'asc').limit(MAX_TODO).get();
    return { orders: snapshot.docs.map((doc) => toAdminOrder(doc.data() as StoredOrder)), nextCursor: null };
  }

  let query: Query = orders.orderBy('listedAt', 'desc').limit(PAGE_SIZE);
  if (isOrderId(cursor)) {
    const last = await orders.doc(cursor).get();
    if (last.exists) query = query.startAfter(last);
  }
  const { docs } = await query.get();
  return {
    orders: docs.map((doc) => toAdminOrder(doc.data() as StoredOrder)),
    nextCursor: docs.length === PAGE_SIZE ? docs[docs.length - 1].id : null,
  };
}

async function setFulfilled(db: Firestore, orderId: string, fulfilled: boolean): Promise<AdminResult> {
  const ref = db.collection('orders').doc(orderId);
  return db.runTransaction(async (tx): Promise<AdminResult> => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists) return fail(404, 'not_found', 'Ese pedido ya no existe.');
    const order = snapshot.data() as StoredOrder;
    if (!isPaid(order.paymentState)) {
      return fail(409, 'not_paid', 'Este pedido todavía no tiene un pago aprobado.');
    }

    tx.update(ref, {
      fulfilled,
      fulfilledAt: fulfilled ? FieldValue.serverTimestamp() : null,
      // Undoing puts it back in its original place in the list.
      todoAt: fulfilled ? FieldValue.delete() : (order.listedAt ?? FieldValue.serverTimestamp()),
    });
    return { status: 200, body: { order: { ...toAdminOrder({ ...order, fulfilled }), todo: !fulfilled } } };
  });
}

import { db, auth } from './firebase';
import type { Delivery } from './delivery';
import type { WithdrawalRequest } from './withdrawal';
import { collection, getDocs, query, where, doc, setDoc, getDoc, writeBatch } from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export type PaymentState = 'created' | 'pending' | 'approved' | 'rejected' | 'refunded' | 'review';

// Los escribe solo el servidor (server/orders.ts), con lo que confirma Mercado Pago.
export interface DbOrder {
  id: string;
  userId: string;
  items: { id: string; name: string; price: number; image: string; color: string; emoji: string }[];
  /** En USD, como el catálogo. */
  total: number;
  /** Lo que se cobró, con la cotización de ese día. */
  totalArs: number;
  exchangeRate: number;
  date: string;
  delivery: Delivery;
  paymentState: PaymentState;
  /** Enviado o entregado. */
  fulfilled: boolean;
  /** Código del pedido de arrepentimiento, mientras está sin resolver. */
  withdrawalCode?: string | null;
}

/** Lo que ve la tienda (server/adminOrders.ts). */
export interface AdminOrder extends DbOrder {
  email: string | null;
  paymentId: string | null;
  duplicatePaymentIds: string[];
  createdAt: number;
  todo: boolean;
}

/** Pedido de arrepentimiento, como lo ve la tienda (server/withdrawals.ts). */
export interface AdminWithdrawal extends WithdrawalRequest {
  code: string;
  createdAt: number;
  resolved: boolean;
  /** null si no puso el número de pedido, o si ese número no existe. */
  order: { paymentState: PaymentState; fulfilled: boolean; totalArs: number; phone: string; emailMatches: boolean } | null;
}

export type AdminRequest =
  | { action: 'list'; view: 'todo' | 'all'; cursor?: string }
  | { action: 'fulfill'; orderId: string; fulfilled: boolean }
  | { action: 'withdrawals' }
  | { action: 'resolve-withdrawal'; code: string; resolved: boolean };

export interface AdminResponse {
  orders?: AdminOrder[];
  nextCursor?: string | null;
  openWithdrawals?: number;
  order?: AdminOrder;
  withdrawals?: AdminWithdrawal[];
  resolved?: boolean;
  code?: string;
  error?: string;
}

export interface DbReview {
  id: string;
  productId: string;
  userId: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
  likes: number;
}

// Versiones anteriores guardaban acá cuentas (con la contraseña a la vista) y reseñas
// cuando Firebase no respondía. Ya no se usan: se borran de los navegadores que las tengan.
try {
  ['xamwell_users', 'xamwell_logged_in', 'xamwell_reviews'].forEach((key) => localStorage.removeItem(key));
} catch {
  /* almacenamiento no disponible: no hay nada que borrar */
}

/** Los datos de la cuenta. Si la base no responde, alcanza con lo que sabe Firebase Auth. */
async function loadProfile(user: User): Promise<UserProfile> {
  try {
    const snapshot = await getDoc(doc(db, 'users', user.uid));
    if (snapshot.exists()) return snapshot.data() as UserProfile;
  } catch (e) {
    console.warn('Could not read the user profile:', e);
  }
  return {
    uid: user.uid,
    email: user.email || '',
    displayName: user.displayName || user.email?.split('@')[0] || 'Usuario',
    createdAt: new Date(user.metadata.creationTime ?? Date.now()).toLocaleDateString('es-AR'),
  };
}

export const dbService = {
  // --- CUENTAS ---
  // Los errores de Firebase llegan a quien llama: authErrorMessage() los traduce.

  async register(name: string, email: string, password: string): Promise<UserProfile> {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    const profile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      displayName: name,
      createdAt: new Date().toLocaleDateString('es-AR'),
    };
    // La cuenta ya existe: si falla el nombre o el perfil, igual se puede comprar.
    await Promise.all([updateProfile(user, { displayName: name }), setDoc(doc(db, 'users', user.uid), profile)]).catch((e) =>
      console.warn('Could not save the user profile:', e),
    );
    return profile;
  },

  async login(email: string, password: string): Promise<UserProfile> {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    return loadProfile(user);
  },

  /** Manda el correo para elegir otra contraseña. No revela si esa cuenta existe. */
  async resetPassword(email: string): Promise<void> {
    auth.languageCode = 'es';
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (e) {
      if ((e as { code?: string }).code !== 'auth/user-not-found') throw e;
    }
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },

  onAuthChange(callback: (user: UserProfile | null) => void): () => void {
    return onAuthStateChanged(auth, async (user) => callback(user ? await loadProfile(user) : null));
  },

  // --- ORDERS / HISTORIAL DE PEDIDOS ---
  
  /** Token que le demuestra al servidor quién está comprando. */
  async getIdToken(): Promise<string | null> {
    return (await auth.currentUser?.getIdToken()) ?? null;
  },

  /** Pedidos con un pago hecho o en curso. No incluye los que se abandonaron sin pagar. */
  async getUserOrders(userId: string): Promise<DbOrder[]> {
    if (auth.currentUser?.uid !== userId) return [];
    const snap = await getDocs(query(collection(db, 'orders'), where('userId', '==', userId)));
    return snap.docs
      .map((d) => d.data() as DbOrder & { createdAt?: { toMillis(): number } })
      .filter((o) => ['approved', 'pending', 'review', 'refunded'].includes(o.paymentState))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  },

  /** Le pide al servidor que verifique con Mercado Pago el pago de un pedido. */
  confirmPayment(orderId: string, paymentId: string | null): Promise<{ order?: DbOrder; code?: string }> {
    return this.callServer('/api/confirm-payment', { orderId, paymentId: paymentId ?? undefined });
  },

  /** Pedidos de la tienda. El servidor solo responde a las cuentas de ADMIN_UIDS. */
  adminOrders(request: AdminRequest): Promise<AdminResponse> {
    return this.callServer('/api/admin-orders', request);
  },

  /** Registra un pedido de arrepentimiento. No hace falta tener cuenta. Si sale bien, `code` es su código y no hay `error`. */
  requestWithdrawal(request: WithdrawalRequest): Promise<{ code?: string; error?: string }> {
    return this.callServer('/api/withdrawals', request);
  },

  /** Llama a una función de api/ con la sesión actual. Nunca lanza: los errores vienen en `code`. */
  async callServer(url: string, body: unknown): Promise<any> {
    try {
      const token = await this.getIdToken();
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(body),
      });
      return await response.json();
    } catch (e) {
      console.error(`Error calling ${url}:`, e);
      return { code: 'server_error', error: 'No pudimos conectar con el servidor.' };
    }
  },

  // --- REVIEWS / COMENTARIOS ---
  
  async getReviews(productId: string): Promise<DbReview[]> {
    const snap = await getDocs(query(collection(db, 'reviews'), where('productId', '==', productId)));
    return snap.docs
      .map((d) => ({ ...d.data(), id: d.id }) as DbReview)
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  async submitReview(productId: string, userId: string, userName: string, rating: number, comment: string, purchaseOrderId: string | null): Promise<DbReview> {
    const review: DbReview = {
      id: 'rev-' + Math.random().toString(36).substr(2, 9),
      productId,
      userId,
      name: userName.slice(0, 100),
      rating,
      comment: comment.trim(),
      date: new Date().toLocaleDateString('es-AR'),
      verified: purchaseOrderId !== null,
      likes: 0
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'reviews', review.id), review);
    // firestore.rules comprueba la compra con este pedido. Va aparte porque la reseña es pública.
    if (purchaseOrderId) batch.set(doc(db, 'reviews', review.id, 'private', 'purchase'), { orderId: purchaseOrderId });
    await batch.commit();
    return review;
  },

  /** Número de un pedido pagado del usuario que incluye el producto, o null si no lo compró. */
  async findPurchase(userId: string, productId: string): Promise<string | null> {
    const orders = await this.getUserOrders(userId);
    return orders.find(order => order.paymentState === 'approved' && order.items.some(item => item.id === productId))?.id ?? null;
  }
};

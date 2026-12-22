import { db, auth } from './firebase';
import type { Delivery } from './delivery';
import { collection, addDoc, getDocs, query, where, orderBy, doc, setDoc, getDoc, writeBatch } from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged, 
  updateProfile 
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
}

/** Lo que ve la tienda (server/adminOrders.ts). */
export interface AdminOrder extends DbOrder {
  email: string | null;
  paymentId: string | null;
  duplicatePaymentIds: string[];
  createdAt: number;
  todo: boolean;
}

export type AdminRequest =
  | { action: 'list'; view: 'todo' | 'all'; cursor?: string }
  | { action: 'fulfill'; orderId: string; fulfilled: boolean };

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

// LocalStorage key constants for fallback persistence
const LS_USERS = 'xamwell_users';
const LS_LOGGED_IN = 'xamwell_logged_in';
const LS_REVIEWS = 'xamwell_reviews';

// Helper to determine if we should fallback to localStorage
let useFallback = false;

// Initialize mock localStorage database if empty
if (!localStorage.getItem(LS_USERS)) localStorage.setItem(LS_USERS, JSON.stringify([]));
if (!localStorage.getItem(LS_REVIEWS)) localStorage.setItem(LS_REVIEWS, JSON.stringify([]));

export const dbService = {
  // --- AUTHENTICATION ---
  
  async register(name: string, email: string, password: string): Promise<UserProfile> {
    if (!useFallback) {
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName: name });
        
        const profile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          displayName: name,
          createdAt: new Date().toLocaleDateString('es-AR')
        };
        
        // Write profile to Firestore
        try {
          await setDoc(doc(db, 'users', user.uid), profile);
        } catch (e) {
          console.warn('Failed to write user profile to Firestore, fallback local save');
        }
        
        return profile;
      } catch (error) {
        console.error('Firebase Register Error:', error);
        // Fallback if Firebase fails/offline
        if (error instanceof Error && (error.message.includes('network') || error.message.includes('auth/'))) {
          throw error; // Propagate auth errors (e.g. email-already-in-use)
        }
        useFallback = true;
      }
    }
    
    // LocalStorage Fallback Flow
    const users = JSON.parse(localStorage.getItem(LS_USERS) || '[]');
    if (users.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('auth/email-already-in-use: El correo ya está registrado.');
    }
    
    const uid = 'local-uid-' + Math.random().toString(36).substr(2, 9);
    const profile: UserProfile = {
      uid,
      email,
      displayName: name,
      createdAt: new Date().toLocaleDateString('es-AR')
    };
    
    users.push({ ...profile, password });
    localStorage.setItem(LS_USERS, JSON.stringify(users));
    localStorage.setItem(LS_LOGGED_IN, JSON.stringify(profile));
    return profile;
  },

  async login(email: string, password: string): Promise<UserProfile> {
    if (!useFallback) {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        let profile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || user.email?.split('@')[0] || 'Usuario',
          createdAt: new Date().toLocaleDateString('es-AR')
        };
        
        // Fetch profile from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            profile = userDoc.data() as UserProfile;
          }
        } catch (e) {
          console.warn('Failed to fetch user profile from Firestore');
        }
        
        return profile;
      } catch (error) {
        console.error('Firebase Login Error:', error);
        if (error instanceof Error && error.message.includes('auth/')) {
          throw error; // Propagate credentials issues
        }
        useFallback = true;
      }
    }
    
    // LocalStorage Fallback Flow
    const users = JSON.parse(localStorage.getItem(LS_USERS) || '[]');
    const user = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      throw new Error('auth/invalid-credential: Las credenciales son incorrectas.');
    }
    
    const profile: UserProfile = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      createdAt: user.createdAt
    };
    
    localStorage.setItem(LS_LOGGED_IN, JSON.stringify(profile));
    return profile;
  },

  async logout(): Promise<void> {
    if (!useFallback) {
      try {
        await firebaseSignOut(auth);
      } catch (e) {
        console.error('Firebase Logout Error:', e);
      }
    }
    localStorage.removeItem(LS_LOGGED_IN);
  },

  onAuthChange(callback: (user: UserProfile | null) => void): () => void {
    // Listen to Firebase auth state
    const unsubscribeFirebase = onAuthStateChanged(auth, async (user) => {
      if (user && !useFallback) {
        let profile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || user.email?.split('@')[0] || 'Usuario',
          createdAt: new Date().toLocaleDateString('es-AR')
        };
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            profile = userDoc.data() as UserProfile;
          }
        } catch (e) {
          console.warn('Could not read user doc from Firestore');
        }
        callback(profile);
      } else {
        // Fallback to LocalStorage login state
        const localUser = localStorage.getItem(LS_LOGGED_IN);
        if (localUser) {
          callback(JSON.parse(localUser));
        } else {
          callback(null);
        }
      }
    });

    return () => {
      unsubscribeFirebase();
    };
  },

  // --- ORDERS / HISTORIAL DE PEDIDOS ---
  
  /** Token que le demuestra al servidor quién está comprando. */
  async getIdToken(): Promise<string | null> {
    return (await auth.currentUser?.getIdToken()) ?? null;
  },

  /** Pedidos con un pago hecho o en curso. No incluye los que se abandonaron sin pagar. */
  async getUserOrders(userId: string): Promise<DbOrder[]> {
    // Los usuarios de respaldo (localStorage) no existen en Firebase.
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
  adminOrders(request: AdminRequest): Promise<{ orders?: AdminOrder[]; nextCursor?: string | null; order?: AdminOrder; code?: string; error?: string }> {
    return this.callServer('/api/admin-orders', request);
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
    if (!useFallback) {
      try {
        const q = query(collection(db, 'reviews'), where('productId', '==', productId));
        const snap = await getDocs(q);
        const reviewsList: DbReview[] = [];
        snap.forEach(doc => {
          reviewsList.push({ ...doc.data(), id: doc.id } as DbReview);
        });
        
        // Sort by date descending
        reviewsList.sort((a, b) => b.date.localeCompare(a.date));
        return reviewsList;
      } catch (e) {
        console.warn('Firestore getReviews failed, falling back to LocalStorage', e);
        useFallback = true;
      }
    }

    // Fallback load from LocalStorage
    const reviews = JSON.parse(localStorage.getItem(LS_REVIEWS) || '[]');
    return reviews.filter((r: DbReview) => r.productId === productId).reverse();
  },

  async submitReview(productId: string, userId: string, userName: string, rating: number, comment: string, purchaseOrderId: string | null): Promise<DbReview> {
    const review: DbReview = {
      id: 'rev-' + Math.random().toString(36).substr(2, 9),
      productId,
      userId,
      name: userName,
      rating,
      comment,
      date: new Date().toLocaleDateString('es-AR'),
      verified: purchaseOrderId !== null,
      likes: 0
    };

    if (!useFallback) {
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'reviews', review.id), review);
        // firestore.rules comprueba la compra con este pedido. Va aparte porque la reseña es pública.
        if (purchaseOrderId) batch.set(doc(db, 'reviews', review.id, 'private', 'purchase'), { orderId: purchaseOrderId });
        await batch.commit();
        return review;
      } catch (e) {
        console.warn('Firestore submitReview failed, falling back to LocalStorage', e);
        useFallback = true;
      }
    }

    // Fallback save to LocalStorage
    const reviews = JSON.parse(localStorage.getItem(LS_REVIEWS) || '[]');
    reviews.push(review);
    localStorage.setItem(LS_REVIEWS, JSON.stringify(reviews));
    return review;
  },

  /** Número de un pedido pagado del usuario que incluye el producto, o null si no lo compró. */
  async findPurchase(userId: string, productId: string): Promise<string | null> {
    const orders = await this.getUserOrders(userId);
    return orders.find(order => order.paymentState === 'approved' && order.items.some(item => item.id === productId))?.id ?? null;
  }
};

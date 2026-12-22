// Server-side Firebase: checks who is buying and is the only writer of orders.
// The Admin SDK bypasses firestore.rules, so browsers can be denied all writes.
//
// firebase-admin stays on version 13: 14 loads an ES module with require(), which
// Vercel rejects (ERR_REQUIRE_ESM) even though Node accepts it locally. To check a
// new version, load the api/ files with `node --no-experimental-require-module`.
import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import firebaseConfig from '../firebase-applet-config.json' with { type: 'json' };

export interface Buyer {
  uid: string;
  email: string | null;
}

export interface OrderBackend {
  db: Firestore;
  /** The signed-in shopper, or null if the session is missing or expired. */
  verifyBuyer(idToken: string | null | undefined): Promise<Buyer | null>;
}

const APP_NAME = 'xamwell-orders';

/**
 * `serviceAccount` is the JSON key from the Firebase console, as one string.
 * Returns null (and logs why) when it is missing or unusable.
 */
export function getOrderBackend(serviceAccount: string | undefined): OrderBackend | null {
  if (!serviceAccount?.trim()) {
    console.error('[orders] FIREBASE_SERVICE_ACCOUNT is not set.');
    return null;
  }

  try {
    if (!getApps().some((app) => app.name === APP_NAME)) {
      const key = JSON.parse(serviceAccount);
      if (key.project_id !== firebaseConfig.projectId) {
        throw new Error(`the key belongs to another project; expected "${firebaseConfig.projectId}"`);
      }
      initializeApp({ credential: cert(key), projectId: key.project_id }, APP_NAME);
    }
  } catch (err) {
    // JSON.parse errors can quote the input, so never log them: it is a secret.
    const reason = err instanceof SyntaxError ? 'it is not valid JSON' : (err as Error).message;
    console.error(`[orders] FIREBASE_SERVICE_ACCOUNT can't be used: ${reason}.`);
    return null;
  }

  const app = getApp(APP_NAME);
  return {
    db: getFirestore(app, firebaseConfig.firestoreDatabaseId),
    async verifyBuyer(idToken) {
      if (!idToken) return null;
      try {
        const { uid, email } = await getAuth(app).verifyIdToken(idToken);
        return { uid, email: email ?? null };
      } catch {
        return null;
      }
    },
  };
}

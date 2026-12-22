// Environment of the Vercel functions in api/.
import { getOrderBackend } from './firebaseAdmin.js';

export const serverEnv = () => ({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
  webhookSecret: process.env.MERCADOPAGO_WEBHOOK_SECRET,
  appUrl: process.env.APP_URL,
  adminUids: process.env.ADMIN_UIDS,
  backend: getOrderBackend(process.env.FIREBASE_SERVICE_ACCOUNT),
});

/** Token from an `Authorization: Bearer …` header. */
export function bearerToken(header: string | null | undefined): string | null {
  return header?.match(/^Bearer (\S+)$/)?.[1] ?? null;
}

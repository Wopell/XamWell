import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Clock, Loader2, LogIn } from 'lucide-react';
import { dbService, DbOrder, PaymentState, UserProfile } from '../lib/dbService';
import { EASE_OUT } from '../lib/motion';
import { DeliverySummary } from './DeliverySummary';

export interface PaymentReturn {
  /** Lo que dice la URL de vuelta. Solo orienta: el estado real lo da el servidor. */
  result: string;
  orderId: string | null;
  paymentId: string | null;
}

interface PaymentResultViewProps {
  payment: PaymentReturn;
  currentUser: UserProfile | null;
  /** false mientras Firebase todavía está recuperando la sesión. */
  authReady: boolean;
  onOrder: (order: DbOrder) => void;
  onLogin: () => void;
  onGoToOrders: () => void;
  onBackToCart: () => void;
  onShop: () => void;
}

type Screen = 'checking' | 'signed-out' | 'not-found' | 'error' | PaymentState;

// Mercado Pago puede tardar unos segundos en mostrar un pago recién hecho.
const RETRY_DELAYS_MS = [2000, 3000, 4000];

const formatArs = (value: number) => `ARS ${value.toLocaleString('es-AR')}`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const COPY: Record<Exclude<Screen, 'checking'>, { title: string; text: string }> = {
  approved: {
    title: '¡Gracias por tu compra!',
    text: 'Tu pago fue aprobado y ya registramos el pedido. Lo empezamos a preparar.',
  },
  pending: {
    title: 'Tu pago está pendiente',
    text: 'Guardamos tu pedido. Lo confirmamos solos apenas Mercado Pago nos avise que se acreditó.',
  },
  review: {
    title: 'Estamos revisando tu pago',
    text: 'Recibimos tu pago, pero hay algo que tenemos que verificar. No hace falta que pagues de nuevo.',
  },
  refunded: {
    title: 'Este pago fue devuelto',
    text: 'Mercado Pago devolvió el dinero de este pedido.',
  },
  rejected: {
    title: 'El pago no se completó',
    text: 'Mercado Pago no aprobó ningún pago para este pedido. Tu carrito sigue guardado para que lo intentes de nuevo.',
  },
  created: {
    title: 'Todavía no vemos tu pago',
    text: 'Si acabas de pagar, puede tardar unos minutos: el pedido va a aparecer solo en tu perfil. Si no llegaste a pagar, tu carrito sigue guardado.',
  },
  'signed-out': {
    title: 'Ingresa para ver tu pedido',
    text: 'Necesitamos saber que eres tú para mostrarte el estado de la compra.',
  },
  'not-found': {
    title: 'No encontramos ese pedido',
    text: 'Puede que hayas comprado con otra cuenta. Si ya pagaste, revisa el comprobante de Mercado Pago y escríbenos.',
  },
  error: {
    title: 'No pudimos consultar tu pedido',
    text: 'Es un problema nuestro, no de tu pago. Prueba de nuevo en unos segundos.',
  },
};

export function PaymentResultView({
  payment, currentUser, authReady, onOrder, onLogin, onGoToOrders, onBackToCart, onShop,
}: PaymentResultViewProps) {
  const [screen, setScreen] = useState<Screen>('checking');
  const [order, setOrder] = useState<DbOrder | null>(null);
  const [attempt, setAttempt] = useState(0);
  const uid = currentUser?.uid;

  useEffect(() => {
    if (!authReady) return;
    if (!payment.orderId) {
      setScreen('not-found');
      return;
    }
    if (!uid) {
      setScreen('signed-out');
      return;
    }

    let cancelled = false;
    const check = async () => {
      setScreen('checking');
      for (let i = 0; ; i++) {
        const { order: found, code } = await dbService.confirmPayment(payment.orderId!, payment.paymentId);
        if (cancelled) return;
        if (!found) {
          setScreen(code === 'auth_required' ? 'signed-out' : code === 'not_found' ? 'not-found' : 'error');
          return;
        }
        // Volvió diciendo que pagó y aún no hay pago: insistir un poco.
        if (found.paymentState === 'created' && payment.result !== 'failure' && i < RETRY_DELAYS_MS.length) {
          await wait(RETRY_DELAYS_MS[i]);
          if (cancelled) return;
          continue;
        }
        setOrder(found);
        setScreen(found.paymentState === 'created' && payment.result === 'failure' ? 'rejected' : found.paymentState);
        onOrder(found);
        return;
      }
    };
    check();
    return () => {
      cancelled = true;
    };
  }, [authReady, uid, payment, attempt]);

  const isOrderPlaced = screen === 'approved' || screen === 'pending' || screen === 'review' || screen === 'refunded';

  const primary: { label: string; onClick: () => void } =
    isOrderPlaced ? { label: 'Ver mis pedidos', onClick: onGoToOrders }
    : screen === 'signed-out' ? { label: 'Ingresar', onClick: onLogin }
    : screen === 'error' ? { label: 'Reintentar', onClick: () => setAttempt((n) => n + 1) }
    : screen === 'not-found' ? { label: 'Ir a la colección', onClick: onShop }
    : { label: 'Volver al carrito', onClick: onBackToCart };

  const Icon = screen === 'approved' ? CheckCircle2 : screen === 'pending' || screen === 'created' ? Clock : screen === 'signed-out' ? LogIn : AlertCircle;
  const iconColor = screen === 'approved' ? 'bg-xam-lime text-xam-dark' : screen === 'rejected' || screen === 'error' ? 'bg-red-50 text-red-700' : 'bg-xam-teal/10 text-xam-teal';

  return (
    <section aria-live="polite" className="min-h-[80vh] px-6 py-16 md:py-24 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="w-full max-w-xl bg-white rounded-[2rem] md:rounded-[2.5rem] border grid-line p-6 sm:p-10 text-center"
      >
        {screen === 'checking' ? (
          <div className="py-12 space-y-5">
            <Loader2 size={40} aria-hidden="true" className="animate-spin text-xam-teal mx-auto" />
            <h1 className="text-2xl font-black tracking-[-0.02em] text-xam-dark">Confirmando tu pago</h1>
            <p className="text-base font-medium text-xam-muted">Lo estamos consultando con Mercado Pago. Tarda unos segundos.</p>
          </div>
        ) : (
          <>
            <motion.div
              key={screen}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', duration: 0.5, bounce: screen === 'approved' ? 0.3 : 0 }}
              className={`h-20 w-20 mx-auto rounded-full flex items-center justify-center ${iconColor}`}
            >
              <Icon size={36} aria-hidden="true" />
            </motion.div>
            <h1 className="mt-6 text-3xl md:text-4xl font-black tracking-[-0.02em] leading-tight text-xam-teal">{COPY[screen].title}</h1>
            <p className="mt-3 text-base font-medium leading-relaxed text-xam-muted">{COPY[screen].text}</p>

            {import.meta.env.DEV && !payment.orderId && (
              <p className="mt-4 text-sm font-bold text-xam-dark">Desarrollo: este pago no tiene pedido porque fue simulado o falta FIREBASE_SERVICE_ACCOUNT en .env.</p>
            )}

            {order && isOrderPlaced && (
              <div className="mt-8 text-left rounded-3xl bg-xam-cream/60 p-5 sm:p-6">
                <p className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="label-caps text-xam-muted">Pedido</span>
                  <span className="text-sm font-bold text-xam-dark tabular-nums select-all">{order.id}</span>
                </p>
                <ul className="mt-4 space-y-3 max-h-64 overflow-y-auto">
                  {order.items.map((item, i) => (
                    <li key={`${item.id}-${i}`} className="flex items-center gap-3">
                      <span className={`h-12 w-12 shrink-0 rounded-xl overflow-hidden ${item.color}`}>
                        <img src={item.image} alt="" className="h-full w-full object-contain" />
                      </span>
                      <span className="min-w-0 flex-1 font-bold text-xam-dark truncate">{item.name}</span>
                      <span className="text-sm font-bold text-xam-teal tabular-nums">{formatArs(item.price * order.exchangeRate)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 pt-4 border-t grid-line flex items-baseline justify-between gap-4 font-black text-xam-dark">
                  <span>Total</span>
                  <span className="text-xl tabular-nums">{formatArs(order.totalArs)}</span>
                </p>
                {screen !== 'refunded' && (
                  <div className="mt-4 pt-4 border-t grid-line">
                    <DeliverySummary delivery={order.delivery} />
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={primary.onClick}
                className="w-full max-w-xs min-h-14 px-8 rounded-full bg-xam-teal text-white text-sm font-black uppercase tracking-[0.12em] hover:bg-xam-dark transition-[background-color,scale] ease-out active:scale-[0.97]"
              >
                {primary.label}
              </button>
              {screen !== 'not-found' && (
                <button type="button" onClick={onShop} className="min-h-11 px-4 text-sm font-bold text-xam-teal underline underline-offset-4 hover:text-xam-dark transition-colors">
                  Seguir mirando
                </button>
              )}
            </div>
          </>
        )}
      </motion.div>
    </section>
  );
}

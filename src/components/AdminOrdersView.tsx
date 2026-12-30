import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertTriangle, Check, Copy, Loader2, MapPin, MessageCircle, RefreshCw, Truck, Undo2 } from 'lucide-react';
import { whatsappUrl } from '../data/contact';
import { AdminOrder, AdminWithdrawal, dbService, UserProfile } from '../lib/dbService';
import { deliveryAddress, toWhatsappNumber } from '../lib/delivery';
import { formatArs, groupItems, orderBadge } from '../lib/orderDisplay';

interface AdminOrdersViewProps {
  currentUser: UserProfile | null;
  authReady: boolean;
  onLogin: () => void;
  /** El servidor aceptó esta cuenta. */
  onAuthorized: () => void;
}

type Tab = 'todo' | 'all' | 'withdrawals';

const TABS: { value: Tab; label: string }[] = [
  { value: 'todo', label: 'Por entregar' },
  { value: 'all', label: 'Todos' },
  { value: 'withdrawals', label: 'Arrepentimientos' },
];

const dateFormat = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

const BUTTON = 'inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-full text-sm font-bold transition-colors disabled:opacity-60';
const PRIMARY = `${BUTTON} bg-xam-teal text-white hover:bg-xam-dark`;
const SECONDARY = `${BUTTON} border border-xam-teal/30 text-xam-teal hover:bg-xam-teal/10`;

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* sin permiso para el portapapeles: el texto está a la vista */
    }
  };
  return (
    <button type="button" onClick={copy} className={SECONDARY}>
      {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Copiado' : label}</span>
    </button>
  );
}

function OrderCard({ order, onFulfill }: { order: AdminOrder; onFulfill: (order: AdminOrder, fulfilled: boolean) => Promise<string | null> }) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { delivery } = order;
  const isPickup = delivery.method === 'pickup';
  const badge = orderBadge(order);
  const whatsapp = toWhatsappNumber(delivery.phone);
  const isPaid = order.paymentState === 'approved' || order.paymentState === 'review';
  // Reclamo o doble pago: hay algo que mirar en Mercado Pago, aunque ya se haya enviado.
  const hasProblem = order.paymentState === 'review' || order.duplicatePaymentIds.length > 0;

  const save = async (fulfilled: boolean) => {
    setIsSaving(true);
    setError(await onFulfill(order, fulfilled));
    setIsSaving(false);
  };

  return (
    <article className="bg-white rounded-3xl border grid-line p-5 sm:p-6 space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-xam-dark">{delivery.name}</h2>
          <p className="text-sm font-medium text-xam-muted tabular-nums">
            {order.id} · {dateFormat.format(order.createdAt)}
          </p>
        </div>
        <span className={`label-caps px-3 py-1 rounded-full ${badge.className}`}>{badge.label}</span>
      </header>

      {order.withdrawalCode && (
        <p className="flex gap-3 p-4 rounded-2xl bg-amber-50 text-sm font-medium text-amber-900">
          <AlertTriangle size={18} aria-hidden="true" className="shrink-0 mt-0.5" />
          <span>
            Pidió devolver esta compra ({order.withdrawalCode}).{order.fulfilled ? '' : ' No la envíes.'} Los datos están en Arrepentimientos.
          </span>
        </p>
      )}

      {hasProblem && order.todo && (
        <p className="flex gap-3 p-4 rounded-2xl bg-amber-50 text-sm font-medium text-amber-900">
          <AlertTriangle size={18} aria-hidden="true" className="shrink-0 mt-0.5" />
          <span>
            {order.duplicatePaymentIds.length > 0
              ? `Pagó dos veces. Devolvé en Mercado Pago el pago ${order.duplicatePaymentIds.join(', ')}.`
              : `El pago ${order.paymentId} tiene un reclamo o no cubre el total. Revisalo en Mercado Pago${order.fulfilled ? '' : ' antes de enviar'}.`}
          </span>
        </p>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        <ul className="space-y-3">
          {groupItems(order.items).map(({ item, quantity }) => (
            <li key={item.id} className="flex items-center gap-3">
              <span className={`h-12 w-12 shrink-0 rounded-xl overflow-hidden ${item.color}`}>
                <img src={item.image} alt="" loading="lazy" className="h-full w-full object-contain" />
              </span>
              <span className="font-bold text-xam-dark">
                <span className="tabular-nums">{quantity} ×</span> {item.name}
              </span>
            </li>
          ))}
          <li className="pt-3 border-t grid-line flex justify-between font-black text-xam-dark">
            <span>Total</span>
            <span className="tabular-nums">{formatArs(order.totalArs)}</span>
          </li>
        </ul>

        <div className="space-y-2 text-sm font-medium text-xam-dark">
          <p className="flex items-center gap-2 font-bold">
            {isPickup ? <MapPin size={16} aria-hidden="true" /> : <Truck size={16} aria-hidden="true" />}
            {isPickup ? 'Retira en persona' : 'Envío'}
          </p>
          {!isPickup && <p className="break-words">{deliveryAddress(delivery)}</p>}
          {delivery.notes && <p className="break-words p-3 rounded-2xl bg-xam-cream/60">“{delivery.notes}”</p>}
          <p className="text-xam-muted tabular-nums">{delivery.phone}</p>
          {order.email && <p className="text-xam-muted break-words">{order.email}</p>}
        </div>
      </div>

      <footer className="flex flex-wrap items-center gap-2">
        {isPaid && order.todo && (
          <button type="button" disabled={isSaving} onClick={() => save(true)} className={PRIMARY}>
            {isSaving ? <Loader2 size={16} aria-hidden="true" className="animate-spin" /> : <Check size={16} aria-hidden="true" />}
            {order.fulfilled ? 'Ya lo resolví' : isPickup ? 'Marcar como entregado' : 'Marcar como enviado'}
          </button>
        )}
        {isPaid && !order.todo && order.fulfilled && (
          <button type="button" disabled={isSaving} onClick={() => save(false)} className={SECONDARY}>
            <Undo2 size={16} aria-hidden="true" /> Deshacer: volver a pendientes
          </button>
        )}
        {whatsapp && (
          <a
            href={whatsappUrl(`¡Hola, ${delivery.name.split(' ')[0]}! Te escribimos de XamWell por tu pedido ${order.id}. ¿Coordinamos ${isPickup ? 'el retiro' : 'el envío'}?`, whatsapp)}
            target="_blank"
            rel="noreferrer"
            className={SECONDARY}
          >
            <MessageCircle size={16} aria-hidden="true" /> Escribirle
          </a>
        )}
        {!isPickup && <CopyButton text={`${delivery.name}\n${deliveryAddress(delivery)}\n${delivery.phone}`} label="Copiar dirección" />}
      </footer>
      {error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
    </article>
  );
}

function WithdrawalCard({ withdrawal, onResolve }: { withdrawal: AdminWithdrawal; onResolve: (code: string, resolved: boolean) => Promise<string | null> }) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { code, name, email, orderId, message, createdAt, resolved, order } = withdrawal;
  const whatsapp = order ? toWhatsappNumber(order.phone) : null;
  const isPaid = order && ['approved', 'review'].includes(order.paymentState);

  const save = async (next: boolean) => {
    setIsSaving(true);
    setError(await onResolve(code, next));
    setIsSaving(false);
  };

  return (
    <article className="bg-white rounded-3xl border grid-line p-5 sm:p-6 space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-black text-xam-dark break-words">{name}</h2>
          <p className="text-sm font-medium text-xam-muted tabular-nums">{code} · {dateFormat.format(createdAt)}</p>
        </div>
        <span className={`label-caps px-3 py-1 rounded-full ${resolved ? 'text-green-700 bg-green-50' : 'text-amber-800 bg-amber-50'}`}>
          {resolved ? 'Resuelto' : 'Por resolver'}
        </span>
      </header>

      <div className="space-y-2 text-sm font-medium text-xam-dark">
        <p className="break-words">{email}</p>
        {order ? (
          <p>
            Pedido <span className="font-bold tabular-nums">{orderId}</span> · {formatArs(order.totalArs)} · {order.paymentState === 'refunded' ? 'ya devuelto' : !isPaid ? 'sin pago aprobado' : order.fulfilled ? 'ya enviado o entregado' : 'pagado, sin enviar'}
          </p>
        ) : (
          <p>{orderId ? `El pedido ${orderId} no existe. Preguntale cuál es.` : 'No puso el número de pedido. Buscalo por el nombre o el correo.'}</p>
        )}
        {message && <p className="break-words p-3 rounded-2xl bg-xam-cream/60">“{message}”</p>}
      </div>

      {order && !order.emailMatches && (
        <p className="flex gap-3 p-4 rounded-2xl bg-amber-50 text-sm font-medium text-amber-900">
          <AlertTriangle size={18} aria-hidden="true" className="shrink-0 mt-0.5" />
          <span>El correo no es el de la compra. Antes de devolver la plata, confirmá con quien compró.</span>
        </p>
      )}
      {!resolved && isPaid && (
        <p className="text-sm font-medium text-xam-muted">
          {order.fulfilled ? 'Coordiná la vuelta del producto (el envío lo pagás vos) y devolvé' : 'Devolvé'} el pago desde Mercado Pago. Después marcalo como resuelto.
        </p>
      )}

      <footer className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={isSaving} onClick={() => save(!resolved)} className={resolved ? SECONDARY : PRIMARY}>
          {isSaving ? <Loader2 size={16} aria-hidden="true" className="animate-spin" /> : resolved ? <Undo2 size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
          {resolved ? 'Deshacer: volver a pendientes' : 'Marcar como resuelto'}
        </button>
        {whatsapp && (
          <a
            href={whatsappUrl(`¡Hola, ${name.split(' ')[0]}! Te escribimos de XamWell por tu pedido de arrepentimiento ${code}. ¿Coordinamos la devolución?`, whatsapp)}
            target="_blank"
            rel="noreferrer"
            className={SECONDARY}
          >
            <MessageCircle size={16} aria-hidden="true" /> Escribirle
          </a>
        )}
        <CopyButton text={email} label="Copiar correo" />
      </footer>
      {error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}
    </article>
  );
}

function Notice({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="bg-white rounded-3xl border grid-line p-8 sm:p-12 text-center space-y-4">
      <h2 className="text-xl font-black text-xam-dark">{title}</h2>
      {children}
    </div>
  );
}

export default function AdminOrdersView({ currentUser, authReady, onLogin, onAuthorized }: AdminOrdersViewProps) {
  const [tab, setTab] = useState<Tab>('todo');
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [withdrawals, setWithdrawals] = useState<AdminWithdrawal[]>([]);
  const [openWithdrawals, setOpenWithdrawals] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [problem, setProblem] = useState<{ code: string; error: string } | null>(null);
  // Descarta respuestas viejas si se cambia de pestaña mientras cargan.
  const requestId = useRef(0);
  const uid = currentUser?.uid;

  const load = useCallback(async (view: Tab, cursor?: string) => {
    const id = ++requestId.current;
    setIsLoading(true);
    const result = await dbService.adminOrders(view === 'withdrawals' ? { action: 'withdrawals' } : { action: 'list', view, cursor });
    if (id !== requestId.current) return;
    setIsLoading(false);
    if (result.withdrawals) {
      setProblem(null);
      setWithdrawals(result.withdrawals);
      setOpenWithdrawals(result.withdrawals.filter((w) => !w.resolved).length);
      onAuthorized();
      return;
    }
    if (!result.orders) {
      setProblem({ code: result.code ?? 'server_error', error: result.error ?? 'No pudimos consultar los pedidos.' });
      return;
    }
    setProblem(null);
    setNextCursor(result.nextCursor ?? null);
    setOpenWithdrawals(result.openWithdrawals ?? 0);
    setOrders((previous) => (cursor ? [...previous, ...result.orders!] : result.orders!));
    onAuthorized();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (uid) load(tab);
    else setIsLoading(false);
  }, [authReady, uid, tab, load]);

  const fulfill = async (order: AdminOrder, fulfilled: boolean) => {
    const result = await dbService.adminOrders({ action: 'fulfill', orderId: order.id, fulfilled });
    if (!result.order) return result.error ?? 'No pudimos guardar el cambio.';
    // Queda a la vista hasta actualizar, para poder deshacer un toque por error.
    setOrders((previous) => previous.map((o) => (o.id === order.id ? result.order! : o)));
    return null;
  };

  const resolveWithdrawal = async (code: string, resolved: boolean) => {
    const result = await dbService.adminOrders({ action: 'resolve-withdrawal', code, resolved });
    if (result.resolved === undefined) return result.error ?? 'No pudimos guardar el cambio.';
    setWithdrawals((previous) => previous.map((w) => (w.code === code ? { ...w, resolved } : w)));
    setOpenWithdrawals((count) => Math.max(0, count + (resolved ? -1 : 1)));
    return null;
  };

  const isEmpty = tab === 'withdrawals' ? withdrawals.length === 0 : orders.length === 0;
  const needsLogin = authReady && (!uid || problem?.code === 'auth_required');

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 md:py-14 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl md:text-4xl font-black tracking-[-0.02em] text-xam-teal">Pedidos</h1>
        {!needsLogin && !problem && (
          <button type="button" onClick={() => load(tab)} disabled={isLoading} className={SECONDARY}>
            <RefreshCw size={16} aria-hidden="true" className={isLoading ? 'animate-spin' : ''} /> Actualizar
          </button>
        )}
      </div>

      {needsLogin ? (
        <Notice title="Ingresá con la cuenta de la tienda">
          <button type="button" onClick={onLogin} className={PRIMARY}>Ingresar</button>
        </Notice>
      ) : problem?.code === 'forbidden' ? (
        <Notice title={problem.error}>
          <p className="text-sm font-medium text-xam-muted">Si la tienda es tuya, agregá este identificador a ADMIN_UIDS en la configuración del servidor:</p>
          <p className="font-bold text-xam-dark break-all select-all">{uid}</p>
          <CopyButton text={uid ?? ''} label="Copiar identificador" />
        </Notice>
      ) : problem ? (
        <Notice title={problem.error}>
          <button type="button" onClick={() => load(tab)} disabled={isLoading} className={PRIMARY}>Reintentar</button>
        </Notice>
      ) : (
        <>
          <div role="group" aria-label="Qué pedidos ver" className="flex flex-wrap gap-2">
            {TABS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                onClick={() => {
                  if (value === tab) return;
                  setOrders([]);
                  setWithdrawals([]);
                  setNextCursor(null);
                  setTab(value);
                }}
                className={tab === value ? PRIMARY : SECONDARY}
              >
                {label}
                {value === 'withdrawals' && openWithdrawals > 0 && (
                  <span className="min-w-6 h-6 px-1.5 rounded-full bg-xam-yellow text-xam-dark text-xs font-black inline-flex items-center justify-center tabular-nums">
                    {openWithdrawals}
                    <span className="sr-only"> por resolver</span>
                  </span>
                )}
              </button>
            ))}
          </div>

          {isEmpty && isLoading ? (
            <p role="status" className="py-16 flex items-center justify-center gap-3 font-bold text-xam-muted">
              <Loader2 size={20} aria-hidden="true" className="animate-spin" /> Cargando
            </p>
          ) : tab === 'withdrawals' ? (
            isEmpty ? (
              <Notice title="Nadie se arrepintió">
                <p className="text-sm font-medium text-xam-muted">Si alguien usa el botón de arrepentimiento, aparece acá.</p>
              </Notice>
            ) : (
              <ul className="space-y-4">
                {withdrawals.map((withdrawal) => (
                  <li key={withdrawal.code}><WithdrawalCard withdrawal={withdrawal} onResolve={resolveWithdrawal} /></li>
                ))}
              </ul>
            )
          ) : isEmpty ? (
            <Notice title={tab === 'todo' ? 'No tenés pedidos por entregar' : 'Todavía no hay pedidos'}>
              <p className="text-sm font-medium text-xam-muted">
                {tab === 'todo' ? 'Los pedidos aparecen acá apenas se aprueba el pago.' : 'Acá vas a ver todos los pedidos con un pago hecho o en curso.'}
              </p>
            </Notice>
          ) : (
            <ul className="space-y-4">
              {orders.map((order) => (
                <li key={order.id}><OrderCard order={order} onFulfill={fulfill} /></li>
              ))}
            </ul>
          )}

          {nextCursor && (
            <div className="flex justify-center">
              <button type="button" onClick={() => load(tab, nextCursor)} disabled={isLoading} className={SECONDARY}>Ver más antiguos</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

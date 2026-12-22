import { Delivery, deliveryAddress } from '../lib/delivery';

/** Adónde va el pedido y cómo sigue. */
export function DeliverySummary({ delivery, isDone = false }: { delivery: Delivery; isDone?: boolean }) {
  return (
    <div className="space-y-1">
      <p className="label-caps text-xam-muted">{delivery.method === 'pickup' ? 'Retiro en persona' : 'Envío'}</p>
      {delivery.method === 'shipping' && <p className="text-sm font-bold text-xam-dark break-words">{deliveryAddress(delivery)}</p>}
      <p className="text-sm font-medium text-xam-muted">
        {delivery.name}
        {!isDone && (
          <>. Te escribimos por WhatsApp al <span className="whitespace-nowrap tabular-nums">{delivery.phone}</span> para coordinar.</>
        )}
      </p>
    </div>
  );
}

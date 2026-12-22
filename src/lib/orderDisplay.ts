// Cómo se muestran los pedidos, igual para el cliente y para la tienda.
import type { DbOrder } from './dbService';

export const formatArs = (value: number) => `ARS ${value.toLocaleString('es-AR')}`;

const OK = 'text-green-700 bg-green-50';
const WAITING = 'text-amber-800 bg-amber-50';

export function orderBadge({ paymentState, fulfilled, delivery }: DbOrder): { label: string; className: string } {
  switch (paymentState) {
    case 'approved':
      return { label: !fulfilled ? 'Pagado' : delivery.method === 'pickup' ? 'Entregado' : 'Enviado', className: OK };
    case 'review':
      return { label: 'En revisión', className: WAITING };
    case 'refunded':
      return { label: 'Devuelto', className: 'text-xam-muted bg-xam-stone/30' };
    default:
      return { label: 'Pago pendiente', className: WAITING };
  }
}

/** El pedido guarda una línea por unidad; junta las repetidas. */
export function groupItems(items: DbOrder['items']): { item: DbOrder['items'][number]; quantity: number }[] {
  const groups = new Map<string, { item: DbOrder['items'][number]; quantity: number }>();
  for (const item of items) {
    const group = groups.get(item.id);
    if (group) group.quantity++;
    else groups.set(item.id, { item, quantity: 1 });
  }
  return [...groups.values()];
}

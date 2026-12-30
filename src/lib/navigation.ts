// Cada página de la tienda tiene su dirección: el botón "atrás" vuelve a la anterior y
// cualquier pieza se puede compartir. Todo vive en la raíz (/?ver=ayuda, /?pieza=pulpo),
// así no hace falta configurar rutas en el servidor.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { PRODUCTS } from '../data/products';
import type { Product } from '../types';

export type View =
  | 'home'
  | 'collection'
  | 'product'
  | 'custom'
  | 'archive'
  | 'process'
  | 'login'
  | 'profile'
  | 'checkout'
  | 'payment-result'
  | 'admin-orders'
  | 'withdrawal'
  | 'help'
  | 'mock-payment';

export interface PaymentReturn {
  /** Lo que dice la URL de vuelta. Solo orienta: el estado real lo da el servidor. */
  result: string;
  orderId: string | null;
  paymentId: string | null;
}

export interface CollectionFilters {
  category: string;
  search: string;
  page: number;
}

export interface Place {
  view: View;
  /** Solo en 'product'. */
  product?: Product;
  /** Solo en 'collection'. */
  filters?: CollectionFilters;
  /** Solo en 'payment-result'. */
  payment?: PaymentReturn;
}

/** Panel abierto sobre la página. "Atrás" lo cierra antes de cambiar de página. */
export type Overlay = 'cart' | 'menu';

export const ALL_CATEGORIES = 'Todos';
export const NO_FILTERS: CollectionFilters = { category: ALL_CATEGORIES, search: '', page: 1 };

const SITE_TITLE = 'XamWell · Llaveros y figuras impresos en 3D';

const PAGES: Partial<Record<View, { slug: string; title: string }>> = {
  collection: { slug: 'coleccion', title: 'Colección' },
  custom: { slug: 'a-medida', title: 'Diseño a medida' },
  archive: { slug: 'archivo', title: 'Archivo' },
  process: { slug: 'proceso', title: 'Proceso' },
  login: { slug: 'ingresar', title: 'Ingresar' },
  profile: { slug: 'perfil', title: 'Tu perfil' },
  checkout: { slug: 'pagar', title: 'Finalizar compra' },
  'admin-orders': { slug: 'pedidos', title: 'Pedidos' },
  withdrawal: { slug: 'arrepentimiento', title: 'Botón de arrepentimiento' },
  help: { slug: 'ayuda', title: 'Ayuda y condiciones' },
  ...(import.meta.env.DEV ? { 'mock-payment': { slug: 'simulador', title: 'Pago simulado' } } : {}),
};

const CATEGORIES = new Set(PRODUCTS.map((product) => product.category));

export function readPlace(search: string): Place {
  const params = new URLSearchParams(search);

  // Mercado Pago devuelve al cliente a /?pago=…&pedido=… (server/checkout.ts) y suma payment_id.
  const result = params.get('pago');
  if (result) {
    return { view: 'payment-result', payment: { result, orderId: params.get('pedido'), paymentId: params.get('payment_id') } };
  }

  const productId = params.get('pieza');
  if (productId) {
    const product = PRODUCTS.find(({ id }) => id === productId);
    // Un enlace viejo a una pieza que ya no está lleva a la colección.
    return product ? { view: 'product', product } : { view: 'collection', filters: NO_FILTERS };
  }

  const slug = params.get('ver');
  const view = (Object.keys(PAGES) as View[]).find((key) => PAGES[key]!.slug === slug);
  if (view === 'collection') {
    const category = params.get('categoria') ?? '';
    const page = Number(params.get('pagina'));
    return {
      view,
      filters: {
        category: CATEGORIES.has(category) ? category : ALL_CATEGORIES,
        search: params.get('buscar') ?? '',
        page: Number.isInteger(page) && page > 0 ? page : 1,
      },
    };
  }
  return { view: view ?? 'home' };
}

export function placeUrl({ view, product, filters, payment }: Place): string {
  const params = new URLSearchParams();
  if (product) {
    params.set('pieza', product.id);
  } else if (payment) {
    params.set('pago', payment.result);
    if (payment.orderId) params.set('pedido', payment.orderId);
    if (payment.paymentId) params.set('payment_id', payment.paymentId);
  } else if (PAGES[view]) {
    params.set('ver', PAGES[view].slug);
    if (filters && filters.category !== ALL_CATEGORIES) params.set('categoria', filters.category);
    if (filters?.search) params.set('buscar', filters.search);
    if (filters && filters.page > 1) params.set('pagina', String(filters.page));
  }
  const query = params.toString();
  return query ? `/?${query}` : '/';
}

/** Enlace de verdad (se puede copiar o abrir en otra pestaña) que navega sin recargar. */
export const linkTo = (place: Place, onOpen: () => void) => ({
  href: placeUrl(place),
  onClick: (event: ReactMouseEvent) => {
    // En las tarjetas, el clic en el nombre no debe contar también como clic en la tarjeta.
    event.stopPropagation();
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    onOpen();
  },
});

function placeTitle({ view, product, filters }: Place): string {
  const name = product?.name ?? (filters && filters.category !== ALL_CATEGORIES ? filters.category : PAGES[view]?.title);
  return name ? `${name} · XamWell` : SITE_TITLE;
}

/** Lo que se guarda en cada entrada del historial. */
interface EntryState {
  scroll?: number;
  overlay?: Overlay;
  /** En una pieza: cuántas entradas hay hasta la página desde la que se empezó a mirar piezas. */
  back?: number;
}

const entryState = (): EntryState => (window.history.state as EntryState | null) ?? {};

const currentPlace = () => readPlace(window.location.search);

/** `back` de una entrada que se agrega sobre la actual. */
function stepsBack(): number | undefined {
  if (currentPlace().view !== 'product') return 1;
  const { back } = entryState();
  return back && back + 1;
}

function writeEntry(method: 'pushState' | 'replaceState', state: EntryState, url?: string) {
  try {
    window.history[method](state, '', url);
  } catch {
    /* Safari limita cuántas veces se puede escribir por minuto: se pierde la dirección, no la página */
  }
}

// Al recargar o volver desde Mercado Pago, la página queda donde estaba. Va en sessionStorage
// porque el navegador ignora los cambios al historial cuando la página ya se está yendo.
const LEFT_AT_KEY = 'xamwell_left_at';

function saveLeftAt() {
  try {
    sessionStorage.setItem(LEFT_AT_KEY, JSON.stringify({ search: window.location.search, y: window.scrollY }));
  } catch {
    /* sin sessionStorage la página arranca arriba */
  }
}

function readLeftAt(): number | null {
  try {
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const { search, y } = JSON.parse(sessionStorage.getItem(LEFT_AT_KEY) ?? '{}');
    return entry?.type !== 'navigate' && search === window.location.search && typeof y === 'number' ? y : null;
  } catch {
    return null;
  }
}

export function useNavigation() {
  const [place, setPlace] = useState<Place>(currentPlace);
  const [overlay, setOverlay] = useState<Overlay | null>(() => entryState().overlay ?? null);
  // Dónde dejar la página en el próximo cambio; null si no hay que moverla.
  const [leftAt] = useState(readLeftAt);
  const nextScroll = useRef(leftAt);

  const saveScroll = useCallback(() => {
    writeEntry('replaceState', { ...entryState(), scroll: nextScroll.current ?? window.scrollY });
  }, []);

  const closeOverlay = useCallback(() => {
    if (entryState().overlay) {
      // Se borra ya, para que un doble clic no retroceda dos veces.
      writeEntry('replaceState', { ...entryState(), overlay: undefined });
      window.history.back();
    }
    setOverlay(null);
  }, []);

  const navigate = useCallback((next: Place, { replace = false, keepScroll = false } = {}) => {
    const { overlay: openPanel, back } = entryState();
    const url = placeUrl(next);

    if (url === placeUrl(currentPlace())) {
      closeOverlay();
    } else if (replace || openPanel) {
      // Desde un panel, la página nueva ocupa el lugar del panel en el historial.
      writeEntry('replaceState', { back: next.product && back }, url);
    } else {
      saveScroll();
      writeEntry('pushState', { back: next.product && stepsBack() }, url);
    }
    nextScroll.current = keepScroll ? null : 0;
    setOverlay(null);
    setPlace(next);
  }, [closeOverlay, saveScroll]);

  /** Cambia la dirección de la página actual sin sumar un paso al historial ni moverla. */
  const updatePlace = useCallback((next: Place) => {
    writeEntry('replaceState', entryState(), placeUrl(next));
    setPlace(next);
  }, []);

  const openOverlay = useCallback((next: Overlay) => {
    if (entryState().overlay) {
      writeEntry('replaceState', { ...entryState(), overlay: next });
    } else {
      saveScroll();
      writeEntry('pushState', { overlay: next, back: stepsBack() });
    }
    setOverlay(next);
  }, [saveScroll]);

  /** De una pieza a la página desde la que se llegó, aunque se hayan mirado otras en el medio. */
  const leaveProduct = useCallback(() => {
    const { back } = entryState();
    if (back) window.history.go(-back);
    else navigate({ view: 'collection', filters: NO_FILTERS });
  }, [navigate]);

  useEffect(() => {
    // El navegador mueve la página antes de que React dibuje la anterior: lo hacemos nosotros.
    window.history.scrollRestoration = 'manual';
    const onPopState = () => {
      const next = currentPlace();
      setOverlay(entryState().overlay ?? null);
      setPlace((current) => {
        if (placeUrl(current) === placeUrl(next)) return current;
        nextScroll.current = entryState().scroll ?? 0;
        return next;
      });
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('pagehide', saveLeftAt);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pagehide', saveLeftAt);
    };
  }, []);

  useLayoutEffect(() => {
    document.title = placeTitle(place);
    if (nextScroll.current === null) return;
    window.scrollTo({ top: nextScroll.current, behavior: 'instant' });
    nextScroll.current = null;
  }, [place]);

  return { place, overlay, navigate, updatePlace, openOverlay, closeOverlay, leaveProduct };
}

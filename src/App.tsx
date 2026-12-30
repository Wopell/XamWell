import { useState, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { ShoppingCart, Search, Menu, X, ArrowRight, Instagram, MessageCircle } from 'lucide-react';
import { Product } from './types';
import { PRODUCTS } from './data/products';
import { DOLAR_BLUE } from './data/pricing';
import { whatsappUrl } from './data/contact';
import { LoadingScreen } from './components/LoadingScreen';
import { CollectionView } from './components/CollectionView';
import { CustomDesignView } from './components/CustomDesignView';
import { ArchiveView } from './components/ArchiveView';
import { ProcessView } from './components/ProcessView';
import { ProductDetailView } from './components/ProductDetailView';
import { LoginView } from './components/LoginView';
import { ProfileView } from './components/ProfileView';
import { CheckoutView } from './components/CheckoutView';
import { MockPaymentView } from './components/MockPaymentView';
import { PaymentResultView, PaymentReturn } from './components/PaymentResultView';
import { WithdrawalView } from './components/WithdrawalView';
import { HelpView } from './components/HelpView';
import { dbService, UserProfile, DbOrder } from './lib/dbService';
import { EASE_OUT, EASE_DRAWER } from './lib/motion';
import { DELIVERY_DRAFT_KEY } from './lib/delivery';

// Aparte del resto: los clientes no la descargan.
const AdminOrdersView = lazy(() => import('./components/AdminOrdersView'));

type View =
  | 'home'
  | 'collection'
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

// --- SELECCIÓN DE LA HOME ---
// Cambiá estos ids para curar lo que se ve en la portada.
const HERO_PICK_IDS = ['arbolito', 'carpincho', 'pulpo', 'esqueleto-navidad'];
const FEATURED_PICK_IDS = ['angelito', 'muneco-nieve', 'guantes-navidad', 'reno', 'ajolote', 'dragon', 'nessi', 'pinguino'];
const CATEGORY_ORDER = ['Navidad', 'Animalitos', 'Halloween', 'Bonus', 'Pascuas', 'Amor'];
const FEATURED = 'Destacados';
const HOME_GRID_SIZE = 8;

const INTRO_SEEN_KEY = 'xamwell_intro_seen';
const CART_KEY = 'xamwell_cart';
const LAST_ORDER_KEY = 'xamwell_last_order';
// Solo muestra el acceso a los pedidos en este dispositivo. El permiso lo da el servidor.
const ADMIN_KEY = 'xamwell_admin';

const NAV_ITEMS: { view: View; label: string }[] = [
  { view: 'collection', label: 'Colección' },
  { view: 'custom', label: 'Diseño a Medida' },
  { view: 'archive', label: 'Archivo' },
  { view: 'process', label: 'Proceso' },
];

const pickProducts = (ids: string[], fallbackStart: number) => {
  const picks = ids
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));
  return picks.length === ids.length ? picks : PRODUCTS.slice(fallbackStart, fallbackStart + ids.length);
};

const HERO_PICKS = pickProducts(HERO_PICK_IDS, 0);
const FEATURED_PICKS = pickProducts(FEATURED_PICK_IDS, 4);
const MIN_PRICE = Math.min(...PRODUCTS.map((p) => p.price));

// Mercado Pago devuelve al cliente a /?pago=…&pedido=… (server/checkout.ts) y suma payment_id.
const readPaymentReturn = (): PaymentReturn | null => {
  const params = new URLSearchParams(window.location.search);
  const result = params.get('pago');
  return result ? { result, orderId: params.get('pedido'), paymentId: params.get('payment_id') } : null;
};

// Páginas con dirección propia, para poder enlazarlas: /?ver=ayuda
const URL_VIEWS: Record<string, View> = {
  pedidos: 'admin-orders',
  arrepentimiento: 'withdrawal',
  ayuda: 'help',
};

const readUrlView = (): View | null => URL_VIEWS[new URLSearchParams(window.location.search).get('ver') ?? ''] ?? null;

const readAdminFlag = () => {
  try {
    return localStorage.getItem(ADMIN_KEY) === '1';
  } catch {
    return false;
  }
};

const shouldPlayIntro = () => {
  if (readPaymentReturn() || readUrlView()) return false;
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem(INTRO_SEEN_KEY) !== '1';
  } catch {
    return true;
  }
};

const loadCart = (): Product[] => {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (!Array.isArray(ids)) return [];
    return ids
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  } catch {
    return [];
  }
};

function ProductImage({ src, alt, emoji, className = '', eager = false }: { src?: string, alt: string, emoji?: string, className?: string, eager?: boolean }) {
  const [hasError, setHasError] = useState(false);

  // Reset error state if src changes
  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-4xl md:text-6xl drop-shadow-xl select-none" aria-hidden="true">{emoji || '📦'}</div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setHasError(true)}
      className={`w-full h-full object-contain transition-transform duration-300 ease-out motion-safe:group-hover:scale-105 motion-safe:group-hover:rotate-2 ${className}`}
      referrerPolicy="no-referrer"
    />
  );
}

/**
 * Tarjeta de producto. Toda la tarjeta abre el detalle (el nombre es el botón y su
 * ::after cubre la tarjeta). "Agregar" vive sobre la foto: con mouse es la barra amarilla
 * que sube al pasar el cursor o al llegar con el teclado; en pantallas táctiles es un
 * botón redondo siempre visible.
 */
function ProductCard({
  product,
  price,
  onOpen,
  onAdd,
  dark = false,
  compact = false,
  eager = false,
}: {
  product: Product;
  price: string;
  onOpen: () => void;
  onAdd: () => void;
  dark?: boolean;
  compact?: boolean;
  eager?: boolean;
}) {
  return (
    <article
      className={`product-card group relative h-full flex flex-col border grid-line transition-shadow duration-200 ease-[ease] can-hover:hover:shadow-[0_28px_48px_-28px_rgba(9,38,41,0.45)] ${
        dark ? 'surface-dark bg-xam-dark text-xam-cream' : 'bg-white text-xam-dark'
      } ${compact ? 'rounded-[1.75rem] p-2.5 md:p-3' : 'rounded-[1.75rem] md:rounded-[2.5rem] p-2.5 md:p-4'}`}
    >
      {/* El texto va primero en el DOM (lectura y Tab: nombre → Agregar); la foto se muestra arriba con order-first. */}
      <div className="px-1 pt-3 pb-1.5 md:pb-2 text-center">
        {!compact && (
          <p className={`label-caps mb-1.5 ${dark ? 'text-xam-mist' : 'text-xam-muted'}`}>{product.category}</p>
        )}
        <h3 className={`font-black uppercase leading-tight tracking-tight ${compact ? 'text-xs md:text-sm' : 'text-sm md:text-base'}`}>
          <button type="button" onClick={onOpen} className="card-open uppercase">
            {product.name}
          </button>
        </h3>
        <p className={`mt-1 font-black tabular-nums ${compact ? 'text-xs md:text-sm' : 'text-sm'} ${dark ? 'text-xam-lime' : 'text-xam-teal'}`}>
          {price}
        </p>
      </div>

      <div
        className={`order-first relative w-full aspect-square overflow-hidden grain ${product.color} ${
          compact ? 'rounded-[1.25rem]' : 'rounded-[1.25rem] md:rounded-[2rem]'
        }`}
      >
        <ProductImage src={product.image} alt="" emoji={product.emoji} eager={eager} />

        <button
          type="button"
          onClick={onAdd}
          aria-label={`Agregar ${product.name} al carrito`}
          className="absolute z-20 right-2 bottom-2 h-11 w-11 rounded-full flex items-center justify-center gap-2 bg-xam-yellow text-xam-dark shadow-[0_6px_14px_-6px_rgba(9,38,41,0.5)] active:brightness-95 focus-visible:outline-offset-[-5px] focus-visible:[outline-color:var(--color-xam-dark)] transition-transform duration-200 ease-out motion-reduce:transition-none can-hover:inset-x-0 can-hover:bottom-0 can-hover:w-auto can-hover:h-12 can-hover:rounded-none can-hover:shadow-none can-hover:translate-y-full can-hover:group-hover:translate-y-0 can-hover:group-focus-within:translate-y-0"
        >
          <ShoppingCart size={16} aria-hidden="true" />
          <span className="hidden can-hover:inline label-caps">Agregar</span>
        </button>
      </div>
    </article>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(shouldPlayIntro);
  const [paymentReturn] = useState(readPaymentReturn);
  const [currentView, setCurrentView] = useState<View>(paymentReturn ? 'payment-result' : readUrlView() ?? 'home');
  const [withdrawalOrderId, setWithdrawalOrderId] = useState('');
  const [isAdminDevice, setIsAdminDevice] = useState(readAdminFlag);
  const [collectionCategory, setCollectionCategory] = useState('Todos');
  const [focusCollectionSearch, setFocusCollectionSearch] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userOrders, setUserOrders] = useState<DbOrder[]>([]);
  const [viewAfterLogin, setViewAfterLogin] = useState<View | null>(null);
  const [debugError, setDebugError] = useState<string | null>(null);
  const [cart, setCart] = useState<Product[]>(loadCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>(FEATURED);
  const [currency, setCurrency] = useState<'USD' | 'ARS'>('ARS');
  const hasSwitchedCategory = useRef(false);

  // El panel de errores es una herramienta de desarrollo: nunca se muestra en producción.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const handleError = (event: ErrorEvent) => {
      setDebugError(event.message + '\n' + (event.error?.stack || ''));
    };
    const handleRejection = (event: PromiseRejectionEvent) => {
      setDebugError('Promise Rejected: ' + (event.reason?.message || event.reason));
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);
    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = dbService.onAuthChange(async (user) => {
      setCurrentUser(user);
      setAuthReady(true);
      if (user) {
        try {
          const orders = await dbService.getUserOrders(user.uid);
          setUserOrders(orders);
        } catch (err) {
          console.error('Error loading orders:', err);
        }
      } else {
        setUserOrders([]);
      }
    });
    return unsubscribe;
  }, []);

  // La URL acompaña a las páginas que tienen una, y queda limpia al salir de ellas o del resultado del pago.
  useEffect(() => {
    const page = Object.keys(URL_VIEWS).find((key) => URL_VIEWS[key] === currentView);
    const isSigningIn = currentView === 'login' && readUrlView() === 'admin-orders';
    if (page) {
      if (readUrlView() !== currentView) window.history.replaceState({}, document.title, `${window.location.pathname}?ver=${page}`);
    } else if ((paymentReturn && currentView !== 'payment-result') || (readUrlView() && !isSigningIn)) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [currentView, paymentReturn]);

  // El servidor confirmó el pedido: el carrito ya se compró. Una sola vez por pedido,
  // para que reabrir el enlace no borre un carrito nuevo.
  const handleReturnedOrder = (order: DbOrder) => {
    if (!['approved', 'pending', 'review'].includes(order.paymentState)) return;
    try {
      if (localStorage.getItem(LAST_ORDER_KEY) !== order.id) {
        localStorage.setItem(LAST_ORDER_KEY, order.id);
        sessionStorage.removeItem(DELIVERY_DRAFT_KEY);
        setCart([]);
      }
    } catch {
      setCart([]);
    }
    dbService.getUserOrders(order.userId).then(setUserOrders).catch(console.error);
  };

  // El carrito sobrevive a una recarga.
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart.map((p) => p.id)));
    } catch {
      /* almacenamiento no disponible: el carrito vive solo en memoria */
    }
  }, [cart]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setSelectedProduct(null);
  }, [currentView]);

  // Escape cierra el panel abierto.
  useEffect(() => {
    if (!isCartOpen && !isMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (isCartOpen) setIsCartOpen(false);
      else setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCartOpen, isMenuOpen]);

  const formatPrice = (price: number | undefined | null) => {
    const safePrice = price || 0;
    if (currency === 'ARS') {
      return `ARS ${(safePrice * DOLAR_BLUE).toLocaleString('es-AR')}`;
    }
    return `US$ ${safePrice.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const categoryCounts: Map<string, number> = useMemo(() => {
    const counts = new Map<string, number>();
    PRODUCTS.forEach((p) => counts.set(p.category, (counts.get(p.category) || 0) + 1));
    return counts;
  }, []);

  const categories: string[] = useMemo(() => {
    const known = CATEGORY_ORDER.filter((c) => categoryCounts.has(c));
    const rest = Array.from(categoryCounts.keys()).filter((c: string) => !CATEGORY_ORDER.includes(c));
    return [...known, ...rest];
  }, [categoryCounts]);

  const homeProducts = useMemo(() => {
    if (activeCategory === FEATURED) return FEATURED_PICKS;
    return PRODUCTS.filter((p) => p.category === activeCategory).slice(0, HOME_GRID_SIZE);
  }, [activeCategory]);

  const activeCategoryTotal = activeCategory === FEATURED ? PRODUCTS.length : categoryCounts.get(activeCategory) || 0;
  const showsWholeCategory = activeCategory !== FEATURED && activeCategoryTotal <= homeProducts.length;
  const handoffCategory = activeCategory === FEATURED || showsWholeCategory ? 'Todos' : activeCategory;
  const handoffLabel =
    handoffCategory === 'Todos'
      ? `Ver toda la colección (${PRODUCTS.length})`
      : `Ver las ${activeCategoryTotal} piezas de ${activeCategory}`;

  const goTo = (view: View) => {
    setIsMenuOpen(false);
    if (view === 'collection') {
      setCollectionCategory('Todos');
      setFocusCollectionSearch(false);
    }
    setCurrentView(view);
    setSelectedProduct(null);
  };

  const goToCollection = (category = 'Todos', focusSearch = false) => {
    setIsMenuOpen(false);
    setCollectionCategory(category);
    setFocusCollectionSearch(focusSearch);
    setCurrentView('collection');
    setSelectedProduct(null);
  };

  const goToOrders = () => goTo(currentUser ? 'profile' : 'login');

  const goToWithdrawal = (orderId = '') => {
    setWithdrawalOrderId(orderId);
    goTo('withdrawal');
  };

  const addToCart = (product: Product) => {
    setCart((prev) => [...prev, product]);
    setIsCartOpen(true);
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0);
  const firstName = currentUser ? (currentUser.displayName || currentUser.email || 'Usuario').split(' ')[0] : '';
  const isNavActive = (view: View) => !selectedProduct && currentView === view;

  // Enlaces de verdad (se pueden abrir en otra pestaña) que navegan sin recargar.
  const pageLink = (page: string, onOpen: () => void) => ({
    href: `/?ver=${page}`,
    onClick: (event: ReactMouseEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      onOpen();
    },
  });
  const helpLink = pageLink('ayuda', () => goTo('help'));
  const withdrawalLink = pageLink('arrepentimiento', () => goToWithdrawal());

  const currencyToggle = (onDark = false) => (
    <div
      role="group"
      aria-label="Moneda"
      className={`flex rounded-full p-1 border ${onDark ? 'bg-xam-dark/30 border-xam-cream/20' : 'bg-xam-teal/10 border-xam-teal/10'}`}
    >
      {(['ARS', 'USD'] as const).map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={currency === code}
          onClick={() => setCurrency(code)}
          className={`min-h-8 px-3 rounded-full text-xs font-black tracking-wide transition-colors ${
            currency === code
              ? onDark ? 'bg-xam-cream text-xam-teal' : 'bg-xam-teal text-white shadow-sm'
              : onDark ? 'text-xam-cream hover:bg-xam-cream/10' : 'text-xam-teal hover:bg-xam-teal/10'
          }`}
        >
          {code}
        </button>
      ))}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      {import.meta.env.DEV && debugError && (
        <div className="fixed top-0 inset-x-0 bg-red-600 text-white p-6 z-[9999] text-xs font-mono whitespace-pre-wrap overflow-auto max-h-60 shadow-2xl border-b-2 border-red-800">
          <div className="flex justify-between items-center mb-2">
            <span className="font-black uppercase tracking-wider text-sm">Runtime error (solo en desarrollo)</span>
            <button onClick={() => setDebugError(null)} className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded font-bold">Cerrar</button>
          </div>
          {debugError}
        </div>
      )}
      <AnimatePresence mode="wait">
        {isLoading && (
          <LoadingScreen
            onComplete={() => {
              setIsLoading(false);
              try {
                sessionStorage.setItem(INTRO_SEEN_KEY, '1');
              } catch {
                /* sin sessionStorage la intro se repite: aceptable */
              }
            }}
          />
        )}
      </AnimatePresence>

      <div
        className={`min-h-screen flex flex-col relative selection:bg-xam-lime selection:text-xam-dark font-sans transition-opacity duration-500 ease-out ${
          isLoading ? 'opacity-0' : 'opacity-100'
        }`}
      >
      {/* La ley pide el botón de arrepentimiento a la vista apenas se entra (Disposición 954/2025). */}
      <div className="surface-dark relative z-[51] bg-xam-dark text-xam-cream flex items-center justify-between gap-4 px-4 sm:px-6 md:px-8 xl:px-12 text-sm font-bold">
        <a {...helpLink} className="inline-flex items-center min-h-11 underline-offset-4 hover:underline">Ayuda</a>
        <a {...withdrawalLink} className="inline-flex items-center min-h-11 underline-offset-4 hover:underline">Botón de arrepentimiento</a>
      </div>

      {/* Navbar */}
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={!isLoading ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
        className="sticky top-0 z-50 bg-xam-cream/85 backdrop-blur-md h-20 border-b grid-line flex items-center justify-between gap-4 px-4 sm:px-6 md:px-8 xl:px-12 lg:grid lg:grid-cols-[1fr_auto_1fr]"
      >
        <button
          type="button"
          onClick={() => goTo('home')}
          aria-label="XamWell, ir al inicio"
          className="group flex items-center gap-3 cursor-pointer h-11 rounded-lg lg:justify-self-start"
        >
          <img src="/images/logo-icon-teal.webp" alt="" className="h-9 md:h-10 w-auto flex-shrink-0" referrerPolicy="no-referrer" />
          <span
            aria-hidden="true"
            className="hidden md:block lg:hidden xl:block whitespace-nowrap opacity-0 [clip-path:inset(0_100%_0_0)] transition-[clip-path,opacity] duration-300 ease-out group-hover:opacity-100 group-hover:[clip-path:inset(0_0_0_0)] group-focus-visible:opacity-100 group-focus-visible:[clip-path:inset(0_0_0_0)] motion-reduce:transition-none"
          >
            <img src="/images/logo-text-teal.webp" alt="" className="h-6 md:h-7 w-auto" referrerPolicy="no-referrer" />
          </span>
        </button>

        <nav aria-label="Principal" className="hidden lg:flex gap-6 xl:gap-10">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => goTo(item.view)}
              aria-current={isNavActive(item.view) ? 'page' : undefined}
              className={`py-2 whitespace-nowrap text-xs font-black uppercase tracking-[0.12em] xl:tracking-[0.18em] underline-offset-[10px] decoration-2 transition-colors ${
                isNavActive(item.view) ? 'text-xam-teal underline decoration-xam-lime' : 'text-xam-dark hover:text-xam-teal'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 lg:justify-self-end">
          <div className="hidden sm:block">{currencyToggle()}</div>

          <button
            type="button"
            onClick={() => goToCollection('Todos', true)}
            aria-label="Buscar productos"
            className="h-11 w-11 shrink-0 flex items-center justify-center rounded-full text-xam-dark hover:text-xam-teal hover:bg-xam-teal/10 transition-colors"
          >
            <Search size={20} aria-hidden="true" />
          </button>

          {currentUser ? (
            <button
              type="button"
              onClick={() => goTo('profile')}
              className="hidden sm:inline-flex items-center min-h-10 max-w-36 px-4 bg-xam-teal/5 border border-xam-teal/15 hover:bg-xam-teal/10 rounded-full label-caps text-xam-teal transition-colors"
            >
              <span className="truncate">Hola, {firstName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => goTo('login')}
              className="hidden sm:inline-flex items-center min-h-10 px-5 border-2 border-xam-teal text-xam-teal hover:bg-xam-teal hover:text-white rounded-full label-caps transition-colors"
            >
              Ingresar
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={cart.length > 0 ? `Abrir carrito, ${cart.length} ${cart.length === 1 ? 'producto' : 'productos'}` : 'Abrir carrito'}
            className="relative h-11 w-11 shrink-0 flex items-center justify-center bg-xam-teal text-white rounded-full hover:bg-xam-dark transition-[background-color,transform,translate,scale,rotate] ease-out active:scale-[0.97] shadow-sm"
          >
            <ShoppingCart size={18} aria-hidden="true" />
            {cart.length > 0 && (
              <motion.span
                key={cart.length}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', duration: 0.35, bounce: 0.3 }}
                aria-hidden="true"
                className="absolute -top-1 -right-1 bg-xam-lime text-xam-dark text-xs font-black min-w-5 h-5 px-1 rounded-full flex items-center justify-center shadow-sm tabular-nums"
              >
                {cart.length}
              </motion.span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={isMenuOpen}
            className="lg:hidden h-11 w-11 flex items-center justify-center rounded-full text-xam-dark hover:bg-xam-teal/10"
          >
            <Menu size={24} aria-hidden="true" />
          </button>
        </div>
      </motion.header>

      <main className="flex-1 relative">
        {selectedProduct ? (
          <ProductDetailView
            product={selectedProduct}
            onBack={() => setSelectedProduct(null)}
            addToCart={addToCart}
            formatPrice={formatPrice}
            onSelectProduct={(p) => setSelectedProduct(p)}
            currentUser={currentUser}
            onOpenAuthModal={() => setCurrentView('login')}
          />
        ) : currentView === 'home' ? (
          <>
            {/* Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-12 border-b grid-line lg:min-h-[calc(100svh-7.75rem)]">
              <div className="lg:col-span-7 relative overflow-hidden border-b lg:border-b-0 lg:border-r grid-line px-6 pt-12 pb-10 md:px-16 md:py-16 flex flex-col justify-center gap-10 md:gap-14">
                <div
                  className="absolute inset-0 opacity-[0.04] pointer-events-none"
                  aria-hidden="true"
                  style={{ backgroundImage: 'linear-gradient(var(--color-xam-teal) 1px, transparent 1px), linear-gradient(90deg, var(--color-xam-teal) 1px, transparent 1px)', backgroundSize: '40px 40px' }}
                />

                <p
                  aria-hidden="true"
                  className="hidden lg:block absolute left-5 bottom-16 rotate-180 [writing-mode:vertical-rl] label-caps tracking-[0.3em] text-xam-muted"
                >
                  Diseñado en Argentina • XamWell 2026
                </p>

                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  animate={!isLoading ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT }}
                  className="relative z-10 max-w-2xl"
                >
                  <h1 className="font-black uppercase text-xam-teal leading-[0.92] tracking-[-0.02em] text-[clamp(3.25rem,8vw,6rem)]">
                    No hace<br />falta
                  </h1>
                  <p className="font-serif text-xam-dark text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.05] mt-4 md:mt-6">
                    Pero miralo.
                  </p>
                  <p className="mt-6 md:mt-8 max-w-[33rem] text-base md:text-lg leading-relaxed font-medium text-xam-dark">
                    Llaveros y figuras impresos en 3D, a pedido y en Argentina. Plástico con forma de cosas que vas a querer tener.
                  </p>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-8 md:pt-10">
                    <button
                      type="button"
                      onClick={() => goToCollection()}
                      className="group inline-flex items-center justify-center gap-3 min-h-14 px-8 rounded-full bg-xam-teal text-white text-sm font-black uppercase tracking-[0.14em] hover:bg-xam-dark transition-colors"
                    >
                      Explorar colección
                      <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo('custom')}
                      className="inline-flex items-center justify-center min-h-14 px-8 rounded-full border-2 border-xam-teal text-xam-teal text-sm font-black uppercase tracking-[0.14em] hover:bg-xam-teal hover:text-white transition-colors"
                    >
                      Diseño personalizado
                    </button>
                  </div>
                </motion.div>

                <div className="relative z-10 flex items-center gap-4">
                  <div className="flex -space-x-3" aria-hidden="true">
                    {FEATURED_PICKS.slice(0, 3).map((p) => (
                      <div key={p.id} className={`w-11 h-11 rounded-full border-[3px] border-xam-cream overflow-hidden ${p.color}`}>
                        <img src={p.image} alt="" loading="lazy" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <p className="label-caps text-xam-dark">{PRODUCTS.length} piezas y seguimos imprimiendo</p>
                    <button
                      type="button"
                      onClick={() => goTo('archive')}
                      className="text-xs font-bold text-xam-muted underline underline-offset-4 hover:text-xam-teal transition-colors"
                    >
                      Elegí otro y lo imprimimos
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white/40 flex flex-col">
                <h2 className="sr-only">Piezas destacadas</h2>
                <div className="flex-1 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-2 content-center gap-3 md:gap-4 p-4 md:p-8">
                  {HERO_PICKS.map((product, idx) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={!isLoading ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.5, delay: 0.25 + 0.06 * idx, ease: EASE_OUT }}
                    >
                      <ProductCard
                        product={product}
                        price={formatPrice(product.price)}
                        onOpen={() => setSelectedProduct(product)}
                        onAdd={() => addToCart(product)}
                        dark={idx === 3}
                        compact
                        eager
                      />
                    </motion.div>
                  ))}
                </div>

                <div className="surface-dark min-h-16 border-t grid-line flex flex-col sm:flex-row sm:items-center justify-center sm:justify-between gap-1 sm:gap-4 px-6 md:px-8 py-4 bg-xam-dark text-xam-cream shrink-0">
                  <p className="label-caps text-xam-mist">Impreso en PLA, a pedido</p>
                  <p className="label-caps">
                    Desde <span className="text-xam-lime tabular-nums">{formatPrice(MIN_PRICE)}</span>
                  </p>
                </div>
              </div>
            </section>

            {/* Colección curada */}
            <section aria-labelledby="home-collection-title" className="px-6 md:px-12 py-20 md:py-28 border-b grid-line">
              <div className="max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 lg:gap-12 mb-10 md:mb-14">
                  <div>
                    <h2 id="home-collection-title" className="font-black uppercase text-xam-teal leading-[0.95] tracking-[-0.02em] text-[clamp(2.75rem,6vw,4.5rem)]">
                      La colección
                    </h2>
                    <p className="font-serif text-xam-dark text-[clamp(1.75rem,3vw,2.75rem)] leading-tight mt-2">
                      Selección de temporada
                    </p>
                    <p className="mt-5 max-w-md text-base font-medium leading-relaxed text-xam-muted">
                      Se imprime cuando lo pedís. La máquina hace brrrrr, nosotros clac clac, y es tuyo.
                    </p>
                  </div>

                  <div
                    role="group"
                    aria-label="Filtrar por categoría"
                    className="-mx-6 px-6 md:mx-0 md:px-0 flex gap-2 overflow-x-auto no-scrollbar lg:flex-wrap lg:justify-end lg:max-w-xl"
                  >
                    {[FEATURED, ...categories].map((cat) => {
                      const isActive = activeCategory === cat;
                      const count = cat === FEATURED ? null : categoryCounts.get(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => { hasSwitchedCategory.current = true; setActiveCategory(cat); }}
                          className={`shrink-0 inline-flex items-center gap-2 min-h-11 px-5 rounded-full border-2 label-caps transition-colors ${
                            isActive
                              ? 'bg-xam-teal text-white border-xam-teal'
                              : 'border-xam-teal/15 text-xam-teal hover:border-xam-teal/40 hover:bg-white'
                          }`}
                        >
                          {cat}
                          {count !== null && (
                            <span className={`tabular-nums tracking-normal ${isActive ? 'text-xam-lime' : 'text-xam-muted'}`}>{count}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <motion.ul
                  key={activeCategory}
                  initial={hasSwitchedCategory.current ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 lg:gap-6"
                >
                  {homeProducts.map((product) => (
                    <li key={product.id}>
                      <ProductCard
                        product={product}
                        price={formatPrice(product.price)}
                        onOpen={() => setSelectedProduct(product)}
                        onAdd={() => addToCart(product)}
                      />
                    </li>
                  ))}
                </motion.ul>

                <div className="mt-12 md:mt-16 flex justify-center">
                  <button
                    type="button"
                    onClick={() => goToCollection(handoffCategory)}
                    className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 min-h-14 px-6 sm:px-8 rounded-full border-2 border-xam-teal text-xam-teal text-xs sm:text-sm font-black uppercase tracking-[0.1em] sm:tracking-[0.14em] hover:bg-xam-teal hover:text-white transition-colors"
                  >
                    {handoffLabel}
                    <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </button>
                </div>
              </div>
            </section>
          </>
        ) : currentView === 'collection' ? (
          // El key remonta la vista cuando cambia la categoría de entrada o el foco del buscador.
          <div key={`${collectionCategory}-${focusCollectionSearch}`} className="contents">
            <CollectionView
              initialCategory={collectionCategory}
              autoFocusSearch={focusCollectionSearch}
              addToCart={addToCart}
              formatPrice={formatPrice}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onRequestQuote={() => goTo('custom')}
            />
          </div>
        ) : currentView === 'login' ? (
          <LoginView
            onSuccess={(user) => {
              setCurrentUser(user);
              dbService.getUserOrders(user.uid).then(setUserOrders).catch(console.error);
              setCurrentView(viewAfterLogin ?? 'profile');
              setViewAfterLogin(null);
            }}
            onBack={() => setCurrentView('collection')}
          />
        ) : currentView === 'profile' ? (
          currentUser ? (
            <ProfileView
              currentUser={currentUser}
              orders={userOrders}
              onLogout={() => {
                // La dirección no debe quedar para quien use después esta pestaña.
                sessionStorage.removeItem(DELIVERY_DRAFT_KEY);
                localStorage.removeItem(ADMIN_KEY);
                setIsAdminDevice(false);
                setCurrentUser(null);
                setUserOrders([]);
                setCurrentView('collection');
              }}
              onWithdraw={goToWithdrawal}
            onManageOrders={isAdminDevice ? () => goTo('admin-orders') : undefined}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onBack={() => setCurrentView('collection')}
            />
          ) : (
            <LoginView
              onSuccess={(user) => {
                setCurrentUser(user);
                dbService.getUserOrders(user.uid).then(setUserOrders).catch(console.error);
                setCurrentView('profile');
              }}
              onBack={() => setCurrentView('collection')}
            />
          )
        ) : currentView === 'checkout' ? (
          <CheckoutView
            cart={cart}
            total={cartTotal}
            formatPrice={formatPrice}
            onCancel={() => {
              setCurrentView('collection');
              setIsCartOpen(true);
            }}
            onRedirectToMock={() => {
              setCurrentView('mock-payment');
            }}
            onLogin={() => {
              setViewAfterLogin('checkout');
              setCurrentView('login');
            }}
            lastDelivery={userOrders[0]?.delivery}
            buyerName={currentUser?.displayName ?? ''}
          />
        ) : currentView === 'admin-orders' ? (
          <Suspense fallback={<div className="min-h-[80vh]" />}>
            <AdminOrdersView
              currentUser={currentUser}
              authReady={authReady}
              onLogin={() => {
                setViewAfterLogin('admin-orders');
                setCurrentView('login');
              }}
              onAuthorized={() => {
                try {
                  localStorage.setItem(ADMIN_KEY, '1');
                } catch {
                  /* sin localStorage se entra por la URL */
                }
                setIsAdminDevice(true);
              }}
            />
          </Suspense>
        ) : currentView === 'payment-result' && paymentReturn ? (
          <PaymentResultView
            payment={paymentReturn}
            currentUser={currentUser}
            authReady={authReady}
            onOrder={handleReturnedOrder}
            onLogin={() => {
              setViewAfterLogin('payment-result');
              setCurrentView('login');
            }}
            onGoToOrders={() => goTo('profile')}
            onBackToCart={() => {
              goTo('collection');
              setIsCartOpen(true);
            }}
            onShop={() => goTo('collection')}
          />
        ) : import.meta.env.DEV && currentView === 'mock-payment' ? (
          <MockPaymentView
            cart={cart}
            total={cartTotal}
            formatPrice={formatPrice}
            onCancel={() => {
              setCurrentView('checkout');
            }}
          />
        ) : currentView === 'withdrawal' ? (
          <WithdrawalView
            initial={{ name: currentUser?.displayName ?? '', email: currentUser?.email ?? '', orderId: withdrawalOrderId, message: '' }}
            onHelp={() => goTo('help')}
          />
        ) : currentView === 'help' ? (
          <HelpView onWithdraw={() => goToWithdrawal()} onCustom={() => goTo('custom')} />
        ) : currentView === 'custom' ? (
          <CustomDesignView />
        ) : currentView === 'archive' ? (
          <ArchiveView />
        ) : (
          <ProcessView />
        )}
      </main>

      {/* Footer */}
      <footer className="surface-dark bg-xam-dark text-xam-cream px-6 py-16 md:p-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-4">
              <img
                src="/images/logo-icon-white.webp"
                alt=""
                className="h-9 md:h-12 w-auto"
                referrerPolicy="no-referrer"
              />
              <img
                src="/images/logo-text-white.webp"
                alt="XamWell"
                className="h-5 md:h-8 w-auto"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="max-w-[200px] md:max-w-[240px] h-px bg-xam-cream/15" />

            <div className="max-w-[200px] md:max-w-[240px] space-y-1 text-xam-mist" lang="es">
              <p className="text-base md:text-lg font-serif italic leading-none flex justify-between" aria-label="We like making things." lang="en">
                {"We like making things.".split("").map((char, i) => (
                  <span key={i} aria-hidden="true">{char === " " ? " " : char}</span>
                ))}
              </p>
              <p className="text-base md:text-lg font-serif italic leading-none flex justify-between" aria-label="Nos gusta hacer cosas.">
                {"Nos gusta hacer cosas.".split("").map((char, i) => (
                  <span key={i} aria-hidden="true">{char === " " ? " " : char}</span>
                ))}
              </p>
              <p className="text-xs font-sans leading-none flex justify-between" aria-label="私たちは物を作るのが好きです。" lang="ja">
                {"私たちは物を作るのが好きです。".split("").map((char, i) => (
                  <span key={i} aria-hidden="true">{char}</span>
                ))}
              </p>
            </div>

            <div className="max-w-[200px] md:max-w-[240px] h-px bg-xam-cream/15" />

            <div className="flex gap-2 -ml-3">
              <a href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="h-11 w-11 flex items-center justify-center rounded-full text-xam-mist hover:text-xam-lime transition-colors">
                <MessageCircle size={20} aria-hidden="true" />
              </a>
              <a href="https://instagram.com/xamwell.official" target="_blank" rel="noreferrer" aria-label="Instagram" className="h-11 w-11 flex items-center justify-center rounded-full text-xam-mist hover:text-xam-lime transition-colors">
                <Instagram size={20} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-8 md:gap-16">
            <nav aria-labelledby="footer-empresa" className="space-y-5">
              <h2 id="footer-empresa" className="label-caps text-xam-mist">Empresa</h2>
              <ul className="space-y-1 text-sm font-bold">
                <li><button type="button" onClick={() => goTo('process')} className="py-2 hover:text-xam-lime transition-colors">Cómo lo hacemos</button></li>
                <li><button type="button" onClick={() => goTo('custom')} className="py-2 hover:text-xam-lime transition-colors">Contacto</button></li>
              </ul>
            </nav>
            <nav aria-labelledby="footer-soporte" className="space-y-5">
              <h2 id="footer-soporte" className="label-caps text-xam-mist">Soporte</h2>
              <ul className="space-y-1 text-sm font-bold">
                <li><button type="button" onClick={goToOrders} className="py-2 hover:text-xam-lime transition-colors">Seguimiento</button></li>
                <li><a {...helpLink} className="inline-block py-2 hover:text-xam-lime transition-colors">Ayuda y condiciones</a></li>
                <li><a {...withdrawalLink} className="inline-block py-2 hover:text-xam-lime transition-colors">Botón de arrepentimiento</a></li>
                <li><a href={whatsappUrl('Hola! Necesito ayuda para armar o cuidar mi pieza.')} target="_blank" rel="noreferrer" className="inline-block py-2 hover:text-xam-lime transition-colors">Ayuda con tu pieza</a></li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-16 md:mt-24 pt-10 border-t border-xam-cream/10 flex flex-col md:flex-row justify-between items-center gap-6 text-center">
          <p className="text-xs font-bold text-xam-mist">
            © XamWell. Todos los derechos reservados.
          </p>
          <p className="label-caps tracking-[0.3em] bg-xam-teal/40 px-6 py-2.5 rounded-full text-xam-lime">
            De nada, sociedad
          </p>
        </div>
      </footer>

      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
            initial={{ x: '100%' }}
            animate={{ x: 0, transition: { duration: 0.45, ease: EASE_DRAWER } }}
            exit={{ x: '100%', transition: { duration: 0.3, ease: EASE_DRAWER } }}
            className="surface-dark fixed inset-0 z-[100] bg-xam-teal text-xam-cream flex flex-col px-6 py-6 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-12">
              <img src="/images/logo-icon-white.webp" alt="XamWell" className="h-10 w-auto" referrerPolicy="no-referrer" />
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label="Cerrar menú"
                className="h-12 w-12 flex items-center justify-center rounded-full hover:bg-xam-cream/10"
              >
                <X size={28} aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Principal" className="flex flex-col gap-6 text-4xl font-black uppercase tracking-[-0.02em]">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => goTo(item.view)}
                  aria-current={isNavActive(item.view) ? 'page' : undefined}
                  className={`text-left ${isNavActive(item.view) ? 'text-xam-lime' : 'text-xam-cream'}`}
                >
                  {item.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => goTo(currentUser ? 'profile' : 'login')}
                className="text-left text-2xl text-xam-lime mt-4 border-t border-xam-cream/15 pt-8"
              >
                {currentUser ? `Hola, ${firstName} (Perfil)` : 'Ingresar'}
              </button>
            </nav>
            <div className="mt-8 flex flex-col items-start text-base font-bold">
              <a {...helpLink} className="inline-flex items-center min-h-12">Ayuda y condiciones</a>
              <a {...withdrawalLink} className="inline-flex items-center min-h-12">Botón de arrepentimiento</a>
            </div>
            <div className="mt-auto pt-12 flex items-center justify-between gap-4">
              <span className="label-caps text-xam-cream">Ver precios en</span>
              {currencyToggle(true)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>


      {/* Cart Panel */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 bg-xam-dark/60 backdrop-blur-sm z-[60]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="cart-title"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 260 }}
              className="fixed right-0 inset-y-0 w-full max-w-md bg-xam-cream z-[70] shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="px-6 md:px-8 h-20 border-b grid-line flex items-center justify-between bg-xam-cream shrink-0">
                <h2 id="cart-title" className="text-2xl font-black tracking-[-0.02em] uppercase text-xam-dark">
                  Tu pedido
                  {cart.length > 0 && <span className="ml-2 text-base text-xam-muted tabular-nums">({cart.length})</span>}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Cerrar carrito"
                  autoFocus
                  className="h-11 w-11 flex items-center justify-center hover:bg-xam-stone/40 rounded-full transition-colors"
                >
                  <X aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto min-h-0 px-6 md:px-8 py-6 space-y-3">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center gap-5">
                    <div className="h-16 w-16 rounded-full bg-xam-teal/10 text-xam-teal flex items-center justify-center">
                      <ShoppingCart size={26} aria-hidden="true" />
                    </div>
                    <p className="text-base font-bold text-xam-dark">Tu carrito está vacío. Por ahora.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCartOpen(false);
                        goToCollection();
                      }}
                      className="inline-flex items-center gap-2 min-h-12 px-6 rounded-full bg-xam-teal text-white label-caps hover:bg-xam-dark transition-colors"
                    >
                      Ver la colección
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    <AnimatePresence initial={false}>
                    {cart.map((item, i) => {
                      const n = cart.slice(0, i).filter((c) => c.id === item.id).length;
                      return (
                      <motion.li
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 24, transition: { duration: 0.2, ease: EASE_OUT } }}
                        transition={{ duration: 0.25, ease: EASE_OUT }}
                        key={`${item.id}-${n}`}
                        className="group flex items-center gap-2 bg-white p-3 rounded-3xl shadow-sm hover:shadow-md transition-shadow"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProduct(item);
                            setIsCartOpen(false);
                          }}
                          className="flex flex-1 min-w-0 items-center gap-4 text-left rounded-2xl"
                        >
                          <div className={`w-16 h-16 shrink-0 rounded-2xl ${item.color} flex items-center justify-center overflow-hidden`}>
                            <ProductImage src={item.image} alt="" emoji={item.emoji} className="p-1" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-xam-dark truncate">{item.name}</p>
                            <p className="text-sm text-xam-teal font-bold tabular-nums">{formatPrice(item.price)}</p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(i)}
                          aria-label={`Quitar ${item.name} del carrito`}
                          className="h-11 w-11 shrink-0 flex items-center justify-center text-red-700 hover:bg-red-50 rounded-full transition-opacity can-hover:opacity-0 can-hover:group-hover:opacity-100 can-hover:focus-visible:opacity-100"
                        >
                          <X size={16} aria-hidden="true" />
                        </button>
                      </motion.li>
                      );
                    })}
                    </AnimatePresence>
                  </ul>
                )}
              </div>

              <div className="px-6 md:px-8 py-6 bg-white border-t grid-line space-y-4 shrink-0">
                <div className="flex justify-between items-center text-xl font-black tracking-[-0.02em] uppercase">
                  <span>Total</span>
                  <span className="tabular-nums">{formatPrice(cartTotal)}</span>
                </div>
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => {
                    if (!currentUser) {
                      setIsCartOpen(false);
                      setViewAfterLogin('checkout');
                      setCurrentView('login');
                      return;
                    }
                    setIsCartOpen(false);
                    setCurrentView('checkout');
                  }}
                  className="w-full bg-xam-teal text-white min-h-16 rounded-full font-black text-base uppercase tracking-[0.12em] hover:bg-xam-dark disabled:opacity-50 disabled:cursor-not-allowed transition-[background-color,transform,translate,scale,rotate] ease-out active:scale-[0.97] shadow-lg shadow-xam-teal/20"
                >
                  Finalizar compra
                </button>
                {!currentUser && cart.length > 0 && (
                  <p className="text-xs font-medium text-center text-xam-muted">
                    Te vamos a pedir que ingreses a tu cuenta para finalizar.
                  </p>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

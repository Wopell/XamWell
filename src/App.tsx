import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useInView, useSpring } from 'motion/react';
import { ShoppingCart, Search, Menu, X, ArrowRight, Instagram, MessageCircle, Filter, ChevronDown, ChevronUp, Plus, Minus, Trash2 } from 'lucide-react';
import { Product } from './types';
import { PRODUCTS } from './data/products';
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
import { dbService, UserProfile, DbOrder } from './lib/dbService';

// --- CONFIGURACIÓN DE DIVISAS ---
// Cambia este valor para actualizar la cotización (1 USD = X ARS)
const DOLAR_BLUE = 1500; 

function ProductImage({ src, alt, emoji, color, className }: { src?: string, alt: string, emoji?: string, color: string, className?: string }) {
  const [hasError, setHasError] = useState(false);

  // Reset error state if src changes
  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div className={`w-full h-full flex items-center justify-center transition-transform duration-700 group-hover:rotate-12`}>
        <div className="text-4xl md:text-6xl drop-shadow-xl select-none">{emoji || '📦'}</div>
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt}
      onError={() => setHasError(true)}
      className={`w-full h-full object-contain transition-all duration-700 group-hover:scale-110 group-hover:rotate-3 ${className}`}
      referrerPolicy="no-referrer"
    />
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentView, setCurrentView] = useState<'home' | 'collection' | 'custom' | 'archive' | 'process' | 'mock-payment'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [userOrders, setUserOrders] = useState<DbOrder[]>([]);
  const [redirectToCheckoutAfterLogin, setRedirectToCheckoutAfterLogin] = useState(false);
  const [debugError, setDebugError] = useState<string | null>(null);

  useEffect(() => {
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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('status');
    const collectionStatus = params.get('collection_status');
    
    if (status === 'success' || status === 'approved' || collectionStatus === 'approved') {
      const processPaymentSuccess = async () => {
        const cachedCartStr = sessionStorage.getItem('xamwell_pending_cart');
        if (cachedCartStr && currentUser) {
          try {
            const cachedCart = JSON.parse(cachedCartStr);
            const total = cachedCart.reduce((acc: number, item: any) => acc + item.price, 0);
            
            // Register order
            const order = await dbService.placeOrder(currentUser.uid, cachedCart, total);
            setUserOrders(prev => [order, ...prev]);
            
            // Clear pending cart & real cart
            sessionStorage.removeItem('xamwell_pending_cart');
            setCart([]);
            
            // Redirect to Profile View
            setCurrentView('profile');
            
            // Clean URL params (so refreshing doesn't create duplicate orders!)
            window.history.replaceState({}, document.title, window.location.pathname);
          } catch (e) {
            console.error('Error processing successful order:', e);
          }
        }
      };
      
      processPaymentSuccess();
    }
  }, [currentUser]);
  const [cart, setCart] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [collectionPage, setCollectionPage] = useState(0);
  const [currency, setCurrency] = useState<'USD' | 'ARS'>('ARS');

  const ITEMS_PER_PAGE = 6;

  const formatPrice = (price: number | undefined | null) => {
    const safePrice = price || 0;
    if (currency === 'ARS') {
      return `ARS ${(safePrice * DOLAR_BLUE).toLocaleString('es-AR')}`;
    }
    return `$${safePrice.toFixed(2)}`;
  };

  const categories = useMemo(() => {
    return ['Todos', ...Array.from(new Set(PRODUCTS.map(p => p.category)))];
  }, []);

  const filteredProducts = useMemo(() => {
    return activeCategory === 'Todos' 
      ? PRODUCTS 
      : PRODUCTS.filter(p => p.category === activeCategory);
  }, [activeCategory]);

  const visibleProducts = useMemo(() => {
    const start = collectionPage * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, collectionPage]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const nextPage = () => setCollectionPage((prev) => (prev + 1) % totalPages);

  useEffect(() => {
    setCollectionPage(0);
  }, [activeCategory]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    // Resetear estados de visibilidad al cambiar de vista para que el HUD se recalcule
    setIsCollectionVisible(false);
    setIsFooterReached(false);
    setSelectedProduct(null);
  }, [currentView]);

  const [isLogoHovered, setIsLogoHovered] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const collectionRef = useRef<HTMLElement>(null);
  const footerButtonRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  
  const [isCollectionVisible, setIsCollectionVisible] = useState(false);
  const [isFooterReached, setIsFooterReached] = useState(false);

  const isHudVisible = currentView === 'home' && totalPages > 1 && isCollectionVisible && !isFooterReached && !isCartOpen;

  const addToCart = (product: Product) => {
    setCart((prev) => [...prev, product]);
    setIsCartOpen(true);
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <>
      {debugError && (
        <div className="fixed top-0 inset-x-0 bg-red-600 text-white p-6 z-[9999] text-xs font-mono whitespace-pre-wrap overflow-auto max-h-60 shadow-2xl border-b-2 border-red-800">
          <div className="flex justify-between items-center mb-2">
            <span className="font-black uppercase tracking-wider text-sm">⚠️ Runtime Error Detected</span>
            <button onClick={() => setDebugError(null)} className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded font-bold">Cerrar</button>
          </div>
          {debugError}
        </div>
      )}
      <AnimatePresence mode="wait">
        {isLoading && (
          <LoadingScreen onComplete={() => setIsLoading(false)} />
        )}
      </AnimatePresence>
      
      {/* HUD Flotante de Navegación Global */}
      <AnimatePresence>
        {isHudVisible && (
          <motion.div
            key="floating-hud"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="fixed bottom-8 right-8 z-40 flex flex-col items-center gap-3 select-none"
          >
            {/* Arriba */}
            <motion.button
              onClick={() => {
                if (collectionPage > 0) {
                  setCollectionPage(prev => prev - 1);
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              whileHover={{ scale: 1.1, x: -5 }}
              whileTap={{ scale: 0.9 }}
              className="w-12 h-12 rounded-full bg-xam-dark flex items-center justify-center text-white shadow-lg border-2 border-white/20 cursor-pointer backdrop-blur-xl group"
            >
              <ChevronUp size={20} strokeWidth={3} className="group-hover:-translate-y-1 transition-transform" />
            </motion.button>

            {/* Contador / Indicador */}
            <div className="px-3 py-1 bg-xam-teal text-white rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg border border-white/20">
              {collectionPage + 1} / {totalPages}
            </div>

            {/* Abajo */}
            <motion.button
              onClick={nextPage}
              whileHover={{ scale: 1.1, x: -5 }}
              whileTap={{ scale: 0.9 }}
              className="w-12 h-12 rounded-full bg-xam-teal flex items-center justify-center text-white shadow-lg border-2 border-white cursor-pointer group"
            >
              <ChevronDown size={20} strokeWidth={3} className="group-hover:translate-y-1 transition-transform" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <div 
        className={`min-h-screen flex flex-col relative select-none selection:bg-xam-lime selection:text-xam-dark font-sans transition-all duration-1000 ${
          isLoading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
      {/* Navbar */}
      <motion.nav 
        initial={{ y: -50, opacity: 0 }}
        animate={!isLoading ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 z-50 bg-xam-cream/80 backdrop-blur-md h-20 border-b grid-line flex items-center justify-between px-6 md:px-12"
      >
        <button 
          onClick={() => setCurrentView('home')}
          className="flex items-center cursor-pointer h-10 px-0 transition-all duration-500 ease-out"
          onMouseEnter={() => setIsLogoHovered(true)}
          onMouseLeave={() => setIsLogoHovered(false)}
        >
          <div className="flex items-center gap-3">
            <img 
              src="/images/logo-icon-teal.webp" 
              alt="XamWell Icon" 
              className="h-8 md:h-10 w-auto flex-shrink-0 transition-transform duration-300 group-hover:scale-105" 
              referrerPolicy="no-referrer" 
            />
            <motion.div
              initial={false}
              animate={{ 
                width: isLogoHovered ? "auto" : 0, 
                opacity: isLogoHovered ? 1 : 0,
                marginLeft: isLogoHovered ? 12 : 0
              }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden whitespace-nowrap hidden md:block"
            >
              <img 
                src="/images/logo-text-teal.webp" 
                alt="XamWell Logo" 
                className="h-6 md:h-7 w-auto" 
                referrerPolicy="no-referrer" 
              />
            </motion.div>
          </div>
        </button>
        
        <div className="hidden md:flex gap-10 text-xs font-black font-sans uppercase tracking-[0.2em]">
          <button 
            onClick={() => setCurrentView('collection')}
            className={`transition-colors font-black uppercase tracking-[0.2em] ${currentView === 'collection' ? 'text-xam-lime' : 'hover:text-xam-teal'}`}
          >
            Colección
          </button>
          <button 
            onClick={() => setCurrentView('custom')}
            className={`transition-colors font-black uppercase tracking-[0.2em] ${currentView === 'custom' ? 'text-xam-lime' : 'hover:text-xam-teal'}`}
          >
            Diseño a Medida
          </button>
          <button 
            onClick={() => setCurrentView('archive')}
            className={`transition-colors font-black font-sans uppercase tracking-[0.2em] ${currentView === 'archive' ? 'text-xam-lime' : 'hover:text-xam-teal'}`}
          >
            Archivo
          </button>
          <button 
            onClick={() => setCurrentView('process')}
            className={`transition-colors font-black font-sans uppercase tracking-[0.2em] ${currentView === 'process' ? 'text-xam-lime' : 'hover:text-xam-teal'}`}
          >
            Proceso
          </button>
        </div>

        <div className="flex items-center gap-4 md:gap-6">
          <div className="hidden sm:flex bg-xam-teal/10 rounded-full p-1 border border-xam-teal/10">
            <button 
              onClick={() => setCurrency('USD')}
              className={`px-3 py-1 rounded-full text-[9px] font-black transition-all ${currency === 'USD' ? 'bg-xam-teal text-white shadow-sm' : 'text-xam-teal/60 hover:text-xam-teal'}`}
            >
              USD
            </button>
            <button 
              onClick={() => setCurrency('ARS')}
              className={`px-3 py-1 rounded-full text-[9px] font-black transition-all ${currency === 'ARS' ? 'bg-xam-teal text-white shadow-sm' : 'text-xam-teal/60 hover:text-xam-teal'}`}
            >
              ARS
            </button>
          </div>
          <button 
            onClick={() => setIsCartOpen(true)}
            className="group relative h-10 w-10 flex items-center justify-center bg-xam-teal text-white rounded-full hover:bg-xam-dark transition-all active:scale-95 shadow-sm"
          >
            <ShoppingCart size={18} />
            {cart.length > 0 && (
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ 
                  scale: 1,
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{
                  opacity: {
                    repeat: Infinity,
                    duration: 2,
                    ease: "easeInOut"
                  }
                }}
                className="absolute -top-1 -right-1 bg-xam-lime text-xam-dark text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-sm"
              >
                {cart.length}
              </motion.span>
            )}
          </button>
          
          {/* Perfil / Ingresar Button */}
          {currentUser ? (
            <button 
              onClick={() => setCurrentView('profile')}
              className="hidden sm:inline-block px-4 py-2 bg-xam-teal/5 border border-xam-teal/10 hover:bg-xam-teal/10 rounded-full text-[9px] font-black text-xam-teal uppercase tracking-widest transition-all cursor-pointer"
            >
              Hola, {(currentUser.displayName || currentUser.email || 'Usuario').split(' ')[0]}
            </button>
          ) : (
            <button 
              onClick={() => setCurrentView('login')}
              className="hidden sm:inline-block px-6 py-2 border-2 border-xam-teal hover:bg-xam-teal hover:text-white rounded-full text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer"
            >
              Ingresar
            </button>
          )}

          <Search size={20} className="cursor-pointer hover:text-xam-teal transition-colors" />
          <button onClick={() => setIsMenuOpen(true)}>
            <Menu size={24} className="md:hidden cursor-pointer" />
          </button>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '-100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-100%' }}
            className="fixed inset-0 z-[100] bg-xam-teal text-xam-cream flex flex-col p-12"
          >
            <div className="flex justify-between items-center mb-16">
              <img src="/images/logo-icon-white.webp" alt="XamWell" className="h-10 w-auto" referrerPolicy="no-referrer" />
              <button onClick={() => setIsMenuOpen(false)}>
                <X size={32} />
              </button>
            </div>
            <nav className="flex flex-col gap-8 text-4xl font-black font-sans uppercase tracking-tighter">
              <button 
                onClick={() => {
                  setCurrentView('collection');
                  setIsMenuOpen(false);
                }}
                className={`text-left font-sans font-black uppercase tracking-tighter ${currentView === 'collection' ? 'text-xam-lime' : 'text-xam-dark'}`}
              >
                Colección
              </button>
              <button 
                onClick={() => {
                  setCurrentView('custom');
                  setIsMenuOpen(false);
                }}
                className={`text-left font-sans font-black uppercase tracking-tighter ${currentView === 'custom' ? 'text-xam-lime' : 'text-xam-dark'}`}
              >
                Diseño a Medida
              </button>
              <button 
                onClick={() => {
                  setCurrentView('archive');
                  setIsMenuOpen(false);
                }}
                className={`text-left font-sans font-black uppercase tracking-tighter ${currentView === 'archive' ? 'text-xam-lime' : 'text-xam-dark'}`}
              >
                Archivo
              </button>
              <button 
                onClick={() => {
                  setCurrentView('process');
                  setIsMenuOpen(false);
                }}
                className={`text-left font-sans font-black uppercase tracking-tighter ${currentView === 'process' ? 'text-xam-lime' : 'text-xam-dark'}`}
              >
                Proceso
              </button>

              {currentUser ? (
                <button 
                  onClick={() => {
                    setIsMenuOpen(false);
                    setCurrentView('profile');
                  }}
                  className="text-left font-sans font-black uppercase tracking-tighter text-xam-lime mt-8 border-t border-white/10 pt-8"
                >
                  Hola, {(currentUser.displayName || currentUser.email || 'Usuario').split(' ')[0]} (Perfil)
                </button>
              ) : (
                <button 
                  onClick={() => {
                    setIsMenuOpen(false);
                    setCurrentView('login');
                  }}
                  className="text-left font-sans font-black uppercase tracking-tighter text-white mt-8 border-t border-white/10 pt-8 hover:text-xam-lime transition-colors"
                >
                  Ingresar
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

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
            {/* Hero Section */}
            <motion.section 
              ref={heroRef}
              initial={{ opacity: 0 }}
              animate={!isLoading ? { opacity: 1 } : {}}
              transition={{ duration: 1 }}
              className="grid grid-cols-1 lg:grid-cols-12 border-b grid-line h-auto lg:min-h-[calc(100vh-80px)]"
            >
              <div className="lg:col-span-7 p-8 md:p-16 flex flex-col justify-between border-r grid-line relative overflow-hidden">
                {/* Grid Pattern Background */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                     style={{ backgroundImage: 'linear-gradient(#005b59 1px, transparent 1px), linear-gradient(90deg, #005b59 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                
                <motion.div 
                  initial={{ opacity: 0, x: -50 }}
                  animate={!isLoading ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-8 mb-12 relative z-10"
                >
                  <div className="inline-block px-3 py-1 bg-xam-lime text-xam-dark text-[10px] font-black uppercase tracking-[0.15em] rounded">
                    Nuevo Lanzamiento: Serie 01
                  </div>
                  <h1 className="text-6xl md:text-8xl xl:text-9xl font-black leading-[1.05] lg:leading-[1.05] tracking-normal text-xam-teal">
                    CREA SIN<br/>
                    LÍMITES
                    <span className="font-serif text-4xl md:text-6xl font-light block mt-6 text-xam-dark normal-case">
                      Al alcance de tus manos
                    </span>
                  </h1>
                  <p className="max-w-md text-lg leading-relaxed opacity-80 font-bold">
                    Hacemos impresiones de calidad. 
                    Es plástico con forma de cosas. De nada, sociedad.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-6">
                    <button 
                      onClick={() => setCurrentView('collection')}
                      className="bg-xam-teal text-white px-10 py-5 rounded-full font-black text-sm uppercase tracking-widest hover:bg-xam-dark transition-colors flex items-center justify-center gap-2 group whitespace-nowrap min-w-fit"
                    >
                      EXPLORAR COLECCIÓN
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                    <button 
                      onClick={() => setCurrentView('custom')}
                      className="border-2 border-xam-teal text-xam-teal px-10 py-5 rounded-full font-black text-sm uppercase tracking-widest hover:bg-xam-teal hover:text-white transition-all whitespace-nowrap min-w-fit"
                    >
                      DISEÑO PERSONALIZADO
                    </button>
                  </div>
                </motion.div>

                <div className="flex items-center gap-8 pt-12">
                  <div className="flex -space-x-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className={`w-12 h-12 rounded-full border-4 border-xam-cream ${i === 1 ? 'bg-xam-stone' : i === 2 ? 'bg-xam-teal' : 'bg-xam-yellow'}`} />
                    ))}
                  </div>
                  <div className="text-[11px] uppercase tracking-wider font-black">
                    Únete a +2,400 coleccionistas<br/>
                    <button 
                      onClick={() => setCurrentView('archive')}
                      className="opacity-60 underline cursor-pointer hover:opacity-100 transition-opacity uppercase tracking-widest text-[9px]"
                    >
                      Ver el archivo de la comunidad
                    </button>
                  </div>
                </div>
                
                <div className="absolute bottom-1/4 left-0 lg:ml-[-180px] transform -rotate-90 origin-center text-[10px] uppercase tracking-[0.4em] font-black opacity-40 hidden lg:block whitespace-nowrap">
                  DISEÑADO EN ARGENTINA • XAMWELL 2026
                </div>
              </div>

              <div className="lg:col-span-5 bg-white/30 flex flex-col min-h-[600px]">
                <div className="flex-1 p-6 md:p-8 grid grid-cols-2 gap-4 h-full">
                  {PRODUCTS.slice(0, 4).map((product, idx) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 * idx }}
                      onClick={() => setSelectedProduct(product)}
                      className={`relative group cursor-pointer border grid-line rounded-[2.5rem] p-5 flex flex-col overflow-hidden transition-all hover:shadow-2xl ${idx === 3 ? 'bg-xam-dark text-white' : 'bg-white'}`}
                    >
                      <div className={`w-full aspect-square rounded-[1.5rem] relative overflow-hidden flex items-center justify-center transition-transform duration-500 group-hover:scale-90 ${product.color} ${idx === 3 ? 'bg-white/10' : ''} grain z-0`}>
                        <ProductImage 
                          src={product.image} 
                          alt={product.name} 
                          emoji={product.emoji} 
                          color={product.color} 
                        />
                        <div className="absolute inset-0 bg-xam-dark/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>

                      <div className="relative flex-grow flex flex-col justify-end min-h-[80px]">
                        <div className="w-full transition-all duration-500 ease-out group-hover:-translate-y-12 z-10 text-center">
                          <h3 className={`font-black uppercase text-[10px] md:text-xs tracking-tight leading-tight mb-1 ${idx === 3 ? 'text-white' : 'text-xam-dark'}`}>
                            {product.name}
                          </h3>
                          <p className={`text-[10px] md:text-xs font-black ${idx === 3 ? 'text-xam-lime' : 'text-xam-teal'}`}>
                            {formatPrice(product.price)}
                          </p>
                        </div>
                      </div>

                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product);
                        }}
                        className="absolute bottom-0 left-0 w-full h-14 bg-[#FFFF00] flex items-center justify-center gap-2 transition-transform duration-500 ease-out translate-y-full group-hover:translate-y-0 z-20 shadow-[0_-4px_20px_rgba(255,255,0,0.3)]"
                      >
                        <ShoppingCart size={14} className="text-xam-dark" />
                        <span className="font-black text-[9px] uppercase tracking-widest text-xam-dark">Añadir</span>
                      </button>
                    </motion.div>
                  ))}
                </div>
                
                <div className="h-24 border-t grid-line flex items-center justify-between px-8 bg-xam-dark text-white shrink-0">
                  <div className="text-[10px] uppercase tracking-[0.2em] font-black opacity-60">Fibra PLA Sostenible</div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-xam-lime animate-pulse shadow-[0_0_8px_rgba(156,238,140,0.6)]" />
                    <div className="text-[10px] uppercase tracking-[0.15em] font-black">
                      Estado: <span className="text-xam-lime">ACTIVO</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>

            <motion.section 
              ref={collectionRef}
              viewport={{ amount: 0.3 }}
              onViewportEnter={() => setIsCollectionVisible(true)}
              onViewportLeave={(entry) => {
                // Si el elemento sale por abajo (scrolling UP), ocultamos el HUD
                if (entry && entry.boundingClientRect.top > 0) {
                  setIsCollectionVisible(false);
                }
              }}
              className="px-6 md:px-12 py-24 bg-xam-cream overflow-visible border-b grid-line relative z-0"
            >
              <motion.div 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ amount: 0.1, once: true }}
                className="max-w-7xl mx-auto"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-20">
                  <div className="space-y-6">
                    <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-xam-teal">
                      LA COLECCIÓN<br/>
                      <span className="font-serif font-light text-xam-dark text-4xl md:text-5xl block mt-2">Archivo 2026</span>
                    </h2>
                    <p className="max-w-md opacity-70 text-[11px] font-black uppercase tracking-[0.2em]">
                      Cada pieza se imprime bajo demanda usando polímeros reciclados.
                    </p>
                  </div>
                <div className="flex flex-wrap gap-2 md:gap-4">
                  {categories.map(cat => (
                    <button 
                      key={cat} 
                      onClick={() => setActiveCategory(cat)}
                      className={`text-[10px] font-black uppercase tracking-widest px-6 md:px-8 py-3 transition-all rounded-full border-2 whitespace-nowrap min-w-fit ${
                        activeCategory === cat 
                          ? 'bg-xam-teal text-white border-xam-teal shadow-lg shadow-xam-teal/20' 
                          : 'border-xam-teal/10 text-xam-teal/60 hover:border-xam-teal/30'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative overflow-hidden min-h-[500px] md:min-h-[600px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div 
                    key={collectionPage + activeCategory}
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -50 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10"
                  >
                    {visibleProducts.map((product) => (
                      <motion.div 
                        key={product.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => setSelectedProduct(product)}
                        className="group cursor-pointer"
                      >
                        <div className="relative h-full bg-white rounded-[3.5rem] p-6 md:p-8 flex flex-col border-2 border-transparent hover:border-xam-yellow/20 transition-all shadow-sm hover:shadow-2xl overflow-hidden group">
                          <div className="flex justify-between items-start mb-4 z-20">
                            <span className="text-[10px] font-black uppercase tracking-widest text-xam-teal/40">{product.category}</span>
                          </div>
                          
                          {/* Contenedor de Imagen */}
                          <div className={`w-full aspect-square rounded-[2.5rem] ${product.color} mb-6 flex items-center justify-center transition-transform duration-500 group-hover:scale-90 shadow-lg relative overflow-hidden grain z-0`}>
                            <ProductImage 
                              src={product.image} 
                              alt={product.name} 
                              emoji={product.emoji} 
                              color={product.color} 
                            />
                            <div className="absolute inset-0 bg-xam-dark/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>

                          {/* Área de Contenido */}
                          <div className="relative flex-grow flex flex-col items-center justify-end h-32">
                            <div className="w-full transition-all duration-500 ease-out group-hover:-translate-y-14 z-10 text-center">
                              <h3 className="text-sm md:text-base font-black uppercase tracking-tight text-xam-dark leading-tight mb-1">
                                {product.name}
                              </h3>
                              <div className="text-xam-teal font-black text-xs md:text-sm">
                                {formatPrice(product.price)}
                              </div>
                              <p className="text-[10px] opacity-60 font-bold px-2 mt-2 leading-tight text-center line-clamp-2 transition-opacity duration-300 group-hover:opacity-0">
                                {product.description}
                              </p>
                            </div>
                          </div>

                          {/* Barra Amarilla */}
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(product);
                            }}
                            className="absolute bottom-0 left-0 w-full h-16 bg-[#FFFF00] flex items-center justify-center gap-3 transition-transform duration-500 ease-out translate-y-full group-hover:translate-y-0 z-20"
                          >
                            <ShoppingCart size={18} className="text-xam-dark" />
                            <span className="font-black text-[10px] uppercase tracking-widest text-xam-dark">Añadir al carrito</span>
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {totalPages > 1 && (
                <div className="mt-20 flex flex-col items-center gap-10">
                  {/* Indicadores de página */}
                  <div className="flex gap-4">
                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCollectionPage(i)}
                        className={`w-3 h-3 rounded-full transition-all duration-500 ${collectionPage === i ? 'w-10 bg-xam-teal' : 'bg-xam-teal/20'}`}
                      />
                    ))}
                  </div>

                  <div ref={footerButtonRef} className="w-full max-w-4xl mx-auto px-4">
                    <motion.div
                      layout
                      onViewportEnter={() => setIsFooterReached(true)}
                      onViewportLeave={(entry) => {
                        if (entry && entry.boundingClientRect.top > 0) {
                          setIsFooterReached(false);
                        }
                      }}
                      viewport={{ amount: "all" }}
                      className="flex flex-col sm:flex-row gap-4 w-full"
                    >
                      <AnimatePresence mode="popLayout" initial={false}>
                        {collectionPage > 0 && (
                          <motion.button 
                            key="prev-button"
                            layout
                            initial={{ opacity: 0, scale: 0.9, x: -20 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.9, x: -20 }}
                            whileHover={{ y: -4, backgroundColor: "rgba(255, 255, 255, 1)" }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ 
                              layout: { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                              opacity: { duration: 0.3 },
                              y: { duration: 0.2 }
                            }}
                            onClick={() => setCollectionPage(prev => prev - 1)}
                            className="flex-1 group flex flex-col items-center gap-4 py-8 px-12 rounded-[2.5rem] border-2 border-xam-teal/10 hover:border-xam-teal/30 bg-white shadow-sm hover:shadow-xl transition-all overflow-hidden"
                          >
                            <motion.span 
                              layout="position"
                              className="text-[10px] font-black uppercase tracking-[0.4em] text-xam-teal/60 group-hover:text-xam-teal transition-colors whitespace-nowrap"
                            >
                              Anterior
                            </motion.span>
                            <motion.div
                              layout="position"
                              animate={{ y: [0, -4, 0] }}
                              transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                              className="w-10 h-10 rounded-full bg-xam-dark flex items-center justify-center text-white shrink-0 shadow-lg"
                            >
                              <ChevronUp size={20} />
                            </motion.div>
                          </motion.button>
                        )}
                      </AnimatePresence>
                      
                      <motion.button 
                        key="next-button"
                        layout
                        whileHover={{ y: -4, backgroundColor: "rgba(255, 255, 255, 1)" }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ 
                          layout: { duration: 0.4, ease: [0.23, 1, 0.32, 1] },
                          y: { duration: 0.2 }
                        }}
                        onClick={nextPage}
                        className="flex-[2] group flex flex-col items-center gap-4 py-8 px-12 rounded-[2.5rem] border-2 border-xam-teal/10 hover:border-xam-teal/30 bg-white shadow-sm hover:shadow-xl transition-all"
                      >
                        <motion.span 
                          layout="position"
                          className="text-[10px] font-black uppercase tracking-[0.4em] text-xam-teal/60 group-hover:text-xam-teal transition-colors"
                        >
                          {collectionPage === totalPages - 1 ? 'Volver al Inicio' : `Siguiente (${filteredProducts.length - (collectionPage + 1) * ITEMS_PER_PAGE} más)`}
                        </motion.span>
                        <motion.div
                          layout="position"
                          animate={{ 
                            y: [0, 4, 0],
                            rotate: collectionPage === totalPages - 1 ? 180 : 0
                          }}
                          transition={{ 
                            y: { repeat: Infinity, duration: 2.5, ease: "easeInOut" },
                            rotate: { duration: 0.4, ease: [0.23, 1, 0.32, 1] }
                          }}
                          className="w-10 h-10 rounded-full bg-xam-teal flex items-center justify-center text-white shadow-lg"
                        >
                          <ChevronDown size={20} />
                        </motion.div>
                      </motion.button>
                    </motion.div>
                  </div>
                </div>
              )}
              </motion.div>
            </motion.section>
        </>
      ) : currentView === 'collection' ? (
          <CollectionView 
            addToCart={addToCart} 
            formatPrice={formatPrice} 
            onSelectProduct={(p) => setSelectedProduct(p)}
          />
        ) : currentView === 'login' ? (
          <LoginView 
            onSuccess={(user) => {
              setCurrentUser(user);
              dbService.getUserOrders(user.uid).then(setUserOrders).catch(console.error);
              if (redirectToCheckoutAfterLogin) {
                setRedirectToCheckoutAfterLogin(false);
                setCurrentView('checkout');
              } else {
                setCurrentView('profile');
              }
            }}
            onBack={() => setCurrentView('collection')}
          />
        ) : currentView === 'profile' ? (
          currentUser ? (
            <ProfileView 
              currentUser={currentUser}
              orders={userOrders}
              onLogout={() => {
                setCurrentUser(null);
                setUserOrders([]);
                setCurrentView('collection');
              }}
              onSelectProduct={(p) => setSelectedProduct(p)}
              formatPrice={formatPrice}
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
            dolarBlue={DOLAR_BLUE}
            formatPrice={formatPrice}
            onCancel={() => {
              setCurrentView('collection');
              setIsCartOpen(true);
            }}
            onRedirectToMock={() => {
              setCurrentView('mock-payment');
            }}
          />
        ) : currentView === 'mock-payment' ? (
          <MockPaymentView 
            cart={cart}
            total={cartTotal}
            formatPrice={formatPrice}
            onCancel={() => {
              setCurrentView('checkout');
            }}
          />
        ) : currentView === 'custom' ? (
          <CustomDesignView />
        ) : currentView === 'archive' ? (
          <ArchiveView />
        ) : (
          <ProcessView />
        )}
      </main>

      {/* Footer */}
      <footer ref={footerRef} className="bg-xam-dark text-xam-cream p-12 md:p-24">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-4 opacity-70">
              <img 
                src="/images/logo-icon-white.webp" 
                alt="XamWell Icon" 
                className="h-8 md:h-12 w-auto" 
                referrerPolicy="no-referrer" 
              />
              <img 
                src="/images/logo-text-white.webp" 
                alt="XamWell Logo" 
                className="h-5 md:h-8 w-auto" 
                referrerPolicy="no-referrer" 
              />
            </div>
            
            <div className="max-w-[180px] md:max-w-[240px] h-px bg-xam-cream/10" />

            <div className="max-w-[180px] md:max-w-[240px] space-y-0.5">
              <p className="text-sm md:text-lg font-serif opacity-30 italic leading-none flex justify-between">
                {"We like making things.".split("").map((char, i) => (
                  <span key={i}>{char === " " ? "\u00A0" : char}</span>
                ))}
              </p>
              <p className="text-sm md:text-lg font-serif opacity-30 italic leading-none flex justify-between">
                {"Nos gusta hacer cosas.".split("").map((char, i) => (
                  <span key={i}>{char === " " ? "\u00A0" : char}</span>
                ))}
              </p>
              <p className="text-[10px] md:text-xs font-sans opacity-20 leading-none flex justify-between tracking-tighter">
                {"私たちは物を作るのが好きです。".split("").map((char, i) => (
                  <span key={i}>{char}</span>
                ))}
              </p>
            </div>

            <div className="max-w-[180px] md:max-w-[240px] h-px bg-xam-cream/10" />

            <div className="flex gap-6 pt-2 opacity-50">
              <a href="https://wa.me/5491122334455" target="_blank" rel="noreferrer" className="hover:text-xam-lime transition-colors">
                <MessageCircle size={20} />
              </a>
              <a href="https://instagram.com/xamwell.official" target="_blank" rel="noreferrer" className="hover:text-xam-lime transition-colors">
                <Instagram size={20} />
              </a>
            </div>
          </div>
          
          <div className="lg:col-span-6 grid grid-cols-2 gap-8 md:gap-16">
            <div className="space-y-6">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">Empresa</h4>
              <ul className="space-y-4 text-sm font-bold">
                <li><button onClick={() => setCurrentView('collection')} className="hover:text-xam-lime transition-colors">Nuestra Historia</button></li>
                <li><button onClick={() => setCurrentView('process')} className="hover:text-xam-lime transition-colors">Sostenibilidad</button></li>
                <li><button onClick={() => setCurrentView('custom')} className="hover:text-xam-lime transition-colors">Contacto</button></li>
              </ul>
            </div>
            <div className="space-y-6">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40">Soporte</h4>
              <ul className="space-y-4 text-sm font-bold">
                <li><button onClick={() => setCurrentView('custom')} className="hover:text-xam-lime transition-colors">Seguimiento</button></li>
                <li><button onClick={() => setCurrentView('collection')} className="hover:text-xam-lime transition-colors">Garantía</button></li>
                <li><button onClick={() => setCurrentView('process')} className="hover:text-xam-lime transition-colors">Instrucciones</button></li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30">
            © XamWell Lab. Todos los derechos reservados.
          </div>
          <div className="text-[10px] font-black uppercase tracking-[0.4em] bg-xam-teal/30 px-6 py-2 rounded-full text-xam-lime">
            Precisión Sobre Cantidad
          </div>
        </div>
      </footer>

      </div>

      {/* Cart Panel */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-xam-dark/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 inset-y-0 w-full max-w-md bg-xam-cream z-[70] shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="p-8 border-b grid-line flex items-center justify-between bg-xam-cream shrink-0">
                <h3 className="text-2xl font-extrabold tracking-tighter uppercase">Tu Pedido</h3>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-xam-stone/20 rounded-full transition-colors">
                  <X />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto min-h-0 p-8 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="text-6xl opacity-20">🛒</div>
                    <p className="text-sm font-bold uppercase tracking-widest opacity-40">Tu carrito está vacío.</p>
                  </div>
                ) : (
                  cart.map((item, i) => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={`${item.id}-${i}`} 
                      onClick={() => {
                        setSelectedProduct(item);
                        setIsCartOpen(false);
                      }}
                      className="flex gap-4 items-center bg-white p-4 rounded-3xl group shadow-sm hover:shadow-md transition-all cursor-pointer"
                    >
                      <div className={`w-16 h-16 rounded-2xl ${item.color} flex items-center justify-center shadow-inner overflow-hidden`}>
                        <ProductImage 
                          src={item.image} 
                          alt={item.name} 
                          emoji={item.emoji} 
                          color={item.color}
                          className="p-1"
                        />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-xam-dark">{item.name}</h4>
                        <p className="text-xs text-xam-teal font-bold">{formatPrice(item.price)}</p>
                      </div>
                      <button 
                        onClick={(e) => { e.stopPropagation(); removeFromCart(i); }}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <X size={16} />
                      </button>
                    </motion.div>
                  ))
                )}
              </div>

              <div className="p-8 bg-white border-t grid-line space-y-6 shrink-0">
                <div className="flex justify-between items-center text-xl font-extrabold tracking-tighter">
                  <span>TOTAL</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
                <button 
                  disabled={cart.length === 0}
                  onClick={() => {
                    if (!currentUser) {
                      setIsCartOpen(false);
                      setRedirectToCheckoutAfterLogin(true);
                      setCurrentView('login');
                      return;
                    }
                    setIsCartOpen(false);
                    setCurrentView('checkout');
                  }}
                  className="w-full bg-xam-teal text-white py-6 rounded-full font-bold text-lg hover:bg-xam-dark disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] shadow-lg shadow-xam-teal/20"
                >
                  FINALIZAR COMPRA
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>


    </>
  );
}


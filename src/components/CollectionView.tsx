import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ShoppingCart, Filter, ArrowRight, ArrowLeft, Star, ChevronRight, LayoutGrid, List } from 'lucide-react';
import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { EASE_OUT, scrollBehavior } from '../lib/motion';

interface CollectionViewProps {
  addToCart: (product: Product) => void;
  formatPrice: (price: number) => string;
  onSelectProduct: (product: Product) => void;
  /** Categoría con la que abre la vista (p. ej. al venir desde la home). */
  initialCategory?: string;
  /** Enfoca el buscador al abrir (ícono de búsqueda del navbar). */
  autoFocusSearch?: boolean;
}

function ProductImage({ src, alt, emoji, color, className }: { src?: string, alt: string, emoji?: string, color: string, className?: string }) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className={`w-full h-full flex items-center justify-center transition-transform duration-300 ease-out motion-safe:group-hover:rotate-12`}>
        <div className="text-4xl md:text-6xl drop-shadow-xl select-none">{emoji || '📦'}</div>
      </div>
    );
  }

  return (
    <img 
      src={src} 
      alt={alt}
      onError={() => setHasError(true)}
      className={`w-full h-full object-contain transition-transform duration-300 ease-out motion-safe:group-hover:scale-105 motion-safe:group-hover:rotate-2 ${className}`}
      referrerPolicy="no-referrer"
    />
  );
}

export function CollectionView({ addToCart, formatPrice, onSelectProduct, initialCategory = 'Todos', autoFocusSearch = false }: CollectionViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const PRODUCTS_PER_PAGE = 6;

  const recScrollRef = useRef<HTMLDivElement>(null);
  const gridTopRef = useRef<HTMLDivElement>(null);

  const featuredProducts = useMemo(() => {
    // Tomamos productos específicos que sabemos que se ven bien
    const selection = PRODUCTS.filter(p => ['cthulhu', 'ajolote-alien', 'esqueleto-navidad'].includes(p.id));
    return selection.length > 0 ? selection : PRODUCTS.slice(0, 3);
  }, []);
  
  const categories = useMemo(() => {
    return ['Todos', ...Array.from(new Set(PRODUCTS.map(p => p.category)))];
  }, []);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
      const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           p.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchTerm]);

  // Reset to first page when category or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchTerm]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
  }, [filteredProducts.length, PRODUCTS_PER_PAGE]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, start + PRODUCTS_PER_PAGE);
  }, [filteredProducts, currentPage, PRODUCTS_PER_PAGE]);

  const pageRange = useMemo(() => {
    const range = [];
    const delta = 1; // Show 1 page around current page
    
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        range.push(i);
      } else if (
        i === currentPage - delta - 1 ||
        i === currentPage + delta + 1
      ) {
        range.push('...');
      }
    }
    
    return range.filter((item, idx, self) => item !== '...' || self[idx - 1] !== '...');
  }, [currentPage, totalPages]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    gridTopRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  };

  const scrollRec = (direction: 'left' | 'right') => {
    if (recScrollRef.current) {
      const scrollAmount = recScrollRef.current.clientWidth * 0.75;
      recScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: scrollBehavior()
      });
    }
  };

  const nextSlide = () => {
    if (featuredProducts.length === 0) return;
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % featuredProducts.length);
  };
  const prevSlide = () => {
    if (featuredProducts.length === 0) return;
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + featuredProducts.length) % featuredProducts.length);
  };

  const featured = featuredProducts[currentSlide] || PRODUCTS[0];

  const slideVariants = {
    enter: (dir: number) => ({ opacity: 0, x: dir * 60 }),
    center: { opacity: 1, x: 0, transition: { duration: 0.35, ease: EASE_OUT } },
    exit: (dir: number) => ({ opacity: 0, x: dir * -60, transition: { duration: 0.2, ease: EASE_OUT } }),
  };

  return (
    <div className="min-h-screen bg-xam-cream">
      {/* Hero Section with Slider */}
      <section className="relative h-[60vh] md:h-[70vh] border-b grid-line overflow-hidden bg-white">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'linear-gradient(#005b59 1px, transparent 1px), linear-gradient(90deg, #005b59 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        
        <div className="absolute inset-x-0 bottom-0 top-0 flex items-center">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={currentSlide}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="w-full h-full flex flex-col lg:flex-row items-center p-8 md:p-24"
              >
                <div className="flex-1 space-y-6 md:space-y-8 z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.04, duration: 0.35, ease: EASE_OUT }}
                        className="inline-block px-4 py-1.5 bg-xam-lime text-xam-dark text-[10px] md:text-xs font-black uppercase tracking-[0.2em] rounded-full"
                    >
                        Destacado de la Semana
                    </motion.div>
                    <motion.h2 
                        onClick={() => onSelectProduct(featured)}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.08, duration: 0.35, ease: EASE_OUT }}
                        className="text-6xl md:text-9xl font-black font-sans tracking-tighter leading-none text-xam-teal cursor-pointer hover:opacity-80 transition-opacity"
                    >
                        {featured.name.split(' ').map((w, i) => (
                            <span key={i} className="block">{w.toUpperCase()}</span>
                        ))}
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.12, duration: 0.35, ease: EASE_OUT }}
                        className="max-w-md text-base md:text-xl font-bold opacity-80"
                    >
                        {featured.description}
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.16, duration: 0.35, ease: EASE_OUT }}
                        className="flex items-center gap-6"
                    >
                        <button 
                            onClick={() => addToCart(featured)}
                            className="bg-xam-dark text-xam-cream px-10 py-5 rounded-full font-black text-sm uppercase tracking-widest hover:bg-xam-teal transition-colors flex items-center gap-3 shadow-xl"
                        >
                            Comprar Ahora <ArrowRight size={18} />
                        </button>
                        <span className="text-4xl font-sans font-black text-xam-teal uppercase tracking-tighter">
                            {formatPrice(featured.price)}
                        </span>
                    </motion.div>
                </div>
                
                <div className="flex-1 h-full flex items-center justify-center relative cursor-pointer" onClick={() => onSelectProduct(featured)}>
                    <motion.div 
                        initial={{ scale: 0.92, rotate: -6, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        transition={{ type: 'spring', duration: 0.5, bounce: 0.25, delay: 0.05 }}
                        className={`w-64 h-64 md:w-[450px] md:h-[450px] rounded-[4rem] ${featured.color} overflow-hidden shadow-2xl relative grain`}
                    >
                         <ProductImage 
                            src={featured.image} 
                            alt={featured.name} 
                            emoji={featured.emoji} 
                            color={featured.color}
                            className="p-12 scale-125"
                        />
                    </motion.div>
                    
                    {/* Floating accents */}
                    <motion.div 
                        animate={{ y: [0, -20, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute top-20 right-20 w-12 h-12 bg-xam-yellow rounded-full blur-xl opacity-40"
                    />
                </div>
              </motion.div>
            </AnimatePresence>
        </div>

        {/* Slider Controls */}
        <div className="absolute bottom-12 right-8 md:right-24 flex items-center gap-6 z-20">
            <div className="flex gap-2">
                {featuredProducts.map((_, i) => (
                    <button 
                        key={i} 
                        onClick={() => { setDirection(i > currentSlide ? 1 : -1); setCurrentSlide(i); }}
                        className={`h-2 transition-[width,background-color] duration-300 ease-out rounded-full ${currentSlide === i ? 'w-12 bg-xam-teal' : 'w-2 bg-xam-teal/20 hover:bg-xam-teal/40'}`}
                    />
                ))}
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={prevSlide}
                    className="w-14 h-14 rounded-full border-2 border-xam-teal text-xam-teal flex items-center justify-center hover:bg-xam-teal hover:text-white transition-[color,background-color,border-color,transform,translate,scale,rotate] ease-out active:scale-[0.97]"
                >
                    <ArrowLeft size={24} />
                </button>
                <button 
                    onClick={nextSlide}
                    className="w-14 h-14 rounded-full border-2 border-xam-teal text-xam-teal flex items-center justify-center hover:bg-xam-teal hover:text-white transition-[color,background-color,border-color,transform,translate,scale,rotate] ease-out active:scale-[0.97]"
                >
                    <ArrowRight size={24} />
                </button>
            </div>
        </div>
      </section>

      {/* Main Shop Interface */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-24">
        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* Sidebar Filters */}
          <aside className="lg:w-64 space-y-12 shrink-0">
            <div className="space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-xam-teal/40 border-b border-xam-teal/10 pb-4">Categoría</h3>
                <div className="flex flex-col gap-4">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`flex items-center justify-between text-sm font-black uppercase tracking-wider transition-[color,transform,translate,scale,rotate] duration-200 ease-out hover:translate-x-1 ${
                                selectedCategory === cat ? 'text-xam-teal underline underline-offset-8' : 'text-xam-dark/40 hover:text-xam-teal'
                            }`}
                        >
                            <span>{cat}</span>
                            <span className="text-[9px] opacity-40">({cat === 'Todos' ? PRODUCTS.length : PRODUCTS.filter(p => p.category === cat).length})</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-xam-teal/40 border-b border-xam-teal/10 pb-4">Filtrar por</h3>
                <div className="space-y-4">
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" className="w-5 h-5 border-2 border-xam-teal rounded-md accent-xam-teal" />
                        <span className="text-xs font-bold uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">En Oferta</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" className="w-5 h-5 border-2 border-xam-teal rounded-md accent-xam-teal" />
                        <span className="text-xs font-bold uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">Nuevo</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" className="w-5 h-5 border-2 border-xam-teal rounded-md accent-xam-teal" />
                        <span className="text-xs font-bold uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">Stock Limitado</span>
                    </label>
                </div>
            </div>

            <div className="p-8 bg-xam-teal text-xam-cream rounded-[2.5rem] space-y-6 relative overflow-hidden group font-sans">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 transition-transform duration-300 ease-out group-hover:scale-150" />
                <h4 className="text-2xl font-black tracking-tighter leading-tight relative">¿Buscas algo personalizado?</h4>
                <p className="text-xs opacity-70 font-bold relative">Traemos tus ideas al mundo físico con precisión industrial.</p>
                <button className="w-full py-4 bg-xam-lime text-xam-dark rounded-full font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform relative">
                    Pedir Cotización
                </button>
            </div>
          </aside>

          {/* Product Grid Area */}
          <main ref={gridTopRef} className="flex-1 space-y-12 scroll-mt-28">
            {/* Header Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-12 border-b grid-line">
                <div>
                    <h1 className="text-4xl md:text-6xl font-black font-sans tracking-tighter text-xam-teal">COLECCIÓN</h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mt-2">
                        Mostrando {filteredProducts.length} resultados para "{selectedCategory}" (Página {currentPage} de {totalPages})
                    </p>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-xam-teal/40 group-focus-within:text-xam-teal transition-colors" size={16} />
                        <input
                            type="search"
                            aria-label="Buscar productos"
                            autoFocus={autoFocusSearch}
                            placeholder="Buscar..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white border-2 border-xam-teal/5 focus:border-xam-teal rounded-full text-xs font-bold transition-colors outline-none"
                        />
                    </div>
                    
                    <div className="flex bg-white p-1 rounded-full border-2 border-xam-teal/5">
                        <button 
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded-full transition-colors ${viewMode === 'grid' ? 'bg-xam-teal text-white' : 'text-xam-teal/40 hover:bg-xam-teal/10'}`}
                        >
                            <LayoutGrid size={18} />
                        </button>
                        <button 
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-full transition-colors ${viewMode === 'list' ? 'bg-xam-teal text-white' : 'text-xam-teal/40 hover:bg-xam-teal/10'}`}
                        >
                            <List size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Grid */}
            {filteredProducts.length === 0 ? (
                <div className="py-24 text-center space-y-6">
                    <div className="text-8xl opacity-10">🔍</div>
                    <h3 className="text-2xl font-black uppercase tracking-widest text-xam-teal/40">No se encontraron productos</h3>
                    <button 
                        onClick={() => { setSearchTerm(''); setSelectedCategory('Todos'); }}
                        className="text-xs font-black uppercase tracking-[0.2em] underline underline-offset-8 text-xam-teal"
                    >
                        Limpiar todos los filtros
                    </button>
                </div>
            ) : (
                <div className={viewMode === 'grid' 
                    ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8" 
                    : "flex flex-col gap-6"
                }>
                    <AnimatePresence mode="popLayout">
                        {paginatedProducts.map((product) => (
                            <motion.div
                                key={product.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ duration: 0.4, ease: EASE_OUT }}
                                onClick={() => onSelectProduct(product)}
                                className={`group bg-white rounded-[3rem] p-6 border-2 border-transparent hover:border-xam-yellow/20 transition-[border-color,box-shadow] duration-200 ease-[ease] hover:shadow-2xl flex cursor-pointer ${viewMode === 'list' ? 'flex-row items-center gap-8' : 'flex-col'}`}
                            >
                                <div className={`relative ${viewMode === 'list' ? 'w-32 h-32 md:w-48 md:h-48' : 'w-full aspect-square'} rounded-[2rem] ${product.color} mb-6 flex items-center justify-center shadow-lg overflow-hidden shrink-0 grain`}>
                                    <ProductImage 
                                        src={product.image} 
                                        alt={product.name} 
                                        emoji={product.emoji} 
                                        color={product.color} 
                                    />
                                    <div className="absolute top-4 right-4 bg-white/20 p-2 rounded-full backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Star size={14} className="text-xam-yellow fill-xam-yellow" />
                                    </div>
                                </div>
                                
                                <div className={`flex-1 flex flex-col ${viewMode === 'list' ? 'justify-center' : ''}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-xam-teal/40">{product.category}</span>
                                        {product.price > 25 && (
                                            <span className="px-2 py-0.5 bg-xam-yellow text-xam-dark text-[8px] font-black uppercase tracking-widest rounded">Premium</span>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-black uppercase tracking-tight text-xam-dark mb-1 leading-tight group-hover:text-xam-teal transition-colors">
                                        {product.name}
                                    </h3>
                                    <p className="text-[10px] font-bold opacity-40 line-clamp-2 mb-4 leading-relaxed">
                                        {product.description}
                                    </p>
                                    
                                    <div className="flex items-center justify-between mt-auto">
                                        <span className="text-xl font-sans font-black text-xam-teal uppercase tracking-tighter">
                                            {formatPrice(product.price)}
                                        </span>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                                            className="w-12 h-12 bg-xam-teal text-white rounded-full flex items-center justify-center hover:bg-xam-dark transition-[background-color,transform,translate,scale,rotate] ease-out active:scale-[0.97] group-hover:scale-105"
                                        >
                                            <ShoppingCart size={18} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Dynamic Real Pagination */}
            {totalPages > 1 && (
                <div className="pt-16 flex items-center justify-center gap-3 flex-wrap">
                    <button 
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`w-12 h-12 rounded-full border-2 border-xam-teal/20 flex items-center justify-center text-xam-teal transition-[color,background-color,border-color,opacity,transform,translate,scale,rotate] ease-out ${currentPage === 1 ? 'opacity-30 cursor-not-allowed' : 'hover:border-xam-teal hover:bg-xam-teal hover:text-white active:scale-[0.97]'}`}
                    >
                        <ArrowLeft size={18} />
                    </button>
                    
                    <div className="flex gap-2 items-center flex-wrap justify-center">
                        {pageRange.map((p, idx) => (
                            p === '...' ? (
                                <span key={`dots-${idx}`} className="text-xam-teal/40 font-bold px-2 select-none">...</span>
                            ) : (
                                <button 
                                    key={`page-${p}`} 
                                    onClick={() => handlePageChange(Number(p))}
                                    className={`w-12 h-12 rounded-full font-black text-xs transition-[color,background-color,box-shadow,transform,translate,scale,rotate] ease-out flex items-center justify-center ${
                                        Number(p) === currentPage 
                                            ? 'bg-xam-teal text-white shadow-lg scale-105' 
                                            : 'hover:bg-xam-teal/10 text-xam-teal/60'
                                    }`}
                                >
                                    {Number(p) < 10 ? `0${p}` : p}
                                </button>
                            )
                        ))}
                    </div>

                    <button 
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`w-12 h-12 rounded-full border-2 border-xam-teal/20 flex items-center justify-center text-xam-teal transition-[color,background-color,border-color,opacity,transform,translate,scale,rotate] ease-out ${currentPage === totalPages ? 'opacity-30 cursor-not-allowed' : 'hover:border-xam-teal hover:bg-xam-teal hover:text-white active:scale-[0.97]'}`}
                    >
                        <ArrowRight size={18} />
                    </button>
                </div>
            )}
          </main>
        </div>
      </div>

      {/* Recommendations Slider Area */}
      <section className="bg-white py-24 border-t grid-line">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
            <div className="flex justify-between items-end mb-16">
                <div>
                    <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-xam-teal uppercase">Recomendaciones</h2>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mt-4 leading-relaxed">
                        Seleccionamos piezas que complementan tu estilo.<br/>
                        Encuentra lo que no sabías que necesitabas.
                    </p>
                </div>
                <div className="flex gap-4">
                    <button 
                        onClick={() => scrollRec('left')}
                        className="w-14 h-14 rounded-full border-2 border-xam-teal/20 flex items-center justify-center hover:bg-xam-teal hover:text-white transition-[color,background-color,transform,translate,scale,rotate] ease-out text-xam-teal active:scale-[0.97] shadow-sm"
                        title="Anterior"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <button 
                        onClick={() => scrollRec('right')}
                        className="w-14 h-14 rounded-full border-2 border-xam-teal/20 flex items-center justify-center hover:bg-xam-teal hover:text-white transition-[color,background-color,transform,translate,scale,rotate] ease-out text-xam-teal active:scale-[0.97] shadow-sm"
                        title="Siguiente"
                    >
                        <ArrowRight size={24} />
                    </button>
                </div>
            </div>

            <div 
                ref={recScrollRef}
                className="flex gap-8 overflow-x-auto pb-12 no-scrollbar snap-x -mx-4 px-4 scroll-smooth motion-reduce:scroll-auto"
            >
                {PRODUCTS.slice(-6).map(product => (
                    <div key={product.id} onClick={() => onSelectProduct(product)} className="min-w-[280px] md:min-w-[350px] snap-start group cursor-pointer">
                        <div className={`aspect-square rounded-[3.5rem] ${product.color} mb-6 flex items-center justify-center overflow-hidden relative shadow-lg grain`}>
                            <ProductImage 
                                src={product.image} 
                                alt={product.name} 
                                emoji={product.emoji} 
                                color={product.color}
                                className="scale-110 group-hover:scale-[1.15] transition-transform duration-300 ease-out"
                            />
                            <div className="absolute inset-0 bg-xam-teal/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-[ease] backdrop-blur-[2px]" />
                            <button 
                                onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                                className="absolute bottom-10 left-1/2 -translate-x-1/2 px-8 py-4 bg-white text-xam-dark rounded-full font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-[opacity,transform,translate,scale,rotate] duration-200 ease-out shadow-2xl flex items-center gap-2 pointer-events-none group-hover:pointer-events-auto"
                            >
                                Rápido Añadir <ShoppingCart size={14} />
                            </button>
                        </div>
                        <h4 className="font-black uppercase text-sm tracking-tight text-xam-dark group-hover:text-xam-teal transition-colors mb-1">{product.name}</h4>
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{product.category}</span>
                            <span className="font-sans font-black text-xam-teal uppercase tracking-tighter">{formatPrice(product.price)}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section className="bg-xam-dark text-xam-cream p-12 md:p-24 m-6 md:m-12 rounded-[4rem] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#FFFF00 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        
        <div className="relative z-10 max-w-2xl mx-auto text-center space-y-8">
            <h2 className="text-4xl md:text-7xl font-black tracking-tighter leading-none">¿LISTO PARA TU PRÓXIMO LANZAMIENTO?</h2>
            <p className="text-sm md:text-lg font-bold opacity-60">Suscríbete para acceso anticipado a la Serie 02 y descuentos exclusivos para coleccionistas.</p>
            
            <div className="flex flex-col md:flex-row gap-4">
                <input 
                    type="email" 
                    placeholder="TU EMAIL..."
                    className="flex-1 bg-white/10 border-2 border-white/10 focus:border-xam-lime rounded-full px-8 py-5 text-sm font-black outline-none transition-colors placeholder:text-white/20"
                />
                <button className="bg-xam-lime text-xam-dark px-10 py-5 rounded-full font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-[0.97] transition-transform ease-out">
                    Unirme al Lab
                </button>
            </div>
            
            <p className="text-[9px] font-bold opacity-30 uppercase tracking-[0.3em]">Respetamos tu privacidad. No enviamos spam, solo innovación.</p>
        </div>
      </section>
    </div>
  );
}

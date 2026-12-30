import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ShoppingCart, Star, CheckCircle2, ThumbsUp, ShieldCheck, Truck, Clock, MapPin, MessageSquare } from 'lucide-react';
import { Product } from '../types';
import { PRODUCTS } from '../data/products';
import { dbService, UserProfile, DbReview } from '../lib/dbService';
import { EASE_OUT } from '../lib/motion';

interface ProductDetailViewProps {
  product: Product;
  onBack: () => void;
  addToCart: (product: Product) => void;
  formatPrice: (price: number) => string;
  onSelectProduct: (product: Product) => void;
  currentUser: UserProfile | null;
  onOpenAuthModal: () => void;
}

export function ProductDetailView({ 
  product, 
  onBack, 
  addToCart, 
  formatPrice, 
  onSelectProduct,
  currentUser,
  onOpenAuthModal
}: ProductDetailViewProps) {
  const [activeImage, setActiveImage] = useState(product.image);
  const [reviews, setReviews] = useState<DbReview[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [purchaseOrderId, setPurchaseOrderId] = useState<string | null>(null);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [reviewsFailed, setReviewsFailed] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);

  // Sync active image and load real persistent reviews when product or currentUser changes
  useEffect(() => {
    setActiveImage(product.image);
    
    const loadReviewsAndBuyerStatus = async () => {
      try {
        const list = await dbService.getReviews(product.id);
        setReviews(list);
        setReviewsFailed(false);
      } catch (err) {
        console.error('Error loading reviews:', err);
        setReviews([]);
        setReviewsFailed(true);
      }

      if (currentUser) {
        try {
          setPurchaseOrderId(await dbService.findPurchase(currentUser.uid, product.id));
        } catch (err) {
          console.error('Error checking buyer status:', err);
        }
      } else {
        setPurchaseOrderId(null);
      }
    };
    
    loadReviewsAndBuyerStatus();
  }, [product, currentUser]);

  // Nueva pieza → arrancar arriba, sin desplazamiento animado.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [product.id]);

  // Image list helper
  const imagesList = useMemo(() => {
    return product.images && product.images.length > 0 ? product.images : [product.image];
  }, [product]);

  // Star Rating calculations
  const ratingStats = useMemo(() => {
    if (reviews.length === 0) return { avg: 0, count: 0, breakdown: [0, 0, 0, 0, 0] };
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = parseFloat((sum / reviews.length).toFixed(1));
    const breakdown = [0, 0, 0, 0, 0]; // 5, 4, 3, 2, 1 stars
    reviews.forEach(r => {
      const idx = 5 - r.rating;
      if (idx >= 0 && idx < 5) breakdown[idx]++;
    });
    return {
      avg,
      count: reviews.length,
      breakdown: breakdown.map(c => Math.round((c / reviews.length) * 100))
    };
  }, [reviews]);

  // Recommended products list (excluding current)
  const recommendations = useMemo(() => {
    return PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  }, [product]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuthModal();
      return;
    }
    if (!newReview.comment.trim()) return;

    setSubmitFailed(false);
    try {
      const review = await dbService.submitReview(
        product.id,
        currentUser.uid,
        currentUser.displayName || currentUser.email.split('@')[0],
        newReview.rating,
        newReview.comment,
        purchaseOrderId
      );

      setReviews(prev => [review, ...prev]);
      setNewReview({ rating: 5, comment: '' });
      setShowSuccessAlert(true);
      setTimeout(() => setShowSuccessAlert(false), 3000);
    } catch (err) {
      console.error('Error submitting review:', err);
      setSubmitFailed(true);
    }
  };

  return (
    <motion.div
      key={product.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: EASE_OUT }}
      className="min-h-screen bg-xam-cream selection:bg-xam-lime selection:text-xam-dark font-sans overflow-hidden"
    >
      
      {/* Top Banner / Breadcrumb Nav */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 pt-8">
        <button 
          onClick={onBack}
          className="group flex items-center gap-3 text-xs font-black uppercase tracking-widest text-xam-teal/60 hover:text-xam-teal transition-colors"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1.5 transition-transform" />
          Volver a la colección
        </button>
      </section>

      {/* Main Container */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-7 space-y-6">
            <div className={`relative w-full aspect-square rounded-[3.5rem] ${product.color} flex items-center justify-center overflow-hidden shadow-2xl grain`}>
              <AnimatePresence initial={false}>
                <motion.img
                  key={activeImage}
                  src={activeImage}
                  alt={product.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15, ease: EASE_OUT }}
                  className="absolute inset-0 m-auto w-4/5 h-4/5 object-contain mix-blend-normal transition-transform duration-300 ease-out hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              
              <div className="absolute top-8 left-8 px-4 py-1.5 bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-widest rounded-full text-xam-dark border border-white/15">
                {product.category}
              </div>
            </div>

            {/* Gallery Thumbnails */}
            {imagesList.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                {imagesList.map((img, idx) => (
                  <button 
                    key={idx}
                    onMouseEnter={() => setActiveImage(img)}
                    onClick={() => setActiveImage(img)}
                    className={`relative w-24 h-24 rounded-2xl ${product.color} overflow-hidden border-2 transition-[border-color,transform,translate,scale,rotate,box-shadow] duration-150 ease-out shadow-sm shrink-0 grain ${
                      activeImage === img ? 'border-xam-teal scale-95 shadow-inner' : 'border-transparent hover:border-xam-teal/30 hover:scale-95'
                    }`}
                  >
                    <img 
                      src={img} 
                      alt={`${product.name} thumbnail ${idx}`}
                      className="w-full h-full object-contain p-2"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Information & Actions */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-xam-teal/40">{product.category}</span>
                <div className="flex items-center text-xam-yellow gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12} className={`fill-current ${i < Math.round(ratingStats.avg) ? 'text-xam-yellow' : 'text-xam-teal/10'}`} />
                  ))}
                  <span className="text-[9px] font-black text-xam-dark/50 ml-1">({reviews.length})</span>
                </div>
              </div>

              <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-none text-xam-teal">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-4 pt-2">
                <span className="text-4xl md:text-5xl font-sans font-black text-xam-teal tracking-tighter">
                  {formatPrice(product.price)}
                </span>
                <span className="text-xs font-bold whitespace-nowrap text-green-600 bg-green-50 px-3 py-1 rounded-md uppercase tracking-wider">
                  A pedido
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3 border-t border-xam-teal/5 pt-8">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-xam-teal/40">Descripción</h3>
              <p className="text-sm font-bold opacity-75 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Product Specifications */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white rounded-3xl flex items-center gap-3 shadow-sm border border-xam-teal/5">
                <div className="p-2.5 bg-xam-cream text-xam-teal rounded-xl">
                  <Clock size={16} />
                </div>
                <div>
                  <p className="text-[8px] font-black uppercase opacity-40">Impresión</p>
                  <p className="text-[10px] font-black uppercase tracking-wider">Cuando lo pedís</p>
                </div>
              </div>

              <div className="p-4 bg-white rounded-3xl flex items-center gap-3 shadow-sm border border-xam-teal/5">
                <div className="p-2.5 bg-xam-cream text-xam-teal rounded-xl">
                  <Truck size={16} />
                </div>
                <div>
                  <p className="text-[8px] font-black uppercase opacity-40">Envíos</p>
                  <p className="text-[10px] font-black uppercase tracking-wider">A Todo el País</p>
                </div>
              </div>

              <div className="p-4 bg-white rounded-3xl flex items-center gap-3 shadow-sm border border-xam-teal/5">
                <div className="p-2.5 bg-xam-cream text-xam-teal rounded-xl">
                  <ShieldCheck size={16} />
                </div>
                <div>
                  <p className="text-[8px] font-black uppercase opacity-40">Material</p>
                  <p className="text-[10px] font-black uppercase tracking-wider">PLA</p>
                </div>
              </div>

              <div className="p-4 bg-white rounded-3xl flex items-center gap-3 shadow-sm border border-xam-teal/5">
                <div className="p-2.5 bg-xam-cream text-xam-teal rounded-xl">
                  <MapPin size={16} />
                </div>
                <div>
                  <p className="text-[8px] font-black uppercase opacity-40">Hecho en</p>
                  <p className="text-[10px] font-black uppercase tracking-wider">Argentina</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-4 pt-4 border-t border-xam-teal/5">
              <button 
                onClick={() => addToCart(product)}
                className="w-full bg-xam-teal text-white py-6 rounded-full font-black text-xs uppercase tracking-widest hover:bg-xam-dark hover:-translate-y-1 transition-[background-color,transform,translate,scale,rotate] duration-200 ease-out active:scale-[0.97] flex items-center justify-center gap-3 shadow-xl"
              >
                Agregar al carrito <ShoppingCart size={16} />
              </button>
              
              <div className="flex justify-center items-center gap-2 text-[9px] font-black uppercase tracking-widest opacity-40">
                <ShieldCheck size={14} />
                Pagás con Mercado Pago
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Reviews and Ratings Section */}
      <section className="bg-white border-t border-b grid-line py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          
          <div className="space-y-4 mb-16">
            <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-xam-teal uppercase">Opiniones</h2>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Las verificadas son de gente que lo compró</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            
            {/* Rating Summary */}
            <div className="lg:col-span-4 p-8 bg-xam-cream/50 rounded-[2.5rem] border border-xam-teal/5 space-y-6">
              <div className="flex items-center gap-6">
                <span className="text-6xl md:text-7xl font-sans font-black text-xam-teal leading-none">{ratingStats.count > 0 ? ratingStats.avg : '–'}</span>
                <div>
                  <div className="flex text-xam-yellow gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={18} className={`fill-current ${i < Math.round(ratingStats.avg) ? 'text-xam-yellow' : 'text-xam-teal/10'}`} />
                    ))}
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-xam-teal/60 mt-1">{ratingStats.count > 0 ? `Promedio en ${ratingStats.count} ${ratingStats.count === 1 ? 'opinión' : 'opiniones'}` : 'Sin opiniones todavía'}</p>
                </div>
              </div>

              {/* Progress Bars Breakdown */}
              <div className="space-y-3 pt-6 border-t border-xam-teal/5">
                {ratingStats.breakdown.map((pct, idx) => (
                  <div key={idx} className="flex items-center gap-4 text-xs font-bold">
                    <span className="w-14 text-right opacity-60 uppercase">{5 - idx} {5 - idx === 1 ? 'estrella' : 'estrellas'}</span>
                    <div className="flex-1 h-2 bg-xam-teal/5 rounded-full overflow-hidden">
                      <div className="h-full bg-xam-teal rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-8 opacity-60 text-right">{pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews List & New Review Form */}
            <div className="lg:col-span-8 space-y-12">
              
              {/* Form to submit review */}
              <div className="bg-xam-cream/20 p-8 rounded-[2.5rem] border border-dashed border-xam-teal/20 space-y-6">
                <h3 className="text-xl font-black uppercase tracking-tight text-xam-teal">¿Qué te pareció este producto?</h3>
                
                {currentUser ? (
                  <form onSubmit={handleAddReview} className="space-y-4">
                    <div className="flex items-center justify-between gap-4 flex-wrap bg-white/50 px-6 py-3.5 rounded-full border border-xam-teal/5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-wider opacity-40">Publicando como:</span>
                        <span className="text-xs font-black text-xam-teal">{currentUser.displayName}</span>
                      </div>
                      
                      {purchaseOrderId ? (
                        <span className="inline-flex items-center gap-1 text-[8px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded uppercase tracking-wider">
                          <CheckCircle2 size={10} /> Comprador Verificado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[8px] font-black text-xam-teal/60 bg-xam-teal/5 px-2 py-0.5 rounded uppercase tracking-wider">
                          Sin historial de compra
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 px-6 py-3.5 bg-white border border-xam-teal/10 rounded-full">
                      <span className="text-[10px] font-black uppercase tracking-wider opacity-40">Calificación:</span>
                      <div className="flex gap-1 text-xam-teal/25">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button 
                            key={num}
                            type="button"
                            onClick={() => setNewReview(prev => ({ ...prev, rating: num }))}
                            className={`hover:scale-125 transition-transform ${num <= newReview.rating ? 'text-xam-yellow' : ''}`}
                          >
                            <Star size={16} className="fill-current" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea 
                      required
                      rows={3}
                      maxLength={1000}
                      placeholder="¿Cómo salió? ¿Qué te gustó? Si algo no, también contalo."
                      value={newReview.comment}
                      onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                      className="w-full px-6 py-4 bg-white border border-xam-teal/10 focus:border-xam-teal rounded-[2rem] text-xs font-bold outline-none resize-none transition-colors"
                    />

                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <button 
                        type="submit"
                        className="px-8 py-4 bg-xam-teal text-white rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-xam-dark transition-colors shadow-md"
                      >
                        Enviar opinión
                      </button>

                      {showSuccessAlert && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-green-600 bg-green-50 px-4 py-2 rounded-full"
                        >
                          <CheckCircle2 size={14} /> Opinión publicada. Gracias.
                        </motion.div>
                      )}
                      {submitFailed && (
                        <p role="alert" className="text-sm font-bold text-red-700">No pudimos publicar tu opinión. Probá de nuevo.</p>
                      )}
                    </div>
                  </form>
                ) : (
                  <div className="p-6 bg-white rounded-3xl border border-xam-teal/5 flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-sm">
                    <div className="space-y-1">
                      <p className="text-sm font-black text-xam-dark uppercase tracking-tight">Iniciá sesión para opinar</p>
                      <p className="text-[10px] font-bold opacity-60">Así sabemos que del otro lado hay una persona.</p>
                    </div>
                    <button 
                      onClick={onOpenAuthModal}
                      className="px-6 py-3 bg-xam-teal text-white hover:bg-xam-dark text-[10px] font-black uppercase tracking-widest rounded-full shrink-0 transition-colors shadow-md"
                    >
                      Iniciar Sesión
                    </button>
                  </div>
                )}
              </div>

              {/* Reviews List */}
              <div className="space-y-6">
                {reviews.length === 0 ? (
                  <div className="p-12 text-center bg-xam-cream/10 rounded-3xl border border-dashed border-xam-teal/5 flex flex-col items-center justify-center space-y-3">
                    <MessageSquare className="text-xam-teal/20" size={32} />
                    <p className="text-xs font-bold opacity-50 uppercase tracking-widest">{reviewsFailed ? 'No pudimos cargar las opiniones.' : 'Todavía no opinó nadie.'}</p>
                    <p className="text-[10px] font-bold opacity-40">{reviewsFailed ? 'Probá de nuevo en un rato.' : 'Alguien tiene que empezar.'}</p>
                  </div>
                ) : (
                  reviews.map((r) => (
                    <div key={r.id} className="p-6 bg-white rounded-3xl shadow-sm border border-xam-teal/5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex text-xam-yellow gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={12} className={`fill-current ${i < r.rating ? 'text-xam-yellow' : 'text-xam-teal/10'}`} />
                            ))}
                          </div>
                          <span className="text-xs font-black text-xam-dark mt-1 block">{r.name}</span>
                        </div>
                        
                        <div className="text-right">
                          <span className="text-[9px] font-bold opacity-30 block">{r.date}</span>
                          {r.verified && (
                            <span className="inline-flex items-center gap-1 text-[8px] font-black text-green-600 uppercase tracking-wider mt-1 bg-green-50 px-2 py-0.5 rounded">
                              <CheckCircle2 size={10} /> Compra verificada
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs font-bold opacity-70 leading-relaxed">
                        {r.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* Recommendations / Related Products Slider */}
      {recommendations.length > 0 && (
        <section className="bg-xam-cream py-24 border-b grid-line">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-xam-teal uppercase mb-12">Ya que estás</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {recommendations.map(p => (
                <div 
                  key={p.id} 
                  onClick={() => onSelectProduct(p)}
                  className="group cursor-pointer bg-white rounded-[2.5rem] p-5 border border-transparent hover:border-xam-yellow/20 transition-[border-color,box-shadow] duration-200 ease-[ease] hover:shadow-xl flex flex-col justify-between"
                >
                  <div className={`aspect-square rounded-[1.5rem] ${p.color} flex items-center justify-center overflow-hidden relative shadow-sm grain`}>
                    <img 
                      src={p.image} 
                      alt={p.name}
                      className="w-4/5 h-4/5 object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <div className="mt-4 space-y-1">
                    <span className="text-[8px] font-black uppercase tracking-widest text-xam-teal/40 block">{p.category}</span>
                    <h4 className="text-sm font-black uppercase tracking-tight text-xam-dark group-hover:text-xam-teal transition-colors truncate">{p.name}</h4>
                    <div className="flex justify-between items-baseline pt-1">
                      <span className="text-base font-sans font-black text-xam-teal tracking-tighter">{formatPrice(p.price)}</span>
                      <span className="text-[8px] font-black text-xam-teal uppercase tracking-widest bg-xam-teal/5 px-2 py-0.5 rounded">Ver detalles</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

    </motion.div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Loader2, ArrowLeft, Key, Link as LinkIcon, Sparkles, CreditCard, Landmark, Wallet, AlertCircle } from 'lucide-react';
import { Product } from '../types';
import { EASE_OUT } from '../lib/motion';
import { dbService } from '../lib/dbService';
import { Delivery, DELIVERY_DRAFT_KEY, EMPTY_DELIVERY } from '../lib/delivery';
import { DeliveryForm } from './DeliveryForm';

interface CheckoutViewProps {
  cart: Product[];
  total: number;
  formatPrice: (price: number | undefined | null) => string;
  /** La cotización con la que se están mostrando los precios. */
  exchangeRate: number | null;
  onExchangeRateChange: (rate: number) => void;
  onCancel: () => void;
  onRedirectToMock: () => void;
  onLogin: () => void;
  /** Entrega de la última compra, para no volver a escribirla. */
  lastDelivery: Delivery | undefined;
  buyerName: string;
}

const GATEWAY_ERROR = 'No pudimos conectar con Mercado Pago.';

// Los precios y la cotización los pone el servidor. La que vio el cliente se envía
// solo para que el servidor avise, en vez de cobrar, si ya no es la misma.
async function requestPreference(
  cart: Product[],
  delivery: Delivery,
  exchangeRate: number | null,
): Promise<{ initPoint?: string; code?: string; error?: string; newRate?: number }> {
  const idToken = await dbService.getIdToken();
  const response = await fetch('/api/create-preference', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {})
    },
    body: JSON.stringify({ productIds: cart.map((item) => item.id), delivery, exchangeRate })
  });
  const data = await response.json();
  return { initPoint: response.ok ? data.init_point : undefined, code: data.code, error: data.error, newRate: data.exchangeRate };
}

function readDraft(): Delivery | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DELIVERY_DRAFT_KEY) || 'null');
    return draft ? { ...EMPTY_DELIVERY, ...draft } : null;
  } catch {
    return null;
  }
}

export function CheckoutView({ cart, total, formatPrice, exchangeRate, onExchangeRateChange, onCancel, onRedirectToMock, onLogin, lastDelivery, buyerName }: CheckoutViewProps) {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [tokenLoading, setTokenLoading] = useState(false);
  const [error, setError] = useState('');
  const [needsTokenSetup, setNeedsTokenSetup] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [priceChanged, setPriceChanged] = useState(false);
  // null mientras se completa el formulario; el pago empieza al enviarlo.
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const initialDelivery = useMemo<Delivery>(
    () => readDraft() ?? lastDelivery ?? { ...EMPTY_DELIVERY, name: buyerName },
    // Al volver a editar se recupera lo último que escribió.
    [lastDelivery, buyerName, delivery],
  );

  // Al volver "atrás" desde Mercado Pago el navegador puede mostrar la página congelada en "Redireccionando...".
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setDelivery(null);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  const submitDelivery = (submitted: Delivery) => {
    try {
      sessionStorage.setItem(DELIVERY_DRAFT_KEY, JSON.stringify(submitted));
    } catch {
      /* sin sessionStorage solo se pierde el borrador */
    }
    setDelivery(submitted);
    initiateCheckout(submitted);
  };

  const initiateCheckout = async (delivery: Delivery) => {
    setLoading(true);
    setError('');
    setNeedsLogin(false);
    setPriceChanged(false);

    try {
      const { initPoint, code, error: message, newRate } = await requestPreference(cart, delivery, exchangeRate);

      if (initPoint) {
        // Redirect directly to the real Mercado Pago checkout screen
        window.location.href = initPoint;
      } else if (import.meta.env.DEV && (code === 'not_configured' || code === 'invalid_credentials')) {
        // Development only: a shopper must never be asked for the store's token
        setNeedsTokenSetup(true);
      } else {
        setNeedsLogin(code === 'auth_required');
        if (code === 'price_changed' && newRate) {
          onExchangeRateChange(newRate);
          setPriceChanged(true);
        }
        setError(message || GATEWAY_ERROR);
      }
    } catch (err) {
      console.error('Checkout creation failed:', err);
      setError(GATEWAY_ERROR);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim() || !delivery) return;

    if (!token.startsWith('TEST-') && !token.startsWith('APP_USR-')) {
      setError('El token debe comenzar con "TEST-" (Sandbox) o "APP_USR-" (Producción)');
      return;
    }

    setTokenLoading(true);
    setError('');

    try {
      const response = await fetch('/api/save-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: token.trim() }),
      });

      if (response.ok) {
        // Retry checkout creation now that token is saved in memory & .env
        const { initPoint } = await requestPreference(cart, delivery, exchangeRate);
        
        if (initPoint) {
          window.location.href = initPoint;
        } else {
          setError('El token fue guardado, pero Mercado Pago lo rechazó por no ser un token válido.');
        }
      } else {
        const data = await response.json();
        setError(data.error || 'Error al guardar el token');
      }
    } catch (err) {
      setError('Error al conectar con la pasarela.');
    } finally {
      setTokenLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-xam-cream p-6 md:p-12 font-sans flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="w-full max-w-4xl bg-white rounded-[2.5rem] border border-xam-teal/5 shadow-2xl overflow-hidden flex flex-col md:flex-row grain"
      >
        
        {/* Left Column: Cart Summary */}
        <div className="md:w-5/12 bg-xam-teal text-white p-8 md:p-12 flex flex-col relative overflow-hidden grain">
          <div className="space-y-8 z-10 relative">
            <button 
              onClick={onCancel}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} /> Cancelar Compra
            </button>

            <div>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-xam-lime">XamWell</span>
              <h2 className="text-3xl font-black uppercase tracking-tight text-white mt-1">Tu Compra</h2>
            </div>

            {/* Cart Items list */}
            <div className="space-y-4 max-h-[30vh] overflow-y-auto pr-2 no-scrollbar border-t border-b border-white/10 py-6">
              {cart.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/5">
                  <div className={`w-12 h-12 rounded-xl ${item.color} flex items-center justify-center shadow-inner shrink-0 overflow-hidden grain`}>
                    <img src={item.image} alt={item.name} className="w-4/5 h-4/5 object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black truncate uppercase tracking-tight">{item.name}</p>
                    <p className="text-[10px] opacity-75 font-bold">{formatPrice(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 z-10 relative space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Total a pagar</p>
            <p className="text-4xl font-sans font-black tracking-tighter text-xam-lime">{formatPrice(total)}</p>
            <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider text-white/40 pt-2">
              <ShieldCheck size={12} /> Pago encriptado por Mercado Pago
            </div>
          </div>
        </div>

        {/* Right Column: Checkout Handler */}
        <div className="md:w-7/12 p-6 sm:p-8 md:p-12 flex flex-col justify-center">
          {!delivery ? (
            <DeliveryForm initial={initialDelivery} onSubmit={submitDelivery} />
          ) : loading ? (
            <div className="text-center space-y-4 py-12">
              <Loader2 size={40} className="animate-spin text-xam-teal mx-auto" />
              <p className="text-sm font-black uppercase tracking-widest text-xam-teal">Generando Pago Seguro...</p>
              <p className="text-xs text-xam-teal/60 font-semibold">Iniciando conexión cifrada con Mercado Pago Checkout Pro</p>
            </div>
          ) : import.meta.env.DEV && needsTokenSetup ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight text-xam-dark">Configurar Pasarela de Pagos</h3>
                <p className="text-xs text-xam-teal/60 font-medium">El proyecto no tiene credenciales de cobro vinculadas.</p>
              </div>

              <div className="space-y-3.5 text-xs text-xam-dark font-medium leading-relaxed">
                <p>
                  Para procesar cobros en tu tienda con tarjetas reales (Visa, MasterCard, etc.), tenés que ingresar tu credencial de Mercado Pago:
                </p>

                <div className="p-4 bg-gray-50 rounded-2xl border border-xam-teal/5 shadow-sm space-y-2">
                  <div className="flex items-center gap-2 text-xam-teal font-black uppercase tracking-wider text-[9px]">
                    <Sparkles size={14} className="text-xam-lime animate-pulse" /> Modos de Credenciales:
                  </div>
                  <ul className="space-y-1 list-disc pl-4 opacity-85 text-[10px]">
                    <li><strong>Pruebas (Sandbox):</strong> Token <code className="bg-white border px-1 py-0.5 rounded text-red-500 font-mono font-bold">TEST-...</code>. Permite simular transacciones completas con tarjetas de pruebas de Mercado Pago.</li>
                    <li><strong>Real (En vivo):</strong> Token <code className="bg-white border px-1 py-0.5 rounded text-green-600 font-mono font-bold">APP_USR-...</code>. Procesa cobros de dinero real.</li>
                  </ul>
                </div>

                <a 
                  href="https://www.mercadopago.com.ar/developers/panel" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-1 text-xam-teal font-bold hover:underline"
                >
                  <LinkIcon size={12} /> Obtener mi token gratis en Mercado Pago <ArrowLeft className="rotate-180" size={10} />
                </a>
              </div>

              {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 text-xs font-bold flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSaveToken} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest opacity-40">Mercado Pago Access Token</label>
                  <input 
                    required
                    type="password" 
                    placeholder="TEST-xxxx o APP_USR-xxxx"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    disabled={tokenLoading}
                    className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-2xl text-xs font-bold outline-none shadow-inner transition-colors"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={tokenLoading || !token}
                  className="w-full py-4.5 bg-xam-teal hover:bg-xam-dark text-white rounded-full font-black text-xs uppercase tracking-widest transition-colors shadow-md flex items-center justify-center gap-2"
                >
                  {tokenLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Guardando clave...
                    </>
                  ) : (
                    'Vincular y Pagar'
                  )}
                </button>
              </form>

              <div className="pt-4 border-t border-xam-teal/5 text-center">
                <button 
                  onClick={onRedirectToMock}
                  className="text-[10px] font-black uppercase tracking-widest text-xam-teal/60 hover:text-xam-teal transition-colors cursor-pointer"
                >
                  Probar con Simulación Local (Sin credenciales)
                </button>
              </div>
            </div>
          ) : error ? (
            <div role="alert" className="text-center space-y-4 py-12">
              <AlertCircle size={40} className="text-red-600 mx-auto" />
              <h3 className="text-xl font-black uppercase tracking-tight text-xam-dark">{priceChanged ? 'Cambió el precio' : 'No se pudo iniciar el pago'}</h3>
              <p className="text-sm text-xam-dark font-medium">{error} No se realizó ningún cobro.</p>
              <div className="flex flex-col items-center gap-4 pt-4">
                <button
                  onClick={() => (needsLogin ? onLogin() : initiateCheckout(delivery))}
                  className="w-full max-w-xs py-4 bg-xam-teal hover:bg-xam-dark text-white rounded-full font-black text-xs uppercase tracking-widest transition-colors shadow-md cursor-pointer"
                >
                  {needsLogin ? 'Ingresar' : priceChanged ? 'Pagar el nuevo total' : 'Reintentar'}
                </button>
                <button
                  onClick={() => {
                    setError('');
                    setDelivery(null);
                  }}
                  className="min-h-11 text-sm font-bold text-xam-teal hover:underline cursor-pointer"
                >
                  Cambiar los datos de entrega
                </button>
                <button
                  onClick={onCancel}
                  className="min-h-11 text-sm font-bold text-xam-teal hover:underline cursor-pointer"
                >
                  Volver al carrito
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4 py-12">
              <Loader2 size={40} className="animate-spin text-xam-teal mx-auto" />
              <p className="text-sm font-black uppercase tracking-widest text-xam-teal">Redireccionando...</p>
              <p className="text-xs text-xam-teal/60 font-semibold">Cargando la pasarela oficial de Mercado Pago para procesar tu pago</p>
            </div>
          )}
        </div>

      </motion.div>
    </div>
  );
}

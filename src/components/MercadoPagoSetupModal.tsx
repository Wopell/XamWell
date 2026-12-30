import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldAlert, Key, Link as LinkIcon, Sparkles, Loader2, ArrowRight } from 'lucide-react';

interface MercadoPagoSetupModalProps {
  onClose: () => void;
  onSaveSuccess: (token: string) => void;
  onUseLocalMock: () => void;
}

export function MercadoPagoSetupModal({ onClose, onSaveSuccess, onUseLocalMock }: MercadoPagoSetupModalProps) {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;

    if (!token.startsWith('TEST-') && !token.startsWith('APP_USR-')) {
      setError('El token debe comenzar con "TEST-" (Sandbox) o "APP_USR-" (Producción)');
      return;
    }

    setLoading(true);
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
        onSaveSuccess(token.trim());
      } else {
        const data = await response.json();
        setError(data.error || 'Error al guardar el token');
      }
    } catch (err) {
      setError('Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-xam-dark/60 backdrop-blur-sm z-[90]"
      />

      {/* Modal Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 250 }}
        className="fixed inset-x-4 bottom-4 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-lg w-full bg-xam-cream rounded-[2.5rem] shadow-2xl border border-xam-teal/10 z-[100] overflow-hidden flex flex-col grain"
      >
        <div className="p-8 border-b grid-line flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600">
              <ShieldAlert size={18} />
            </div>
            <div className="space-y-0.5">
              <h3 className="text-lg font-black uppercase tracking-tight text-xam-dark">Activar Pago Real</h3>
              <p className="text-[9px] font-black uppercase tracking-wider opacity-40">Configuración de Pasarela Mercado Pago</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-xam-stone/20 rounded-full transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-8 space-y-6 flex-1 overflow-y-auto max-h-[75vh]">
          <div className="space-y-3.5 text-xs text-xam-dark font-medium leading-relaxed">
            <p>
              Para procesar cobros reales que <strong>validen números de tarjeta</strong>, vencimientos e ingresen dinero a tu cuenta (tal como funciona en WooCommerce o Shopify), tenés que vincular tus credenciales de Mercado Pago.
            </p>

            <div className="p-4 bg-white rounded-2xl border border-xam-teal/5 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-xam-teal font-black uppercase tracking-wider text-[10px]">
                <Sparkles size={14} className="text-xam-lime animate-pulse" /> Modos Disponibles:
              </div>
              <ul className="space-y-1.5 list-disc pl-4 opacity-80 text-[11px]">
                <li><strong>Sandbox (Recomendado para pruebas):</strong> Comienza con <code className="bg-gray-100 px-1 py-0.5 rounded text-red-500 font-bold">TEST-</code>. Valida tarjetas de pruebas (números reales, rechazo si están vencidas, saldo insuficiente, etc.) sin debitar dinero real.</li>
                <li><strong>Producción (En vivo):</strong> Comienza con <code className="bg-gray-100 px-1 py-0.5 rounded text-green-600 font-bold">APP_USR-</code>. Cobra de verdad utilizando tarjetas bancarias reales.</li>
              </ul>
            </div>

            <a 
              href="https://www.mercadopago.com.ar/developers/panel" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="inline-flex items-center gap-1.5 text-xam-teal font-bold hover:underline"
            >
              <LinkIcon size={14} /> Obtener mis credenciales de Mercado Pago <ArrowRight size={12} />
            </a>
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 text-xs font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-widest opacity-40 flex items-center gap-1.5">
                <Key size={12} /> Mercado Pago Access Token
              </label>
              <input 
                required
                type="password" 
                placeholder="TEST-... o APP_USR-..."
                value={token}
                onChange={(e) => setToken(e.target.value)}
                disabled={loading}
                className="w-full px-5 py-4 bg-white border border-gray-200 focus:border-xam-teal rounded-2xl text-xs font-bold outline-none outline-0 outline-offset-0 shadow-inner transition-colors"
              />
            </div>

            <button 
              type="submit"
              disabled={loading || !token}
              className="w-full py-4.5 bg-xam-teal hover:bg-xam-dark text-white rounded-full font-black text-xs uppercase tracking-widest transition-[background-color,opacity] shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Guardando configuración...
                </>
              ) : (
                'Vincular y Procesar Pago'
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-xam-teal/5 flex justify-center">
            <button 
              onClick={onUseLocalMock}
              className="text-[10px] font-black uppercase tracking-widest text-xam-teal/60 hover:text-xam-teal transition-colors"
            >
              Continuar con Simulación de Pruebas
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

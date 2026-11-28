import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, CreditCard, Landmark, DollarSign, Wallet, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Product } from '../types';
import { EASE_OUT } from '../lib/motion';

interface MockPaymentViewProps {
  cart: Product[];
  total: number;
  formatPrice: (price: number) => string;
  onCancel: () => void;
}

export function MockPaymentView({ cart, total, formatPrice, onCancel }: MockPaymentViewProps) {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'transfer' | 'cash'>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  // Format Card Number (adds spaces every 4 digits)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 16);
    const matches = val.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(' '));
    } else {
      setCardNumber(val);
    }
  };

  // Format Expiry Date (adds slash)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 2) {
      setExpiry(`${val.substring(0, 2)}/${val.substring(2)}`);
    } else {
      setExpiry(val);
    }
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    // Simulate server response delay
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      
      // Redirect back to store after 2 seconds with success parameters
      setTimeout(() => {
        window.location.href = 'http://localhost:3000/?status=success';
      }, 1500);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="w-full max-w-2xl bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-150 flex flex-col md:flex-row"
      >
        
        {/* Left Column: Summary (Teal backdrop) */}
        <div className="md:w-5/12 bg-xam-teal text-xam-cream p-8 flex flex-col justify-between relative overflow-hidden grain">
          <div className="space-y-6 z-10 relative">
            <button 
              onClick={onCancel}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/60 hover:text-white transition-colors"
            >
              <ArrowLeft size={14} /> Cancelar Pago
            </button>

            <div>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-xam-lime">Laboratorio Xamwell</span>
              <h2 className="text-2xl font-black uppercase tracking-tight text-white mt-1">Resumen de Compra</h2>
            </div>

            {/* Scrollable Items */}
            <div className="space-y-4 max-h-48 overflow-y-auto pr-2 no-scrollbar">
              {cart.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                  <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center shadow-inner overflow-hidden shrink-0 grain`}>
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

          <div className="pt-8 border-t border-white/10 z-10 relative space-y-2 mt-8 md:mt-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Total a pagar</p>
            <p className="text-3xl font-sans font-black tracking-tighter text-xam-lime">{formatPrice(total)}</p>
            <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-wider text-white/40 pt-2">
              <ShieldCheck size={12} /> Pago 100% Protegido
            </div>
          </div>
        </div>

        {/* Right Column: Checkout Form */}
        <div className="md:w-7/12 p-8 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight text-xam-dark">Método de Pago</h3>
              <p className="text-[10px] font-bold opacity-50">Elige cómo deseas completar tu compra simulada</p>
            </div>

            {/* Selector Grid */}
            <div className="grid grid-cols-3 gap-3">
              <button 
                onClick={() => setPaymentMethod('card')}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-[color,background-color,border-color,box-shadow] ${
                  paymentMethod === 'card' 
                    ? 'border-xam-teal bg-xam-teal/5 text-xam-teal font-bold shadow-sm' 
                    : 'border-gray-200 hover:border-xam-teal/20 text-gray-400'
                }`}
              >
                <CreditCard size={18} />
                <span className="text-[9px] font-black uppercase tracking-wider">Tarjeta</span>
              </button>

              <button 
                onClick={() => setPaymentMethod('transfer')}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-[color,background-color,border-color,box-shadow] ${
                  paymentMethod === 'transfer' 
                    ? 'border-xam-teal bg-xam-teal/5 text-xam-teal font-bold shadow-sm' 
                    : 'border-gray-200 hover:border-xam-teal/20 text-gray-400'
                }`}
              >
                <Landmark size={18} />
                <span className="text-[9px] font-black uppercase tracking-wider">Transfer</span>
              </button>

              <button 
                onClick={() => setPaymentMethod('cash')}
                className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-[color,background-color,border-color,box-shadow] ${
                  paymentMethod === 'cash' 
                    ? 'border-xam-teal bg-xam-teal/5 text-xam-teal font-bold shadow-sm' 
                    : 'border-gray-200 hover:border-xam-teal/20 text-gray-400'
                }`}
              >
                <Wallet size={18} />
                <span className="text-[9px] font-black uppercase tracking-wider">Efectivo</span>
              </button>
            </div>

            {/* Dynamic Form Content */}
            <div className="min-h-[220px] flex items-center justify-center">
              {processing ? (
                <div className="flex flex-col items-center justify-center space-y-3 text-center">
                  <Loader2 size={32} className="animate-spin text-xam-teal" />
                  <p className="text-xs font-black uppercase tracking-widest text-xam-teal">Procesando pago...</p>
                  <p className="text-[10px] font-bold opacity-50">Conectando de forma segura con la pasarela</p>
                </div>
              ) : success ? (
                <div className="flex flex-col items-center justify-center space-y-3 text-center">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }}
                  >
                    <CheckCircle2 size={40} className="text-green-600" />
                  </motion.div>
                  <p className="text-sm font-black uppercase tracking-widest text-green-600">¡Pago Aprobado!</p>
                  <p className="text-[10px] font-bold opacity-50">Redireccionando de vuelta a la tienda...</p>
                </div>
              ) : paymentMethod === 'card' ? (
                <form onSubmit={handlePay} className="w-full space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-wider opacity-40">Número de Tarjeta</label>
                    <input 
                      required
                      type="text" 
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-xl text-xs font-bold outline-none outline-0 outline-offset-0 transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-wider opacity-40">Nombre del Titular</label>
                    <input 
                      required
                      type="text" 
                      placeholder="COMO FIGURA EN LA TARJETA"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-xl text-xs font-bold outline-none outline-0 outline-offset-0 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-wider opacity-40">Vencimiento</label>
                      <input 
                        required
                        type="text" 
                        placeholder="MM/AA"
                        value={expiry}
                        onChange={handleExpiryChange}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-xl text-xs font-bold outline-none outline-0 outline-offset-0 transition-colors text-center"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase tracking-wider opacity-40">Cód. Seguridad</label>
                      <input 
                        required
                        type="password" 
                        placeholder="CVV"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').substring(0, 4))}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-xl text-xs font-bold outline-none outline-0 outline-offset-0 transition-colors text-center"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-4.5 bg-xam-teal hover:bg-xam-dark text-white rounded-full font-black text-xs uppercase tracking-widest transition-colors shadow-md mt-4"
                  >
                    Simular Pago
                  </button>
                </form>
              ) : paymentMethod === 'transfer' ? (
                <div className="text-center space-y-4 py-4 w-full">
                  <div className="w-32 h-32 bg-gray-100 border border-gray-200 mx-auto rounded-2xl flex items-center justify-center text-4xl shadow-inner relative overflow-hidden">
                    QR
                    <div className="absolute inset-2 border-2 border-dashed border-xam-teal/30 rounded-xl" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-black uppercase tracking-tight text-xam-dark">Alias/CBU Xamwell</p>
                    <p className="text-[10px] font-bold text-xam-teal">xamwell.impresiones3d</p>
                  </div>
                  <button 
                    onClick={handlePay}
                    className="w-full py-4 bg-xam-teal hover:bg-xam-dark text-white rounded-full font-black text-xs uppercase tracking-widest transition-colors shadow-md"
                  >
                    Transferí y Confirmar Pago
                  </button>
                </div>
              ) : (
                <div className="text-center space-y-4 py-4 w-full">
                  <div className="p-4 bg-yellow-50 rounded-2xl border border-yellow-100 text-left text-xs font-bold text-yellow-800 space-y-1">
                    <p className="font-black uppercase text-[10px] tracking-wide">Pago Fácil / Rapipago</p>
                    <p className="opacity-80">Se generará una boleta de pago de prueba para abonar en efectivo.</p>
                  </div>
                  <button 
                    onClick={handlePay}
                    className="w-full py-4 bg-xam-teal hover:bg-xam-dark text-white rounded-full font-black text-xs uppercase tracking-widest transition-colors shadow-md"
                  >
                    Generar Boleta y Pagar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

      </motion.div>
    </div>
  );
}

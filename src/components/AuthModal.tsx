import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { dbService, UserProfile } from '../lib/dbService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (activeTab === 'register') {
        if (!name.trim()) throw new Error('Por favor, ingresa tu nombre.');
        const profile = await dbService.register(name, email, password);
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          onSuccess(profile);
          onClose();
        }, 1500);
      } else {
        const profile = await dbService.login(email, password);
        onSuccess(profile);
        onClose();
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message || 'Ocurrió un error inesperado.';
      
      // User friendly translation of typical Firebase auth codes
      if (errMsg.includes('auth/invalid-credential') || errMsg.includes('auth/wrong-password') || errMsg.includes('auth/user-not-found')) {
        errMsg = 'Las credenciales ingresadas son incorrectas.';
      } else if (errMsg.includes('auth/email-already-in-use')) {
        errMsg = 'El correo electrónico ya está registrado en otra cuenta.';
      } else if (errMsg.includes('auth/weak-password')) {
        errMsg = 'La contraseña debe tener al menos 6 caracteres.';
      } else if (errMsg.includes('auth/invalid-email')) {
        errMsg = 'El correo electrónico ingresado no es válido.';
      }
      
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Blur Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-xam-dark/40 backdrop-blur-md"
          />

          {/* Modal Box */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative w-full max-w-md bg-xam-cream rounded-[3rem] shadow-2xl overflow-hidden border border-white/20 grain"
          >
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 bg-white rounded-full text-xam-teal/60 hover:text-xam-teal transition-colors shadow-sm"
            >
              <X size={16} />
            </button>

            {/* Header Tabs */}
            <div className="grid grid-cols-2 border-b grid-line">
              <button 
                onClick={() => { setActiveTab('login'); setError(null); }}
                className={`py-6 text-[10px] font-black uppercase tracking-widest transition-colors ${
                  activeTab === 'login' ? 'text-xam-teal bg-white/50 font-black' : 'text-xam-teal/40 hover:text-xam-teal'
                }`}
              >
                Ingresar
              </button>
              <button 
                onClick={() => { setActiveTab('register'); setError(null); }}
                className={`py-6 text-[10px] font-black uppercase tracking-widest transition-colors ${
                  activeTab === 'register' ? 'text-xam-teal bg-white/50 font-black' : 'text-xam-teal/40 hover:text-xam-teal'
                }`}
              >
                Registrarse
              </button>
            </div>

            <div className="p-8 space-y-6">
              {/* Message Banner */}
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-black uppercase tracking-tight text-xam-teal">
                  {activeTab === 'login' ? '¡Hola de nuevo!' : 'Crea tu cuenta'}
                </h3>
                <p className="text-[10px] font-black uppercase tracking-wider opacity-40">
                  {activeTab === 'login' ? 'Accede a tu historial de pedidos y opiniones' : 'Forma parte de la comunidad del laboratorio xamwell'}
                </p>
              </div>

              {/* Alert Message */}
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-red-50 text-red-700 text-xs font-bold rounded-2xl flex items-start gap-3 border border-red-100"
                >
                  <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </motion.div>
              )}

              {success && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-green-50 text-green-700 text-xs font-bold rounded-2xl flex items-center gap-3 border border-green-100"
                >
                  <CheckCircle2 size={16} className="shrink-0 text-green-600" />
                  <span>¡Cuenta creada con éxito! Iniciando sesión...</span>
                </motion.div>
              )}

              {/* Auth Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {activeTab === 'register' && (
                  <div className="relative">
                    <User className="absolute left-5 top-1/2 -translate-y-1/2 text-xam-teal/30" size={16} />
                    <input 
                      required
                      type="text" 
                      placeholder="Tu nombre completo..."
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-12 pr-6 py-4 bg-white border border-xam-teal/10 focus:border-xam-teal rounded-full text-xs font-bold outline-none transition-colors"
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-xam-teal/30" size={16} />
                  <input 
                    required
                    type="email" 
                    placeholder="Tu correo electrónico..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-6 py-4 bg-white border border-xam-teal/10 focus:border-xam-teal rounded-full text-xs font-bold outline-none transition-colors"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-xam-teal/30" size={16} />
                  <input 
                    required
                    type="password" 
                    placeholder="Contraseña (mín. 6 caracteres)..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-6 py-4 bg-white border border-xam-teal/10 focus:border-xam-teal rounded-full text-xs font-bold outline-none transition-colors"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={loading || success}
                  className="w-full py-4.5 bg-xam-teal hover:bg-xam-dark text-white rounded-full font-black text-xs uppercase tracking-widest transition-[background-color,opacity,transform,translate,scale,rotate] ease-out active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none shadow-lg mt-6"
                >
                  {loading ? 'Procesando...' : activeTab === 'login' ? 'Entrar' : 'Registrarse'}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, User, ShieldCheck, AlertCircle, ArrowLeft } from 'lucide-react';
import { dbService, UserProfile } from '../lib/dbService';
import { EASE_OUT } from '../lib/motion';

interface LoginViewProps {
  onSuccess: (user: UserProfile) => void;
  onBack: () => void;
}

export function LoginView({ onSuccess, onBack }: LoginViewProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    if (!isLogin) {
      if (!name) {
        setError('Por favor, ingresa tu nombre.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Las contraseñas no coinciden.');
        return;
      }
      if (password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
    }

    setLoading(true);

    try {
      if (isLogin) {
        const profile = await dbService.login(email, password);
        onSuccess(profile);
      } else {
        const profile = await dbService.register(name, email, password);
        onSuccess(profile);
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('auth/invalid-credential') || err.message?.includes('auth/user-not-found') || err.message?.includes('auth/wrong-password')) {
        setError('El correo o la contraseña son incorrectos.');
      } else if (err.message?.includes('auth/email-already-in-use')) {
        setError('Este correo electrónico ya está registrado.');
      } else if (err.message?.includes('auth/invalid-email')) {
        setError('El formato del correo electrónico no es válido.');
      } else {
        setError(err.message || 'Ocurrió un error al procesar la solicitud.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6 bg-xam-cream">
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
        className="w-full max-w-md bg-white rounded-[2.5rem] border border-xam-teal/5 shadow-xl p-8 md:p-12 relative overflow-hidden grain"
      >
        <button 
          onClick={onBack}
          className="absolute top-8 left-8 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-xam-teal/60 hover:text-xam-teal transition-colors"
        >
          <ArrowLeft size={14} /> Volver
        </button>

        <div className="text-center mt-6 mb-8 space-y-2">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-xam-teal/60">Cuenta Xamwell</span>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-xam-dark">
            {isLogin ? 'Ingresar' : 'Registrarse'}
          </h2>
          <p className="text-xs text-xam-teal/60 font-medium">
            {isLogin ? 'Accede a tu historial de compras y comentarios' : 'Crea una cuenta en segundos para comprar'}
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.06 }}
            className="mb-6 p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 text-xs font-bold flex items-center gap-2"
          >
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-widest opacity-40 flex items-center gap-1.5">
                <User size={12} /> Nombre Completo
              </label>
              <input 
                type="text" 
                placeholder="Juan Pérez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-2xl text-xs font-bold outline-none shadow-inner transition-colors"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-widest opacity-40 flex items-center gap-1.5">
              <Mail size={12} /> Correo Electrónico
            </label>
            <input 
              type="email" 
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-2xl text-xs font-bold outline-none shadow-inner transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[9px] font-black uppercase tracking-widest opacity-40 flex items-center gap-1.5">
              <Lock size={12} /> Contraseña
            </label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-2xl text-xs font-bold outline-none shadow-inner transition-colors"
            />
          </div>

          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-widest opacity-40 flex items-center gap-1.5">
                <Lock size={12} /> Confirmar Contraseña
              </label>
              <input 
                type="password" 
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-2xl text-xs font-bold outline-none shadow-inner transition-colors"
              />
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4.5 bg-xam-teal hover:bg-xam-dark text-white rounded-full font-black text-xs uppercase tracking-widest transition-colors shadow-md mt-6 flex items-center justify-center gap-2"
          >
            {loading ? 'Procesando...' : isLogin ? 'Ingresar' : 'Registrarse'}
          </button>
        </form>

        <div className="text-center mt-6 pt-6 border-t border-xam-teal/5 space-y-3">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="text-[10px] font-black uppercase tracking-widest text-xam-teal hover:underline"
          >
            {isLogin ? '¿No tienes cuenta? Registrate' : '¿Ya tienes cuenta? Ingresa'}
          </button>
          
          <div className="flex items-center justify-center gap-1.5 text-[8px] font-bold uppercase tracking-wider text-xam-teal/40">
            <ShieldCheck size={12} /> Tus datos están 100% protegidos
          </div>
        </div>
      </motion.div>
    </div>
  );
}

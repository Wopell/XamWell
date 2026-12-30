import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, User, ShieldCheck, AlertCircle, ArrowLeft, MailCheck } from 'lucide-react';
import { authErrorMessage } from '../lib/authErrors';
import { dbService, UserProfile } from '../lib/dbService';
import { EASE_OUT } from '../lib/motion';

interface LoginViewProps {
  onSuccess: (user: UserProfile) => void;
  onBack: () => void;
}

type Mode = 'login' | 'register' | 'reset';

const COPY: Record<Mode, { title: string; text: string; submit: string }> = {
  login: { title: 'Ingresar', text: 'Entrá para ver tus pedidos y opiniones', submit: 'Ingresar' },
  register: { title: 'Registrarse', text: 'Creá una cuenta para comprar y seguir tus pedidos', submit: 'Registrarse' },
  reset: { title: 'Recuperar contraseña', text: 'Te mandamos un enlace a tu correo para elegir una nueva', submit: 'Mandarme el enlace' },
};

export function LoginView({ onSuccess, onBack }: LoginViewProps) {
  const [mode, setMode] = useState<Mode>('login');
  const isLogin = mode === 'login';
  /** Correo al que se mandó el enlace para cambiar la contraseña. */
  const [resetSentTo, setResetSentTo] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError('');
    setResetSentTo('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'reset') {
      const address = email.trim();
      if (!address) {
        setError('Escribí tu correo.');
        return;
      }
      setLoading(true);
      try {
        await dbService.resetPassword(address);
        setResetSentTo(address);
      } catch (err) {
        console.error(err);
        setError(authErrorMessage(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email || !password) {
      setError('Completá todos los campos.');
      return;
    }

    if (mode === 'register') {
      if (!name) {
        setError('Ingresá tu nombre.');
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
    } catch (err) {
      console.error(err);
      setError(authErrorMessage(err));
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
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-xam-teal/60">Cuenta XamWell</span>
          <h2 className="text-3xl font-black uppercase tracking-tighter text-xam-dark">
            {COPY[mode].title}
          </h2>
          <p className="text-xs text-xam-teal/60 font-medium">
            {COPY[mode].text}
          </p>
        </div>

        {error && (
          <motion.div 
            role="alert"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="mb-6 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100 text-sm font-bold flex items-center gap-2"
          >
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {resetSentTo ? (
          <div role="status" className="space-y-3 text-center">
            <MailCheck size={36} aria-hidden="true" className="mx-auto text-xam-teal" />
            <p className="font-bold text-xam-dark break-words">Si hay una cuenta con {resetSentTo}, te llega un correo en unos minutos.</p>
            <p className="text-sm font-medium text-xam-muted">Si no aparece, fijate en spam.</p>
          </div>
        ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="text-xs font-bold text-xam-dark flex items-center gap-1.5">
                <User size={12} aria-hidden="true" /> Nombre completo
              </label>
              <input 
                id="auth-name"
                type="text" 
                autoComplete="name"
                placeholder="Juan Pérez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-2xl text-base font-medium outline-none shadow-inner transition-colors"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="text-xs font-bold text-xam-dark flex items-center gap-1.5">
              <Mail size={12} aria-hidden="true" /> Correo electrónico
            </label>
            <input 
              id="auth-email"
              type="email" 
              autoComplete="email"
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-2xl text-base font-medium outline-none shadow-inner transition-colors"
            />
          </div>

          {mode !== 'reset' && (
          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="text-xs font-bold text-xam-dark flex items-center gap-1.5">
              <Lock size={12} aria-hidden="true" /> Contraseña
            </label>
            <input 
              id="auth-password"
              type="password" 
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-2xl text-base font-medium outline-none shadow-inner transition-colors"
            />
            {isLogin && (
              <button type="button" onClick={() => switchMode('reset')} className="min-h-11 text-sm font-bold text-xam-teal underline underline-offset-4 hover:text-xam-dark">
                ¿Te olvidaste la contraseña?
              </button>
            )}
          </div>
          )}

          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-confirm" className="text-xs font-bold text-xam-dark flex items-center gap-1.5">
                <Lock size={12} aria-hidden="true" /> Repetí la contraseña
              </label>
              <input 
                id="auth-confirm"
                type="password" 
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:border-xam-teal rounded-2xl text-base font-medium outline-none shadow-inner transition-colors"
              />
            </div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4.5 bg-xam-teal hover:bg-xam-dark text-white rounded-full font-black text-xs uppercase tracking-widest transition-colors shadow-md mt-6 flex items-center justify-center gap-2"
          >
            {loading ? 'Un segundo…' : COPY[mode].submit}
          </button>
        </form>
        )}

        <div className="text-center mt-6 pt-6 border-t border-xam-teal/5 space-y-3">
          <button 
            type="button"
            onClick={() => switchMode(isLogin ? 'register' : 'login')}
            className="min-h-11 text-sm font-bold text-xam-teal hover:underline"
          >
            {isLogin ? '¿No tenés cuenta? Registrate' : mode === 'register' ? '¿Ya tenés cuenta? Ingresá' : 'Volver a ingresar'}
          </button>
          
          <div className="flex items-center justify-center gap-1.5 text-[8px] font-bold uppercase tracking-wider text-xam-teal/40">
            <ShieldCheck size={12} /> Usamos tus datos solo para tu cuenta y tus pedidos
          </div>
        </div>
      </motion.div>
    </div>
  );
}

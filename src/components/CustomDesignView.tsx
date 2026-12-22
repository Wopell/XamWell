import React, { useState, FormEvent, DragEvent, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Instagram, MessageCircle, Send, Link as LinkIcon, FileText, User, Mail, MessageSquare, Upload, X, CheckCircle2 } from 'lucide-react';
import { useForm, ValidationError } from '@formspree/react';
import { EASE_OUT } from '../lib/motion';
import { whatsappUrl } from '../data/contact';

export function CustomDesignView() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    modelLink: '',
    file: null as File | null
  });
  
  const [state, handleSubmit] = useForm('mbdqvdko');
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    const MAX_SIZE = 50 * 1024 * 1024; // 50MB
    if (file.size > MAX_SIZE) {
      setLocalError('El archivo supera los 50MB permitidos.');
      return;
    }
    setFormData(prev => ({ ...prev, file, modelLink: file.name }));
    setLocalError(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    } else {
      const text = e.dataTransfer.getData('text');
      if (text.startsWith('http')) {
        setFormData(prev => ({ ...prev, modelLink: text, file: null }));
      }
    }
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFormData(prev => ({ ...prev, file: null, modelLink: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Reset form after success
  useEffect(() => {
    if (state.succeeded) {
      setFormData({ name: '', email: '', message: '', modelLink: '', file: null });
    }
  }, [state.succeeded]);

  return (
    <div className="min-h-screen bg-xam-cream selection:bg-xam-lime selection:text-xam-dark font-sans overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-24 md:py-40 border-b grid-line overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'linear-gradient(#005b59 1px, transparent 1px), linear-gradient(90deg, #005b59 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="max-w-4xl space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="inline-block px-4 py-1.5 bg-xam-teal text-xam-cream text-[10px] md:text-xs font-black uppercase tracking-[0.2em] rounded-full"
            >
              Servicio de Impresión 3D
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.06 }}
              className="text-6xl md:text-9xl font-black tracking-tighter leading-none text-xam-teal"
            >
              DISEÑO <br />
              <span className="text-xam-dark">A MEDIDA</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.12 }}
              className="text-lg md:text-2xl font-bold opacity-70 max-w-2xl leading-relaxed"
            >
              ¿Tienes un archivo STL o un proyecto en mente? Lo hacemos realidad con tecnología FDM de última generación y acabados profesionales.
            </motion.p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
          
          {/* Left Side: Info & Socials */}
          <div className="space-y-16">
            <div className="space-y-8">
              <h2 className="text-4xl font-black tracking-tighter uppercase text-xam-teal">Conectemos</h2>
              <p className="font-bold opacity-60 leading-relaxed">
                Estamos en Buenos Aires, Argentina, pero enviamos nuestras creaciones a todo el país. Elige tu canal preferido para consultarnos sobre tu próximo proyecto.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <a 
                href="https://instagram.com/xamwell.official" 
                target="_blank" 
                rel="noopener noreferrer"
                className="group p-8 bg-white border-2 border-transparent hover:border-xam-yellow/20 rounded-[3rem] shadow-sm hover:shadow-2xl transition-[border-color,box-shadow] duration-200 ease-[ease] space-y-6"
              >
                <div className="w-16 h-16 bg-pink-50 text-pink-600 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-inner">
                  <Instagram size={32} />
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">Instagram</h3>
                  <p className="text-xs font-bold opacity-40 uppercase tracking-widest mt-1">@xamwell.official</p>
                </div>
                <div className="pt-4 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-xam-teal opacity-0 group-hover:opacity-100 transition-opacity">
                  Seguir <ArrowRight size={14} />
                </div>
              </a>

              <a 
                href={whatsappUrl()}
                target="_blank" 
                rel="noopener noreferrer"
                className="group p-8 bg-white border-2 border-transparent hover:border-xam-teal/10 rounded-[3rem] shadow-sm hover:shadow-2xl transition-[border-color,box-shadow] duration-200 ease-[ease] space-y-6"
              >
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-3 shadow-inner">
                  <MessageCircle size={32} />
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">WhatsApp</h3>
                  <p className="text-xs font-bold opacity-40 uppercase tracking-widest mt-1">Chat Directo</p>
                </div>
                <div className="pt-4 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-xam-teal opacity-0 group-hover:opacity-100 transition-opacity">
                  Escribir <ArrowRight size={14} />
                </div>
              </a>
            </div>

            <div className="p-10 bg-xam-dark text-xam-cream rounded-[4rem] relative overflow-hidden group border border-white/5">
              <div className="absolute top-0 right-0 w-40 h-40 bg-xam-lime/20 rounded-full blur-[60px] -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-1000" />
              <div className="relative z-10 space-y-4">
                <FileText className="text-xam-lime" size={32} />
                <h3 className="text-2xl font-black tracking-tighter uppercase leading-tight">Presupuestos Rápidos</h3>
                <p className="text-sm font-medium opacity-60 leading-relaxed">
                  Para una cotización precisa, envíanos el archivo <b>.STL</b> o <b>.OBJ</b> junto con las medidas deseadas y el tipo de material (PLA, PETG, TPU). Respondemos en menos de 24hs.
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Form & Dropzone */}
          <div className="bg-white p-8 md:p-12 rounded-[4rem] shadow-2xl relative overflow-hidden border border-xam-teal/5">
            <h3 className="text-3xl font-black tracking-tighter uppercase text-xam-teal mb-10">Cuéntanos tu idea</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              <input type="hidden" name="_subject" value={`Nuevo pedido de Diseño a Medida - ${formData.name}`} />
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-4">Nombre Completo</label>
                <div className="relative group">
                  <User className="absolute left-6 top-1/2 -translate-y-1/2 text-xam-teal/20 group-focus-within:text-xam-teal transition-colors" size={18} />
                  <input 
                    required
                    type="text" 
                    name="name"
                    placeholder="Tu nombre..."
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full pl-14 pr-8 py-5 bg-xam-cream/50 border-2 border-transparent focus:border-xam-teal focus:bg-white rounded-full text-sm font-bold transition-colors outline-none placeholder:opacity-20"
                  />
                  <ValidationError prefix="Nombre" field="name" errors={state.errors} className="text-[10px] text-red-500 ml-6 mt-1 font-bold italic" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-4">Email de Contacto</label>
                <div className="relative group">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-xam-teal/20 group-focus-within:text-xam-teal transition-colors" size={18} />
                  <input 
                    required
                    type="email" 
                    name="email"
                    placeholder="hola@ejemplo.com..."
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full pl-14 pr-8 py-5 bg-xam-cream/50 border-2 border-transparent focus:border-xam-teal focus:bg-white rounded-full text-sm font-bold transition-colors outline-none placeholder:opacity-20"
                  />
                  <ValidationError prefix="Email" field="email" errors={state.errors} className="text-[10px] text-red-500 ml-6 mt-1 font-bold italic" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-4">Tu Mensaje</label>
                <div className="relative group">
                  <MessageSquare className="absolute left-6 top-6 text-xam-teal/20 group-focus-within:text-xam-teal transition-colors" size={18} />
                  <textarea 
                    required
                    rows={4}
                    name="message"
                    placeholder="Cuéntanos los detalles de tu proyecto..."
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    className="w-full pl-14 pr-8 py-6 bg-xam-cream/50 border-2 border-transparent focus:border-xam-teal focus:bg-white rounded-[2.5rem] text-sm font-bold transition-colors outline-none resize-none placeholder:opacity-20"
                  />
                  <ValidationError prefix="Mensaje" field="message" errors={state.errors} className="text-[10px] text-red-500 ml-6 mt-1 font-bold italic" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 ml-4">Archivo (STL, OBJ) o Link del Proyecto (Máx 50MB)</label>
                <div 
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative group mt-2 cursor-pointer transition-[background-color,border-color,box-shadow] ${
                    formData.file ? 'bg-xam-teal/10 border-xam-teal border-solid' : 'bg-xam-teal/5 border-xam-teal/20 border-dashed'
                  } border-2 rounded-[2rem] p-6 text-center hover:bg-white hover:border-xam-teal hover:shadow-lg`}
                >
                  <input 
                    type="file"
                    name="attachment"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                    accept=".stl,.obj,.zip,.7z,.rar"
                  />
                  
                  {formData.file ? (
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-xam-teal text-white rounded-xl flex items-center justify-center">
                          <CheckCircle2 size={20} />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-black text-xam-teal line-clamp-1">{formData.file.name}</p>
                          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">
                            {(formData.file.size / (1024 * 1024)).toFixed(2)} MB • Listo para enviar
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={removeFile}
                        className="p-2 hover:bg-red-50 text-red-500 rounded-full transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 py-2">
                      <div className="w-12 h-12 bg-xam-teal/10 text-xam-teal rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Upload size={24} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-black text-xam-teal uppercase tracking-tight">
                          {formData.modelLink ? 'Link Cargado' : 'Subir Archivo'}
                        </p>
                        <p className="text-[10px] font-bold opacity-30 uppercase tracking-widest">
                          {formData.modelLink || 'Arrastra el archivo o pega el link aquí'}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {!formData.file && !formData.modelLink && (
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none hidden md:block opacity-20">
                      <LinkIcon size={16} />
                    </div>
                  )}
                </div>
                <input type="hidden" name="modelLink" value={formData.modelLink} />
                {formData.modelLink && !formData.file && (
                  <div className="bg-xam-teal/5 rounded-2xl p-4 mt-2 border border-xam-teal/10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <LinkIcon className="text-xam-teal" size={16} />
                        <p className="text-xs font-bold text-xam-teal truncate max-w-[200px]">{formData.modelLink}</p>
                      </div>
                      <button onClick={removeFile} className="text-red-500 hover:scale-110 transition-transform">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button 
                type="submit"
                disabled={state.submitting || state.succeeded}
                className={`w-full py-6 rounded-full font-black text-xs uppercase tracking-widest transition-[color,background-color,transform,translate,scale,rotate] ease-out flex items-center justify-center gap-3 shadow-xl ${
                  state.succeeded 
                    ? 'bg-xam-lime text-xam-dark scale-95' 
                    : state.submitting
                    ? 'bg-xam-dark/50 text-white animate-pulse'
                    : 'bg-xam-teal text-white hover:bg-xam-dark hover:-translate-y-1'
                }`}
              >
                {state.submitting ? (
                  <>Enviando... <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /></>
                ) : state.succeeded ? (
                  <>Mensaje Enviado <FileText size={18} /></>
                ) : (
                  <>Enviar Pedido <Send size={18} /></>
                )}
              </button>

              {(localError || state.errors) && (
                <motion.p 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[10px] font-bold text-red-500 text-center uppercase tracking-widest bg-red-50 py-3 px-6 rounded-2xl"
                >
                  {localError || "Hubo un error al enviar el mensaje. Por favor intenta de nuevo."}
                </motion.p>
              )}
            </form>

            <p className="mt-8 text-[10px] font-bold opacity-30 text-center uppercase tracking-widest">
              Xamwell Lab • Buenos Aires, ARG
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ArrowRight({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

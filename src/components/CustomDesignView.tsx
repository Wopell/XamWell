import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, FileText, Instagram, Loader2, MessageCircle, Send } from 'lucide-react';
import { useForm, ValidationError } from '@formspree/react';
import { EASE_OUT } from '../lib/motion';
import { whatsappUrl } from '../data/contact';
import { SELLER } from '../data/policies';

const EMPTY_FORM = { name: '', email: '', message: '', link: '' };

const INPUT_CLASS =
  'w-full min-h-12 px-4 py-3 rounded-2xl border border-xam-muted/70 bg-white text-base font-medium text-xam-dark placeholder:text-xam-muted transition-colors focus:border-xam-teal';

export function CustomDesignView() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [state, handleSubmit, reset] = useForm('mbdqvdko');
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!state.succeeded) return;
    setForm(EMPTY_FORM);
    // El aviso es más bajo que el formulario: sin el foco podía quedar fuera de la pantalla.
    successRef.current?.focus({ preventScroll: true });
    successRef.current?.scrollIntoView({ block: 'center' });
  }, [state.succeeded]);

  const field = (name: keyof typeof EMPTY_FORM, label: string, render: (props: Record<string, unknown>) => ReactNode, optional = false) => (
    <div className="space-y-1.5">
      <label htmlFor={`custom-${name}`} className="block text-sm font-bold text-xam-dark">
        {label}
        {optional && <span className="font-medium text-xam-muted"> (opcional)</span>}
      </label>
      {render({
        id: `custom-${name}`,
        name,
        required: !optional,
        value: form[name],
        onChange: (e: { target: { value: string } }) => setForm((prev) => ({ ...prev, [name]: e.target.value })),
        className: INPUT_CLASS,
      })}
      <ValidationError field={name} errors={state.errors} className="text-sm font-medium text-red-700" />
    </div>
  );

  // Si el envío falla, lo que escribió no se pierde: va en el mensaje de WhatsApp.
  const fallbackMessage = ['Hola! Quiero un diseño a medida.', form.message, form.link].filter(Boolean).join('\n');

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
              Pedidos personalizados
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
              ¿Tenés un archivo STL o una idea que nadie pidió? La imprimimos igual.
            </motion.p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
          
          {/* Left Side: Info & Socials */}
          <div className="space-y-16">
            <div className="space-y-8">
              <h2 className="text-4xl font-black tracking-tighter uppercase text-xam-teal">Hablemos</h2>
              <p className="font-bold opacity-60 leading-relaxed">
                Estamos en Argentina y mandamos a todo el país. Escribinos por donde te quede más cómodo.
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
                <div className="pt-4 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-xam-teal can-hover:opacity-0 can-hover:group-hover:opacity-100 transition-opacity">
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
                <div className="pt-4 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-xam-teal can-hover:opacity-0 can-hover:group-hover:opacity-100 transition-opacity">
                  Escribir <ArrowRight size={14} />
                </div>
              </a>
            </div>

            <div className="p-10 bg-xam-dark text-xam-cream rounded-[4rem] relative overflow-hidden group border border-white/5">
              <div className="absolute top-0 right-0 w-40 h-40 bg-xam-lime/20 rounded-full blur-[60px] -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-1000" />
              <div className="relative z-10 space-y-4">
                <FileText className="text-xam-lime" size={32} />
                <h3 className="text-2xl font-black tracking-tighter uppercase leading-tight">¿Cuánto sale?</h3>
                <p className="text-sm font-medium opacity-60 leading-relaxed">
                  Mandanos el link o el archivo <b>.STL</b> u <b>.OBJ</b>, la medida que querés y el material (PLA, PETG o TPU). Si no sabés cuál, lo elegimos juntos. Respondemos {SELLER.supportHours}.
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Form */}
          <div className="bg-white p-6 sm:p-8 md:p-12 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl border border-xam-teal/5 lg:self-start">
            {state.succeeded ? (
              <div ref={successRef} tabIndex={-1} role="status" className="py-12 text-center space-y-4 outline-none">
                <CheckCircle2 size={40} aria-hidden="true" className="mx-auto text-xam-teal" />
                <h3 className="text-2xl md:text-3xl font-black tracking-[-0.02em] text-xam-teal">Nos llegó tu idea</h3>
                <p className="text-base font-medium text-xam-dark">Te respondemos por correo con el precio y el plazo.</p>
                <button type="button" onClick={reset} className="min-h-11 text-sm font-bold text-xam-teal hover:underline">
                  Mandar otra
                </button>
              </div>
            ) : (
              <>
                <h3 className="text-2xl md:text-3xl font-black tracking-[-0.02em] uppercase text-xam-teal mb-8">Contanos tu idea</h3>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <input type="hidden" name="_subject" value={`Nuevo pedido de Diseño a Medida - ${form.name}`} />

                  {field('name', 'Nombre', (props) => <input type="text" autoComplete="name" maxLength={100} {...props} />)}
                  {field('email', 'Correo electrónico', (props) => <input type="email" autoComplete="email" maxLength={200} {...props} />)}
                  {field('message', 'Tu idea', (props) => (
                    <textarea rows={4} maxLength={2000} placeholder="Qué es, de qué tamaño y para cuándo. Cuanto más raro, mejor." {...props} />
                  ))}
                  {field('link', 'Link del modelo', (props) => (
                    <input type="text" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={500} placeholder="MakerWorld, Drive…" {...props} />
                  ), true)}

                  <p className="text-sm font-medium leading-relaxed text-xam-dark">
                    ¿Tenés una foto o el archivo?{' '}
                    <a
                      href={whatsappUrl('Hola! Quiero un diseño a medida. Te mando la foto o el archivo:')}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-xam-teal underline underline-offset-4 py-2"
                    >
                      Mandalo por WhatsApp
                    </a>
                    .
                  </p>

                  {state.errors && (
                    <div role="alert" className="p-4 rounded-2xl border border-red-100 bg-red-50 text-sm font-medium text-red-700">
                      No pudimos enviar el mensaje. Probá de nuevo o{' '}
                      <a href={whatsappUrl(fallbackMessage)} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4 py-2">
                        mandalo por WhatsApp
                      </a>
                      .
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={state.submitting}
                    className="w-full min-h-16 rounded-full bg-xam-teal text-white font-black text-base uppercase tracking-[0.12em] hover:bg-xam-dark disabled:opacity-60 transition-[background-color,transform,translate,scale,rotate] ease-out active:scale-[0.97] shadow-lg shadow-xam-teal/20 flex items-center justify-center gap-3"
                  >
                    {state.submitting ? (
                      <>Enviando… <Loader2 size={18} aria-hidden="true" className="animate-spin" /></>
                    ) : (
                      <>Enviar <Send size={18} aria-hidden="true" /></>
                    )}
                  </button>
                </form>
              </>
            )}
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

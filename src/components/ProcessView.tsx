import { motion } from 'motion/react';
import { Settings, Cpu, Layers, Zap, CheckCircle2, Box, Wind, Gauge } from 'lucide-react';
import { EASE_OUT } from '../lib/motion';
import { whatsappUrl } from '../data/contact';

export function ProcessView() {
  const steps = [
    {
      title: "01. Cortamos el modelo",
      description: "Abrimos el archivo 3D y lo cortamos en capas finitas. Acá decidimos qué va relleno, qué va hueco y dónde va a necesitar ayuda para no caerse.",
      icon: <Settings size={32} />,
      tech: "Laminado"
    },
    {
      title: "02. Elegimos el plástico",
      description: "Cargamos los rollos y los colores. Es como elegir gustos de helado, pero este no se derrite. Bueno, sí, pero más adelante.",
      icon: <Layers size={32} />,
      tech: "Multimaterial"
    },
    {
      title: "03. Nivelamos la cama",
      description: "La máquina mide la base antes de empezar. Si le erra por un milímetro, sale espagueti de plástico. No somos fanáticos del espagueti.",
      icon: <Gauge size={32} />,
      tech: "Autonivelado"
    },
    {
      title: "04. Brrrrrr",
      description: "Derretimos el plástico a más de 200 °C y lo apoyamos capa por capa. Es hipnótico. Perdimos tardes enteras mirando.",
      icon: <Zap size={32} />,
      tech: "Extrusión"
    },
    {
      title: "05. Lo enfriamos",
      description: "Unos ventiladores endurecen el plástico al instante, antes de que la gravedad se dé cuenta.",
      icon: <Wind size={32} />,
      tech: "Ventilación"
    },
    {
      title: "06. Clac clac",
      description: "Despegamos la pieza, le sacamos los soportes, la armamos y la miramos de todos lados. Si nos dan ganas de quedárnosla, está lista.",
      icon: <CheckCircle2 size={32} />,
      tech: "A mano"
    }
  ];

  return (
    <div className="min-h-screen bg-xam-cream selection:bg-xam-lime selection:text-xam-dark font-sans overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-24 md:py-40 bg-xam-dark text-xam-cream overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#9CEE8C 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="inline-block px-4 py-1.5 bg-xam-lime text-xam-dark text-[10px] md:text-xs font-black uppercase tracking-[0.2em] rounded-full"
            >
              Cómo lo hacemos
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.06 }}
              className="text-6xl md:text-9xl font-black tracking-tighter leading-none"
            >
              NUESTRO <br />
              <span className="text-xam-lime">PROCESO</span>
            </motion.h1>
            <p className="text-lg md:text-2xl font-bold opacity-60 max-w-2xl leading-relaxed">
              La máquina hace brrrrr, nosotros hacemos clac clac y nace algo que podés tocar <span className="text-white">(y mostrar en la mesa)</span>.
            </p>
          </div>
        </div>

        {/* Decorative Printer Head Mockup */}
        <div className="absolute right-0 bottom-0 top-0 w-1/3 hidden lg:flex items-center justify-center opacity-20 pointer-events-none">
            <div className="relative">
                <div className="w-64 h-64 border-4 border-xam-lime rounded-full blur-3xl animate-pulse" />
                <Cpu size={300} className="absolute inset-0 text-xam-lime" />
            </div>
        </div>
      </section>

      {/* Steps Grid */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-24 md:py-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: idx * 0.06 }}
              className="group bg-white p-10 rounded-[3.5rem] border-2 border-transparent hover:border-xam-teal/10 transition-[border-color,box-shadow] duration-200 ease-[ease] hover:shadow-2xl flex flex-col justify-between min-h-[400px]"
            >
              <div className="space-y-8">
                <div className="flex justify-between items-start">
                    <div className="w-16 h-16 bg-xam-cream text-xam-teal rounded-2xl flex items-center justify-center shadow-inner group-hover:bg-xam-teal group-hover:text-white transition-colors duration-200 ease-[ease]">
                        {step.icon}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-xam-teal/20">Paso {idx + 1}</span>
                </div>
                
                <div className="space-y-4">
                    <h3 className="text-2xl font-black tracking-tighter uppercase leading-tight text-xam-teal group-hover:text-xam-dark transition-colors">
                        {step.title}
                    </h3>
                    <p className="text-sm font-bold opacity-60 leading-relaxed">
                        {step.description}
                    </p>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-xam-teal/5 flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-widest text-xam-teal/40">Se llama</span>
                <span className="px-3 py-1 bg-xam-cream text-xam-teal text-[8px] font-black uppercase tracking-widest rounded-full">{step.tech}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Technical Banner */}
      <section className="bg-xam-cream py-24 border-t border-b grid-line">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-around gap-12">
            <div className="text-center group">
                <div className="text-5xl font-black text-xam-teal mb-2 group-hover:scale-110 transition-transform">256mm</div>
                <div className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Tamaño máximo por pieza</div>
            </div>
            <div className="w-px h-12 bg-xam-teal/10 hidden md:block" />
            <div className="text-center group">
                <div className="text-5xl font-black text-xam-teal mb-2 group-hover:scale-110 transition-transform">500mm/s</div>
                <div className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Velocidad Máxima</div>
            </div>
            <div className="w-px h-12 bg-xam-teal/10 hidden md:block" />
            <div className="text-center group">
                <div className="text-5xl font-black text-xam-teal mb-2 group-hover:scale-110 transition-transform">Multicolor</div>
                <div className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Varios colores por pieza</div>
            </div>
        </div>
      </section>

      {/* Hardware Highlight */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-32">
        <div className="bg-white rounded-[4rem] p-12 md:p-20 shadow-2xl flex flex-col lg:flex-row items-center gap-16 overflow-hidden relative">
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
                 style={{ backgroundImage: 'linear-gradient(#005b59 1px, transparent 1px), linear-gradient(90deg, #005b59 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
            
            <div className="flex-1 space-y-8 z-10">
                <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-none text-xam-teal">
                    NADA ATADO <br />
                    CON ALAMBRE
                </h2>
                <p className="font-bold opacity-60 leading-relaxed text-lg">
                    Son impresoras rápidas, calibradas y con sensores que miran cada segundo de la impresión. Nosotros también miramos, pero porque nos gusta.
                </p>
                <div className="space-y-4">
                    {['Se nivelan solas', 'Compensan las vibraciones', 'Avisan si se traba el plástico', 'Siguen después de un corte de luz'].map((feat, i) => (
                        <div key={i} className="flex items-center gap-4">
                            <div className="w-6 h-6 bg-xam-lime text-xam-dark rounded-full flex items-center justify-center text-[10px] font-black">
                                <Box size={12} />
                            </div>
                            <span className="text-xs font-black uppercase tracking-widest">{feat}</span>
                        </div>
                    ))}
                </div>
            </div>
            
            <div className="flex-1 w-full flex items-center justify-center relative">
                <div className="w-64 h-64 md:w-96 md:h-96 bg-xam-teal rounded-[4rem] flex items-center justify-center shadow-2xl overflow-hidden relative group">
                    <img 
                        src="/images/3D Printing Detail.jpeg" 
                        alt="3D Printing Detail" 
                        className="absolute inset-0 w-full h-full object-cover motion-safe:group-hover:scale-105 transition-transform duration-300 ease-out" 
                    />
                    <div className="absolute inset-0 bg-xam-teal/10 mix-blend-overlay group-hover:opacity-0 transition-opacity" />
                    <div className="relative z-10 text-white font-black text-5xl md:text-6xl tracking-tighter opacity-20">XAMWELL</div>
                </div>
            </div>
        </div>
      </section>

      {/* Footer-ish Message */}
      <section className="py-24 text-center space-y-8">
        <h3 className="text-3xl font-black tracking-tighter uppercase text-xam-dark/20">¿Te quedó alguna duda?</h3>
        <a 
          href={whatsappUrl('Hola! Vengo desde la web de XamWell. Quería saber más sobre cómo imprimen.')}
          target="_blank"
          rel="noreferrer"
          className="inline-block px-12 py-6 bg-xam-teal text-white rounded-full font-black text-xs uppercase tracking-widest hover:bg-xam-dark transition-[background-color,transform,translate,scale,rotate] duration-200 ease-out hover:scale-105 shadow-xl"
        >
            Preguntanos por WhatsApp
        </a>
      </section>
    </div>
  );
}


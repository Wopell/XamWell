import { motion } from 'motion/react';
import { ExternalLink, Layers, Globe, Zap, ArrowUpRight } from 'lucide-react';
import { EASE_OUT } from '../lib/motion';

export function ArchiveView() {
  const archives = [
    {
      id: 'cults3d',
      name: 'Cults 3D',
      description: 'Encontrá el diseño perfecto entre miles de modelos profesionales. Copiá el link y envianoslo para que nosotros lo imprimamos por vos.',
      url: 'https://cults3d.com/',
      color: 'bg-indigo-500',
      textColor: 'text-indigo-500',
      icon: <Layers size={40} />,
      stats: '120+ Modelos'
    },
    {
      id: 'makerworld',
      name: 'MakerWorld',
      description: 'Explorá una de las bibliotecas más grandes del mundo 3D. Elegí lo que quieras y nosotros nos encargamos de traerlo a la realidad.',
      url: 'https://makerworld.com/',
      color: 'bg-xam-yellow',
      textColor: 'text-xam-yellow',
      icon: <Globe size={40} />,
      stats: 'Portal Activo'
    }
  ];

  return (
    <div className="min-h-screen bg-bg selection:bg-xam-lime selection:text-xam-dark font-sans">
      {/* Hero */}
      <section className="relative py-32 md:py-48 border-b grid-line overflow-hidden bg-xam-cream">
         {/* Vertical Lines Overlay */}
        <div className="absolute inset-0 flex justify-between pointer-events-none opacity-[0.05]">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="w-px h-full bg-xam-teal" />
          ))}
        </div>
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="inline-block px-6 py-2 bg-xam-dark text-xam-cream text-[10px] md:text-xs font-black uppercase tracking-[0.4em] rounded-full"
            >
              Recursos Digitales
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.06 }}
              className="text-5xl sm:text-7xl md:text-[8rem] lg:text-[10rem] xl:text-[12rem] font-black tracking-tighter leading-none text-xam-teal px-4"
            >
              ARCHIVO
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.12 }}
              className="text-lg md:text-2xl font-bold opacity-60 uppercase tracking-widest max-w-2xl mx-auto"
            >
              Accede a nuestra biblioteca de diseños en las mejores plataformas del mundo 3D.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Archive Cards */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 -mt-20 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {archives.map((item, idx) => (
            <motion.a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.18 + idx * 0.06 }}
                className="group relative bg-white rounded-[3rem] sm:rounded-[4rem] p-8 sm:p-12 md:p-16 lg:p-20 shadow-2xl overflow-hidden border-2 border-transparent hover:border-xam-lime/20 transition-colors flex flex-col justify-between min-h-[450px] md:min-h-[500px]"
            >
                {/* Background Accent */}
                <div className={`absolute top-0 right-0 w-80 h-80 ${item.color} opacity-5 rounded-full -mr-32 -mt-32 transition-transform duration-1000 group-hover:scale-150`} />
                
                <div className="relative z-10 space-y-12">
                    <div className="flex justify-between items-start">
                        <div className={`p-6 rounded-3xl ${item.color} text-white shadow-xl transition-transform duration-300 ease-out group-hover:scale-110 group-hover:rotate-6`}>
                            {item.icon}
                        </div>
                        <div className="flex flex-col items-end">
                            <ArrowUpRight size={32} className="text-xam-teal/20 group-hover:text-xam-teal group-hover:translate-x-2 group-hover:-translate-y-2 transition-[color,transform,translate,scale,rotate] duration-200 ease-out" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30 mt-4">{item.stats}</span>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-sans font-black tracking-tighter uppercase text-xam-teal group-hover:text-xam-dark transition-colors break-words break-all leading-tight">
                            {item.name}
                        </h2>
                        <p className="text-xs sm:text-sm md:text-base font-bold opacity-60 leading-relaxed max-w-sm">
                            {item.description}
                        </p>
                    </div>
                </div>

                <div className="relative z-10 mt-12 flex items-center gap-4">
                    <div className="px-8 py-4 bg-xam-teal text-white rounded-full font-black text-xs uppercase tracking-widest group-hover:bg-xam-dark transition-colors shadow-lg">
                        Visitar Repositorio
                    </div>
                    <div className="w-12 h-12 rounded-full border-2 border-xam-teal/10 flex items-center justify-center text-xam-teal group-hover:bg-xam-lime group-hover:border-xam-lime group-hover:text-xam-dark transition-colors">
                        <ExternalLink size={18} />
                    </div>
                </div>

                {/* Decorative Elements */}
                <div className="absolute bottom-12 right-12 opacity-[0.03] select-none pointer-events-none text-6xl sm:text-8xl md:text-9xl font-black font-sans tracking-tighter uppercase">
                    Archive
                </div>
            </motion.a>
          ))}
        </div>
      </section>

      {/* Call to Action Sidebar-ish */}
      <section className="bg-xam-dark py-32 mt-12 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-px bg-white/10" />
        <div className="absolute bottom-0 left-0 w-full h-px bg-white/10" />
        
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="space-y-4 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 text-xam-lime">
                    <Zap size={20} fill="currentColor" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em]">Actualización 2026</span>
                </div>
                <h3 className="text-4xl md:text-6xl font-black font-sans tracking-tighter text-xam-cream">COLABORACIÓN SIN LÍMITES</h3>
                <p className="text-white/40 font-bold uppercase tracking-widest text-xs">Descarga, Mejora y Comparte tus impresiones con el Lab.</p>
            </div>
            <div className="flex gap-4">
                <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center text-white/20 hover:text-xam-lime transition-colors animate-pulse">
                    <Globe size={24} />
                </div>
                <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center text-white/20 hover:text-xam-lime transition-colors">
                    <Layers size={24} />
                </div>
            </div>
        </div>
      </section>
    </div>
  );
}

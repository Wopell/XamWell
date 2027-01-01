import type { ReactNode } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { SUPPORT_EMAIL, whatsappUrl } from '../data/contact';
import { POLICIES, SELLER } from '../data/policies';

interface HelpViewProps {
  onWithdraw: () => void;
  onCustom: () => void;
}

const LINK = 'font-bold text-xam-teal underline underline-offset-4 hover:text-xam-dark';

export function HelpView({ onWithdraw, onCustom }: HelpViewProps) {
  const sections: { id: string; title: string; body: ReactNode }[] = [
    {
      id: 'comprar',
      title: 'Cómo comprar',
      body: (
        <>
          <p>Agregás lo que quieras al carrito, ingresás a tu cuenta, cargás los datos de entrega y pagás.</p>
          <p>Los precios se cobran en pesos argentinos y se actualizan con la cotización del dólar. El valor en dólares es solo de referencia.</p>
        </>
      ),
    },
    {
      id: 'pago',
      title: 'Pago',
      body: (
        <>
          <p>Por la web pagás el total con Mercado Pago. Nosotros nunca vemos los datos de tu tarjeta.</p>
          <p>Si comprás por mensaje, pagás la mitad para empezar y la otra mitad al enviarlo, con Mercado Pago o transferencia.</p>
        </>
      ),
    },
    {
      id: 'envios',
      title: 'Plazos, envíos y retiro',
      body: (
        <>
          <p>Imprimimos cada pedido en {POLICIES.printingDays} días hábiles desde que se aprueba el pago. Después, el envío tarda {POLICIES.shippingDays} días hábiles.</p>
          <p>Va por {POLICIES.carriers}, con seguimiento. El costo se paga aparte y lo coordinamos por WhatsApp antes de despachar.</p>
          <p>También podés retirarlo en persona. Arreglamos lugar y horario por WhatsApp.</p>
        </>
      ),
    },
    {
      id: 'arrepentimiento',
      title: 'Si te arrepentís',
      body: (
        <>
          <p className="font-bold">
            Tenés {POLICIES.withdrawalDays} días corridos desde que recibís el producto para cancelar la compra. También podés hacerlo antes de que llegue.
          </p>
          <p>No hace falta que expliques el motivo. Te devolvemos lo que pagaste y el envío de vuelta corre por nuestra cuenta.</p>
          <p>No aplica a piezas hechas a medida o personalizadas.</p>
          <p>
            <a
              href="/?ver=arrepentimiento"
              onClick={(event) => {
                event.preventDefault();
                onWithdraw();
              }}
              className="group inline-flex items-center gap-3 min-h-12 px-6 rounded-full bg-xam-teal text-white text-sm font-bold hover:bg-xam-dark transition-colors"
            >
              Botón de arrepentimiento
              <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </a>
          </p>
        </>
      ),
    },
    {
      id: 'cambios',
      title: 'Cambios',
      body: (
        <>
          <p>Si vino fallado, te lo cambiamos sin costo.</p>
          <p>Si querés cambiarlo por otro motivo, tenés {POLICIES.exchangeDays} días. Tiene que estar como te llegó y en su empaque.</p>
          <p>Los pedidos a medida se cambian solo por fallas.</p>
        </>
      ),
    },
    {
      id: 'garantia',
      title: 'Garantía',
      body: (
        <>
          <p>Todas las piezas tienen {POLICIES.warrantyMonths} meses de garantía por defectos, desde que las recibís. Si hay que mandarla para arreglarla o cambiarla, el envío lo pagamos nosotros.</p>
          <p>Escribinos por WhatsApp con el número de pedido y una foto.</p>
        </>
      ),
    },
    {
      id: 'a-medida',
      title: 'Pedidos a medida',
      body: (
        <p>
          Nos contás la idea y te pasamos precio y plazo, que dependen del diseño.{' '}
          <button type="button" onClick={onCustom} className={LINK}>Pedir algo a medida</button>
        </p>
      ),
    },
    {
      id: 'privacidad',
      title: 'Tus datos',
      body: (
        <>
          <p>Guardamos tu nombre, correo, teléfono, dirección de entrega, pedidos y opiniones. Los usamos para entregar lo que comprás y responderte. No los vendemos.</p>
          <p>
            Para funcionar usamos servicios de otras empresas, que reciben solo lo necesario: Google Firebase (cuentas y pedidos), Vercel (el sitio), Mercado Pago (los pagos) y Formspree (el formulario de diseños a medida). Para enviarte algo, le damos tu nombre, dirección y teléfono al correo.
          </p>
          <p>Tu navegador recuerda el carrito y tu sesión. No usamos cookies de publicidad.</p>
          <p>
            Podés pedirnos ver, corregir o borrar tus datos cuando quieras, por WhatsApp o por correo. La Agencia de Acceso a la Información Pública controla que se cumpla la Ley 25.326 de Protección de Datos Personales y recibe reclamos.
          </p>
        </>
      ),
    },
    {
      id: 'contacto',
      title: 'Contacto',
      body: (
        <>
          {(SELLER.legalName || SELLER.taxId || SELLER.address) && (
            <p>
              {[SELLER.legalName, SELLER.taxId && `CUIT ${SELLER.taxId}`, SELLER.address].filter(Boolean).map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </p>
          )}
          {SELLER.supportHours && <p>Atendemos {SELLER.supportHours}.</p>}
          <p>
            <a
              href={whatsappUrl('Hola! Tengo una consulta.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 min-h-12 px-6 rounded-full border border-xam-teal/30 text-sm font-bold text-xam-teal hover:bg-xam-teal/10 transition-colors"
            >
              <MessageCircle size={18} aria-hidden="true" /> WhatsApp 351 769-1138
            </a>
          </p>
          <p>
            Correo: <a href={`mailto:${SUPPORT_EMAIL}`} className={LINK}>{SUPPORT_EMAIL}</a>
          </p>
          <p>
            Instagram: <a href="https://instagram.com/xamwell.official" target="_blank" rel="noreferrer" className={LINK}>@xamwell.official</a>
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-12 py-12 md:py-20">
      <h1 className="text-4xl md:text-6xl font-black tracking-[-0.02em] text-xam-teal">Ayuda y condiciones</h1>

      <div className="mt-10 md:mt-16 lg:grid lg:grid-cols-[14rem_1fr] lg:gap-16">
        <nav aria-label="Temas" className="lg:sticky lg:top-28 lg:self-start">
          <ul className="flex flex-wrap lg:flex-col gap-x-5 lg:gap-x-0">
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex items-center min-h-11 text-sm font-bold text-xam-teal underline-offset-4 hover:underline">{title}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 lg:mt-0 divide-y divide-xam-teal/10 border-t lg:border-t-0 border-xam-teal/10">
          {sections.map(({ id, title, body }) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 py-8 md:py-10 lg:first:pt-0">
              <h2 id={`${id}-title`} className="text-2xl md:text-3xl font-black tracking-[-0.02em] text-xam-dark">{title}</h2>
              <div className="mt-4 max-w-[65ch] space-y-3 text-base font-medium leading-relaxed text-xam-dark">{body}</div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

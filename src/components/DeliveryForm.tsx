import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { ArrowRight, ChevronDown, MapPin, Truck } from 'lucide-react';
import { POLICIES } from '../data/policies';
import { Delivery, DeliveryErrors, DeliveryMethod, MAX_LENGTH, PROVINCES, validateDelivery } from '../lib/delivery';

interface DeliveryFormProps {
  initial: Delivery;
  onSubmit: (delivery: Delivery) => void;
}

const METHODS: { value: DeliveryMethod; label: string; hint: string; Icon: typeof Truck }[] = [
  { value: 'shipping', label: 'Envío', hint: 'El costo y la fecha los coordinamos por WhatsApp. Se paga aparte.', Icon: Truck },
  { value: 'pickup', label: 'Retiro en persona', hint: 'Coordinamos lugar y horario por WhatsApp.', Icon: MapPin },
];

// El orden en pantalla: al fallar, el foco va al primero con error.
const FIELD_ORDER: (keyof Delivery)[] = ['name', 'phone', 'street', 'apartment', 'city', 'postalCode', 'province', 'notes'];

const INPUT_CLASS =
  'w-full min-h-12 px-4 py-3 rounded-2xl border bg-white text-base font-medium text-xam-dark placeholder:text-xam-muted transition-colors focus:border-xam-teal scroll-mt-28';

export function DeliveryForm({ initial, onSubmit }: DeliveryFormProps) {
  const [form, setForm] = useState<Delivery>(initial);
  const [errors, setErrors] = useState<DeliveryErrors>({});
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const isEdited = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Los datos de la última compra pueden llegar después de abrir el formulario.
  useEffect(() => {
    if (!isEdited.current) setForm(initial);
  }, [initial]);

  const update = (field: keyof Delivery, value: string) => {
    isEdited.current = true;
    const next = { ...form, [field]: value } as Delivery;
    setForm(next);
    if (wasSubmitted) setErrors(validateDelivery(next).errors);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const { delivery, errors: found } = validateDelivery(form);
    setErrors(found);
    setWasSubmitted(true);
    const firstError = FIELD_ORDER.find((field) => found[field]);
    if (firstError) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }
    onSubmit(delivery);
  };

  const field = (name: Exclude<keyof Delivery, 'method'>, label: string, render: (props: Record<string, unknown>) => ReactNode, optional = false) => (
    <div className="space-y-1.5">
      <label htmlFor={`delivery-${name}`} className="block text-sm font-bold text-xam-dark">
        {label}
        {optional && <span className="font-medium text-xam-muted"> (opcional)</span>}
      </label>
      {render({
        id: `delivery-${name}`,
        name,
        value: form[name],
        maxLength: MAX_LENGTH[name],
        onChange: (e: { target: { value: string } }) => update(name, e.target.value),
        'aria-invalid': errors[name] ? true : undefined,
        'aria-describedby': errors[name] ? `delivery-${name}-error` : undefined,
        className: `${INPUT_CLASS} ${errors[name] ? 'border-red-700' : 'border-xam-muted/70'}`,
      })}
      {errors[name] && (
        <p id={`delivery-${name}-error`} className="text-sm font-medium text-red-700">{errors[name]}</p>
      )}
    </div>
  );

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
      <h2 className="text-2xl md:text-3xl font-black tracking-[-0.02em] text-xam-teal">¿Cómo lo recibís?</h2>

      <fieldset>
        <legend className="sr-only">Forma de entrega</legend>
        <div className="grid sm:grid-cols-2 gap-3">
          {METHODS.map(({ value, label, hint, Icon }) => (
            <label
              key={value}
              className={`flex sm:flex-col gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-xam-teal ${
                form.method === value ? 'border-xam-teal bg-xam-teal/5' : 'border-xam-teal/15 hover:border-xam-teal/40'
              }`}
            >
              <input
                type="radio"
                name="method"
                value={value}
                checked={form.method === value}
                onChange={() => update('method', value)}
                className="sr-only"
              />
              <Icon size={22} aria-hidden="true" className="shrink-0 text-xam-teal" />
              <span>
                <span className="block font-black text-xam-dark">{label}</span>
                <span className="block mt-0.5 text-sm font-medium leading-snug text-xam-muted">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          {field('name', 'Nombre y apellido', (props) => <input type="text" autoComplete="name" {...props} />)}
          {field('phone', 'WhatsApp', (props) => <input type="tel" inputMode="tel" autoComplete="tel" placeholder="11 2345 6789" {...props} />)}
        </div>

        {form.method === 'shipping' && (
          <div className="grid sm:grid-cols-2 gap-4">
            {field('street', 'Calle y altura', (props) => <input type="text" autoComplete="address-line1" {...props} />)}
            {field('apartment', 'Piso o depto', (props) => <input type="text" autoComplete="address-line2" {...props} />, true)}
            {field('city', 'Localidad o barrio', (props) => <input type="text" autoComplete="address-level2" {...props} />)}
            {field('postalCode', 'Código postal', (props) => <input type="text" autoComplete="postal-code" {...props} />)}
            <div className="sm:col-span-2">
              {field('province', 'Provincia', ({ maxLength: _unused, ...props }) => (
                <div className="relative">
                  <select autoComplete="address-level1" {...props} className={`${props.className} appearance-none pr-12`}>
                    <option value="" disabled>Elegí una</option>
                    {PROVINCES.map((province) => <option key={province} value={province}>{province}</option>)}
                  </select>
                  <ChevronDown size={18} aria-hidden="true" className="absolute right-4 top-1/2 -translate-y-1/2 text-xam-teal pointer-events-none" />
                </div>
              ))}
            </div>
          </div>
        )}

        {field('notes', 'Algo que tengamos que saber', (props) => (
          <textarea rows={2} placeholder={form.method === 'shipping' ? 'Entre calles, horario, timbre…' : 'Días u horarios que te quedan bien…'} {...props} />
        ), true)}
      </div>

      <div className="space-y-3">
        <button
          type="submit"
          className="group w-full min-h-14 px-4 rounded-full bg-xam-teal text-white text-sm font-black uppercase tracking-[0.08em] sm:tracking-[0.12em] flex items-center justify-center gap-3 hover:bg-xam-dark transition-[background-color,scale] ease-out active:scale-[0.97]"
        >
          Continuar al pago
          <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </button>
        {/* La ley pide informar esto de forma destacada antes de pagar (Ley 24.240, art. 34). */}
        <p className="text-sm font-bold text-center text-xam-dark">
          Tenés {POLICIES.withdrawalDays} días corridos desde que lo recibís para arrepentirte, sin costo.{' '}
          <a href="/?ver=ayuda" target="_blank" className="text-xam-teal underline underline-offset-4 hover:text-xam-dark">Ver condiciones</a>
        </p>
        <p className="text-sm font-medium text-center text-xam-muted">Usamos estos datos solo para entregar tu pedido.</p>
      </div>
    </form>
  );
}

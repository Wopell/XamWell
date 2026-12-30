import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { ArrowRight, Check, CheckCircle2, Copy, Loader2, MessageCircle } from 'lucide-react';
import { whatsappUrl } from '../data/contact';
import { POLICIES } from '../data/policies';
import { dbService } from '../lib/dbService';
import { validateWithdrawal, WITHDRAWAL_MAX_LENGTH, withdrawalMessage, WithdrawalErrors, WithdrawalRequest } from '../lib/withdrawal';

interface WithdrawalViewProps {
  /** Lo que ya se sabe de quien entra, para no pedírselo de nuevo. */
  initial: WithdrawalRequest;
  onHelp: () => void;
}

const FIELD_ORDER: (keyof WithdrawalRequest)[] = ['name', 'email', 'orderId', 'message'];

const INPUT_CLASS =
  'w-full min-h-12 px-4 py-3 rounded-2xl border bg-white text-base font-medium text-xam-dark placeholder:text-xam-muted transition-colors focus:border-xam-teal scroll-mt-28';
const SECONDARY =
  'inline-flex items-center justify-center gap-2 min-h-12 px-6 rounded-full border border-xam-teal/30 text-sm font-bold text-xam-teal hover:bg-xam-teal/10 transition-colors';

/** Botón de arrepentimiento (Disposición 954/2025): sin cuenta ni trámites, y con un código en el momento. */
export function WithdrawalView({ initial, onHelp }: WithdrawalViewProps) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<WithdrawalErrors>({});
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [result, setResult] = useState<{ code: string; request: WithdrawalRequest } | null>(null);
  const [copied, setCopied] = useState(false);
  const isEdited = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  // La sesión puede terminar de cargar después de abrir la página.
  useEffect(() => {
    if (!isEdited.current) setForm(initial);
  }, [initial.name, initial.email, initial.orderId]);

  useEffect(() => {
    if (!result) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    resultRef.current?.focus();
  }, [result]);

  const update = (field: keyof WithdrawalRequest, value: string) => {
    isEdited.current = true;
    const next = { ...form, [field]: value };
    setForm(next);
    if (wasSubmitted) setErrors(validateWithdrawal(next).errors);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const { request, errors: found } = validateWithdrawal(form);
    setErrors(found);
    setWasSubmitted(true);
    setHasFailed(false);
    const firstError = FIELD_ORDER.find((field) => found[field]);
    if (firstError) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }
    setIsSending(true);
    const { code, error } = await dbService.requestWithdrawal(request);
    setIsSending(false);
    if (error || !code) setHasFailed(true);
    else setResult({ code, request });
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(result!.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* sin permiso para el portapapeles: el código está a la vista */
    }
  };

  const field = (name: keyof WithdrawalRequest, label: string, render: (props: Record<string, unknown>) => ReactNode, { optional = false, hint = '' } = {}) => (
    <div className="space-y-1.5">
      <label htmlFor={`withdrawal-${name}`} className="block text-sm font-bold text-xam-dark">
        {label}
        {optional && <span className="font-medium text-xam-muted"> (opcional)</span>}
      </label>
      {render({
        id: `withdrawal-${name}`,
        name,
        value: form[name],
        maxLength: WITHDRAWAL_MAX_LENGTH[name],
        onChange: (e: { target: { value: string } }) => update(name, e.target.value),
        'aria-invalid': errors[name] ? true : undefined,
        'aria-describedby': errors[name] ? `withdrawal-${name}-error` : hint ? `withdrawal-${name}-hint` : undefined,
        className: `${INPUT_CLASS} ${errors[name] ? 'border-red-700' : 'border-xam-muted/70'}`,
      })}
      {errors[name] ? (
        <p id={`withdrawal-${name}-error`} className="text-sm font-medium text-red-700">{errors[name]}</p>
      ) : (
        hint && <p id={`withdrawal-${name}-hint`} className="text-sm font-medium text-xam-muted">{hint}</p>
      )}
    </div>
  );

  if (result) {
    return (
      <section className="max-w-2xl mx-auto px-5 sm:px-6 py-12 md:py-20">
        <div className="bg-white rounded-[2rem] border grid-line p-6 sm:p-10 space-y-6">
          <CheckCircle2 size={40} aria-hidden="true" className="text-xam-teal" />
          <h1 ref={resultRef} tabIndex={-1} className="text-3xl md:text-4xl font-black tracking-[-0.02em] text-xam-teal outline-none">
            Registramos tu arrepentimiento
          </h1>
          <div className="space-y-2">
            <p className="font-medium text-xam-dark">Este es tu código. Guardalo: es tu comprobante.</p>
            <p className="text-2xl sm:text-3xl font-black tabular-nums text-xam-dark select-all break-words">{result.code}</p>
          </div>
          <p className="font-medium text-xam-dark">
            Te escribimos a <span className="font-bold break-words">{result.request.email}</span> para coordinar la devolución del dinero y, si ya lo recibiste, del producto. No tenés que pagar nada.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={copyCode} className={SECONDARY}>
              {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
              <span aria-live="polite">{copied ? 'Copiado' : 'Copiar código'}</span>
            </button>
            <a href={whatsappUrl(withdrawalMessage(result.request, result.code))} target="_blank" rel="noreferrer" className={SECONDARY}>
              <MessageCircle size={18} aria-hidden="true" /> Avisar también por WhatsApp
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-2xl mx-auto px-5 sm:px-6 py-12 md:py-20 space-y-8">
      <header className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-black tracking-[-0.02em] text-xam-teal">Botón de arrepentimiento</h1>
        <p className="text-base md:text-lg font-medium leading-relaxed text-xam-dark">
          Tenés {POLICIES.withdrawalDays} días corridos desde que recibís tu compra para arrepentirte. No hace falta que expliques por qué, y la devolución la pagamos nosotros.
        </p>
        <p className="text-sm font-medium text-xam-muted">
          No aplica a piezas hechas a medida, salvo que vengan falladas.{' '}
          <a
            href="/?ver=ayuda"
            onClick={(event) => {
              event.preventDefault();
              onHelp();
            }}
            className="font-bold text-xam-teal underline underline-offset-4 hover:text-xam-dark"
          >
            Ver todas las condiciones
          </a>
        </p>
      </header>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="bg-white rounded-[2rem] border grid-line p-6 sm:p-8 space-y-5">
        {field('name', 'Nombre y apellido', (props) => <input type="text" autoComplete="name" {...props} />)}
        {field('email', 'Correo electrónico', (props) => <input type="email" autoComplete="email" {...props} />, { hint: 'Te respondemos ahí. Si podés, usá el de la compra.' })}
        {field('orderId', 'Número de pedido', (props) => <input type="text" autoComplete="off" autoCapitalize="characters" placeholder="XW-12AB34CD56" {...props} />, { optional: true, hint: 'Está en tu perfil. Si no lo tenés a mano, seguí igual.' })}
        {field('message', 'Algo que quieras contarnos', (props) => <textarea rows={3} {...props} />, { optional: true })}

        {hasFailed && (
          <div role="alert" className="p-4 rounded-2xl bg-red-50 text-sm font-medium text-red-800 space-y-2">
            <p className="font-bold">No pudimos registrarlo.</p>
            <p>
              Probá de nuevo o{' '}
              <a href={whatsappUrl(withdrawalMessage(validateWithdrawal(form).request))} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">
                mandalo por WhatsApp
              </a>
              : vale igual, y ya va escrito.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={isSending}
          className="group w-full min-h-14 px-4 rounded-full bg-xam-teal text-white text-sm font-black uppercase tracking-[0.08em] flex items-center justify-center gap-3 hover:bg-xam-dark disabled:opacity-70 transition-[background-color,scale] ease-out active:scale-[0.97]"
        >
          {isSending ? (
            <><Loader2 size={18} aria-hidden="true" className="animate-spin" /> Registrando</>
          ) : (
            <>Arrepentirme de la compra <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" /></>
          )}
        </button>
        <p className="text-sm font-medium text-center text-xam-muted">Al enviarlo te damos un código en el momento.</p>
      </form>
    </section>
  );
}

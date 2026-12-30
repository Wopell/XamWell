// Pedido de arrepentimiento. Las mismas reglas corren en el formulario y en el servidor.
// La ley no deja exigir una cuenta ni otro trámite: solo se pide lo necesario para responder.

export interface WithdrawalRequest {
  name: string;
  email: string;
  /** Opcional: vacío si no lo tiene a mano. */
  orderId: string;
  message: string;
}

export type WithdrawalErrors = Partial<Record<keyof WithdrawalRequest, string>>;

export const WITHDRAWAL_MAX_LENGTH: Record<keyof WithdrawalRequest, number> = { name: 100, email: 254, orderId: 20, message: 500 };

/** Acepta el número como lo escriba la gente: en minúsculas, con espacios o sin el "XW-". */
function normalizeOrderId(value: string): string {
  const compact = value.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^XW/, '');
  return compact ? `XW-${compact}` : '';
}

/** `input` puede venir de cualquier lado. Devuelve los datos limpios y qué corregir. */
export function validateWithdrawal(input: unknown): { request: WithdrawalRequest; errors: WithdrawalErrors } {
  const raw = (input ?? {}) as Record<string, unknown>;
  const errors: WithdrawalErrors = {};
  const text = (field: keyof WithdrawalRequest) => {
    const value = raw[field];
    const clean = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
    if (clean.length > WITHDRAWAL_MAX_LENGTH[field]) errors[field] = `Usá hasta ${WITHDRAWAL_MAX_LENGTH[field]} caracteres.`;
    return clean;
  };

  const request: WithdrawalRequest = {
    name: text('name'),
    email: text('email').toLowerCase(),
    orderId: normalizeOrderId(text('orderId')),
    message: text('message'),
  };

  if (request.name.length < 3) errors.name ??= 'Escribí tu nombre y apellido.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.email)) errors.email ??= 'Escribí un correo válido, para poder responderte.';
  if (request.orderId && !/^XW-[0-9A-F]{10}$/.test(request.orderId)) {
    errors.orderId ??= 'Es algo como XW-12AB34CD56. Si no lo tenés, dejalo vacío.';
  }
  return { request, errors };
}

/** Lo mismo que el formulario, para mandarlo por WhatsApp. */
export function withdrawalMessage({ name, email, orderId, message }: WithdrawalRequest, code?: string): string {
  return [
    'Hola! Me arrepentí de una compra y quiero devolverla.',
    code && `Código: ${code}`,
    orderId && `Pedido: ${orderId}`,
    name && `Nombre: ${name}`,
    email && `Correo: ${email}`,
    message,
  ].filter(Boolean).join('\n');
}

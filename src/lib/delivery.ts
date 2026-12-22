// Datos de entrega. Las mismas reglas corren en el formulario y en el servidor.

export type DeliveryMethod = 'shipping' | 'pickup';

/** Todos los campos son texto; los que no aplican quedan vacíos. */
export interface Delivery {
  method: DeliveryMethod;
  name: string;
  phone: string;
  street: string;
  apartment: string;
  city: string;
  province: string;
  postalCode: string;
  notes: string;
}

export type DeliveryErrors = Partial<Record<keyof Delivery, string>>;

export const EMPTY_DELIVERY: Delivery = {
  method: 'shipping', name: '', phone: '', street: '', apartment: '', city: '', province: '', postalCode: '', notes: '',
};

/** Borrador en sessionStorage: sobrevive a la ida y vuelta de Mercado Pago, y se borra al cerrar la pestaña. */
export const DELIVERY_DRAFT_KEY = 'xamwell_delivery';

export const PROVINCES = [
  'Buenos Aires', 'Ciudad Autónoma de Buenos Aires', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba', 'Corrientes',
  'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro',
  'Salta', 'San Juan', 'San Luis', 'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán',
];

export const MAX_LENGTH: Record<Exclude<keyof Delivery, 'method'>, number> = {
  name: 100, phone: 30, street: 120, apartment: 60, city: 80, province: 40, postalCode: 8, notes: 300,
};

const ADDRESS_FIELDS = ['street', 'apartment', 'city', 'province', 'postalCode'] as const;

/** `input` puede venir de cualquier lado. Devuelve los datos limpios y qué corregir. */
export function validateDelivery(input: unknown): { delivery: Delivery; errors: DeliveryErrors } {
  const raw = (input ?? {}) as Record<string, unknown>;
  const delivery: Delivery = { ...EMPTY_DELIVERY, method: raw.method === 'pickup' ? 'pickup' : 'shipping' };
  const errors: DeliveryErrors = {};

  if (raw.method !== 'pickup' && raw.method !== 'shipping') errors.method = 'Elige cómo quieres recibirlo.';

  for (const field of Object.keys(MAX_LENGTH) as (keyof typeof MAX_LENGTH)[]) {
    if (delivery.method === 'pickup' && (ADDRESS_FIELDS as readonly string[]).includes(field)) continue;
    const value = raw[field];
    delivery[field] = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
    if (delivery[field].length > MAX_LENGTH[field]) errors[field] = `Usa hasta ${MAX_LENGTH[field]} caracteres.`;
  }
  delivery.postalCode = delivery.postalCode.toUpperCase();

  const require = (field: keyof typeof MAX_LENGTH, isValid: boolean, message: string) => {
    if (!isValid) errors[field] ??= message;
  };

  require('name', delivery.name.length >= 3, 'Escribe tu nombre y apellido.');
  const digits = delivery.phone.replace(/\D/g, '');
  require(
    'phone',
    /^[\d\s()+.-]+$/.test(delivery.phone) && digits.length >= 10 && digits.length <= 13,
    'Escribe el número con código de área, por ejemplo 11 2345 6789.',
  );

  if (delivery.method === 'shipping') {
    require('street', delivery.street.length >= 4, 'Escribe la calle y la altura.');
    require('city', delivery.city.length >= 2, 'Escribe tu localidad o barrio.');
    require('province', PROVINCES.includes(delivery.province), 'Elige tu provincia.');
    require('postalCode', /^(\d{4}|[A-Z]\d{4}[A-Z]{3})$/.test(delivery.postalCode), 'Son 4 números, por ejemplo 1425.');
  }

  return { delivery, errors };
}

export function deliveryAddress({ street, apartment, city, province, postalCode }: Delivery): string {
  return [street, apartment, city, `${province} (${postalCode})`].filter(Boolean).join(', ');
}

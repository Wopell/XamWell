/** WhatsApp de la tienda: 54 (país) + 9 (celular) + código de área + número, solo dígitos. */
const WHATSAPP_NUMBER = '5493517691138';

/** Correo de atención. Se muestra en la ayuda. */
export const SUPPORT_EMAIL = 'xamwell3d@gmail.com';

/** Enlace que abre un chat, con `message` ya escrito si se pasa. Por defecto, con la tienda. */
export const whatsappUrl = (message?: string, number = WHATSAPP_NUMBER) =>
  `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

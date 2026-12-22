/** WhatsApp de la tienda: 54 (país) + 9 (celular) + código de área + número, solo dígitos. */
const WHATSAPP_NUMBER = '5493517691138';

/** Enlace que abre un chat con la tienda, con `message` ya escrito si se pasa. */
export const whatsappUrl = (message?: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

/**
 * CONFIGURACIÓN CENTRAL DE PRECIOS (en USD)
 * Modifica solo los valores de este objeto para actualizar toda la tienda.
 */
export const PRICING = {
  TIER_A: 4.00,
  TIER_B: 8.00,
  TIER_C: 10.00,
  TIER_D: 20.00,
  TIER_E: 25.00,
  TIER_F: 30.00,
};

/**
 * COTIZACIÓN (1 USD = X ARS)
 * Es la del dólar blue del día y se actualiza sola (server/exchangeRate.ts).
 * La usan la tienda para mostrar los precios y el servidor para generar el cobro
 * en Mercado Pago, así lo que se muestra y lo que se cobra siempre coinciden.
 */

/** Se redondea a múltiplos de este número para que los precios en pesos queden redondos. */
export const RATE_STEP = 25;

/** Solo se usa si ningún servicio de cotización responde. Conviene actualizarla cada tanto. */
export const FALLBACK_RATE = 1725;

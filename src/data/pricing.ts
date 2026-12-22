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
 * La usan la tienda para mostrar los precios y el servidor para generar el cobro
 * en Mercado Pago, así lo que se muestra y lo que se cobra siempre coinciden.
 */
export const DOLAR_BLUE = 1500;

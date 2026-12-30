/**
 * CONDICIONES DE LA TIENDA
 * Se muestran en la ayuda, en el checkout y en el botón de arrepentimiento.
 */
export const POLICIES = {
  /** Días hábiles, desde que se aprueba el pago. */
  printingDays: '3 a 4',
  /** Días hábiles, desde que se despacha. */
  shippingDays: '1 a 5',
  carriers: 'Andreani o Correo Argentino',
  /** Días para cambiar una pieza sin falla. */
  exchangeDays: 15,
  // Mínimos de la Ley 24.240 (arts. 34 y 11). Se pueden ampliar, no achicar.
  withdrawalDays: 10,
  warrantyMonths: 6,
};

/** Quién vende y cuándo atiende. Lo que quede vacío no se muestra. */
export const SELLER = {
  /** Nombre y apellido, o razón social. */
  legalName: '',
  /** CUIT. */
  taxId: '',
  address: '',
  /** Se lee después de «Atendemos». */
  supportHours: 'de lunes a viernes, de 9 a 18',
};

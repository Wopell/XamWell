// Mensajes para mostrar cuando falla el ingreso, el registro o el cambio de contraseña.

const WRONG_CREDENTIALS = 'El correo o la contraseña son incorrectos.';

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': WRONG_CREDENTIALS,
  'auth/user-not-found': WRONG_CREDENTIALS,
  'auth/wrong-password': WRONG_CREDENTIALS,
  'auth/email-already-in-use': 'Ya hay una cuenta con ese correo. Ingresá o recuperá la contraseña.',
  'auth/invalid-email': 'Ese correo no parece válido. Revisalo.',
  'auth/missing-email': 'Escribí tu correo.',
  'auth/weak-password': 'La contraseña tiene que tener al menos 6 caracteres.',
  'auth/too-many-requests': 'Hubo muchos intentos seguidos. Esperá unos minutos y probá de nuevo.',
  'auth/network-request-failed': 'No pudimos conectarnos. Revisá tu internet y probá de nuevo.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada. Escribinos y lo vemos.',
  // El proveedor de correo y contraseña está apagado en Firebase.
  'auth/operation-not-allowed': 'El ingreso está pausado por ahora. Escribinos por WhatsApp y te ayudamos.',
};

export function authErrorMessage(error: unknown): string {
  const code = (error as { code?: unknown } | null)?.code;
  return (typeof code === 'string' && MESSAGES[code]) || 'Algo falló de nuestro lado. Probá de nuevo en un rato.';
}

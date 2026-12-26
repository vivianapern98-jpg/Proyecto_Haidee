// ==================== NOTA DE SEGURIDAD ====================
// Las cuentas y contraseñas de este archivo existen SOLO para el modo demo
// en frontend (sin backend). Al conectar el servidor real (src/services/api.js),
// este archivo debe eliminarse y toda autenticación debe validarse con
// bcrypt/argon2 + sesiones/JWT en cookies HttpOnly desde el servidor.

export const MIN_PASSWORD_LENGTH = 8;

export const DEMO_MODE = !import.meta.env.VITE_API_URL;

export const ADMIN_ACCOUNTS = [
  {
    user: 'admin@haidee.com',
    altUser: 'ad2',
    pass: 'haidee2026',
    role: 'ADMIN_HAIDEE',
    name: 'Administradora Haidee',
    redirectPath: '/admin'
  }
];

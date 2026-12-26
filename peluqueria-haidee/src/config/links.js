// URL externa hacia Gaby's Shop.
// Configura VITE_GABYS_URL (o VITE_OTHER_APP_URL) en .env.
// Si se define como cadena vacía en .env, el enlace se oculta.
const envUrl = import.meta.env.VITE_GABYS_URL ?? import.meta.env.VITE_OTHER_APP_URL;

export const GABYS_URL = envUrl !== undefined ? envUrl.trim() : 'http://localhost:5173';

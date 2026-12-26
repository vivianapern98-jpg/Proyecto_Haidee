export const STORAGE_KEYS = {
  HAIDEE_SERVICES: 'haidee_services_db',
  HAIDEE_STAFF: 'haidee_staff_db',
  HAIDEE_APPOINTMENTS: 'haidee_appointments_db',
  HAIDEE_APPOINTMENTS_SEEDED: 'haidee_appointments_seeded',
  HAIDEE_SCHEDULE: 'haidee_schedule_config',
  HAIDEE_WEEKLY_DAYS: 'haidee_weekly_days',
  HAIDEE_PAYMENTS: 'haidee_manual_payments_db',
  HAIDEE_CLIENTS: 'haidee_salon_clients',
  HAIDEE_USER_EMAIL: 'usuarioActivoHaidee',
  HAIDEE_USER_NAME: 'usuarioActivoHaideeNombre',
  ADMIN_SESSION: 'sesionAdminHaidee'
};

export function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Error leyendo ${key}:`, err);
    return fallback;
  }
}

export function loadArray(key, fallback) {
  const parsed = loadJson(key, null);
  return Array.isArray(parsed) ? parsed : fallback;
}

export function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { ok: true, error: null };
  } catch (err) {
    const isQuota =
      err?.name === 'QuotaExceededError' ||
      err?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err?.code === 22;
    const message = isQuota
      ? 'El almacenamiento local está lleno (probablemente por imágenes muy pesadas). Reduce el tamaño o cantidad de fotos.'
      : `Error guardando ${key}: ${err?.message || 'desconocido'}`;
    console.warn(message, err);
    return { ok: false, error: message, isQuota };
  }
}

export function normalizePhotoPath(url, fallback = '/assets/logo-peluqueria.jpeg') {
  if (!url) return fallback;
  if (
    url.startsWith('data:') ||
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('/')
  ) {
    return url;
  }
  const cleaned = url.replace(/^\.\.\//, '');
  if (cleaned === 'logo_peluqueria.jpeg') return '/assets/logo-peluqueria.jpeg';
  return url;
}

export function compressImageFile(file, maxWidth = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo seleccionado no es una imagen válida.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height, 1));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

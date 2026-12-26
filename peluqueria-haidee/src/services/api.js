// ==================== CAPA DE SERVICIOS — PELUQUERÍA Y BARBERÍA HAIDEE ====================
// Define VITE_API_URL en .env (ej. VITE_API_URL=http://localhost:3001)

const rawBaseUrl = import.meta.env.VITE_API_URL || '';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');
export const USE_REMOTE_API = Boolean(API_BASE_URL);

const TOKEN_KEY = 'haidee_token';

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function extractToken(payload) {
  return (
    payload?.token ??
    payload?.data?.token ??
    payload?.accessToken ??
    payload?.data?.accessToken ??
    null
  );
}

function extractUser(payload) {
  return (
    payload?.usuario ??
    payload?.user ??
    payload?.data?.usuario ??
    payload?.data?.user ??
    null
  );
}

function normalizeAuthResponse(resBody) {
  const token = extractToken(resBody);
  const usuario = extractUser(resBody);
  return {
    ...(resBody && typeof resBody === 'object' ? resBody : {}),
    token,
    usuario
  };
}

export const SERVICE_TYPE_OPTIONS = [
  { value: 'TP-CAB', label: 'Cabello' },
  { value: 'TP-BARBA', label: 'Barba y Facial' }
];

export const SERVICE_STATUS_OPTIONS = [
  { value: 'EST-ACT', label: 'Activo' },
  { value: 'EST-INACT', label: 'Inactivo' }
];

export const ROLE_LABELS = {
  'ROL-ADMIN': 'Administrador',
  'ROL-TRAB': 'Trabajador',
  'ROL-CLIENT': 'Cliente'
};

export const ESTADO_LABELS = {
  'EST-ACT': 'Activo',
  'EST-INACT': 'Inactivo',
  'EST-PEND': 'Pendiente',
  'EST-CONF': 'Confirmada',
  'EST-COMP': 'Completada',
  'EST-CANC': 'Cancelada',
  'EST-PAG': 'Pagado'
};

export function normalizeUser(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.Usu_prikey ?? raw.sub ?? raw.id ?? '';
  const rol = raw.Usu_rolefk ?? raw.rol ?? raw.backendRole ?? '';
  const estado = raw.Usu_estado ?? raw.estado ?? '';
  const email = (raw.Usu_correo ?? raw.correo ?? raw.email ?? '').trim();
  const nombre = (raw.Usu_nombre ?? raw.nombre ?? '').trim();
  const apellido = (raw.Usuapellid ?? raw.apellido ?? '').trim();
  const fullName = `${nombre} ${apellido}`.trim() || raw.name || email;
  return {
    id,
    sub: id,
    rol,
    rolLabel: ROLE_LABELS[rol] || rol || 'Cliente',
    estado,
    estadoLabel: ESTADO_LABELS[estado] || estado || '',
    cedula: raw.Usu_cedula ?? raw.cedula ?? '',
    nombre,
    apellido,
    name: fullName,
    email,
    correo: email,
    phone: raw.Usu_tlfono ?? raw.telefono ?? raw.phone ?? '',
    createdAt: raw.Usu_creado ?? raw.createdAt ?? null,
    lastLoginAt: raw.Usu_logins ?? raw.lastLoginAt ?? null
  };
}

export function mapServiceFromApi(srv, fallbackImg = '/assets/logo-peluqueria.jpeg') {
  if (!srv || typeof srv !== 'object') return null;
  const id = String(srv.Srv_prikey ?? srv.id ?? '').trim();
  const tipo = srv.Srv_fky_tp || 'TP-CAB';
  const estado = srv.Srv_estado || 'EST-ACT';
  const tipoLabel = SERVICE_TYPE_OPTIONS.find((t) => t.value === tipo)?.label || tipo;
  const estadoLabel = SERVICE_STATUS_OPTIONS.find((e) => e.value === estado)?.label || estado;
  const nombre = srv.Svc_nombre ?? srv.name ?? '';
  const descripcion = srv.Srv_descrp ?? srv.desc ?? '';
  const tiempo = Number(srv.Srv_tiempo ?? srv.duration ?? 0);
  const precio = Number(srv.Svr_precio ?? srv.price ?? 0);

  return {
    id,
    Srv_prikey: id,
    Srv_fky_tp: tipo,
    Srv_estado: estado,
    Svc_nombre: nombre,
    Srv_descrp: descripcion || '',
    Srv_tiempo: tiempo,
    Svr_precio: precio,
    name: nombre,
    desc: descripcion || 'Servicio profesional en Peluquería y Barbería Haidee.',
    duration: tiempo,
    price: precio,
    category: tipoLabel,
    status: estadoLabel,
    active: estado === 'EST-ACT',
    specialist: tipoLabel,
    img: srv.img || fallbackImg
  };
}

function notImplemented(moduleName) {
  return Promise.reject(
    new Error(`El módulo "${moduleName}" aún no está disponible en el backend.`)
  );
}

async function request(path, options = {}) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const token = getAuthToken();
  const { headers, ...restOptions } = options;

  const res = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {})
    }
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const err = new Error(errBody.error || errBody.message || `Error HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }

  return res.status === 204 ? null : res.json();
}

export async function loginApi(correo, password) {
  const resBody = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo, password })
  });
  const normalized = normalizeAuthResponse(resBody);
  if (normalized.token) setAuthToken(normalized.token);
  return normalized;
}

export async function registerApi(payload) {
  const resBody = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  const normalized = normalizeAuthResponse(resBody);
  if (normalized.token) setAuthToken(normalized.token);
  return normalized;
}

export const api = {
  auth: {
    login: (payload) => loginApi(payload.correo, payload.password),
    register: (payload) => registerApi(payload),
    logout: async () => {
      try {
        return await request('/api/auth/logout', { method: 'POST' });
      } finally {
        setAuthToken(null);
      }
    },
    me: async () => {
      const resBody = await request('/api/auth/me');
      return {
        ...(resBody && typeof resBody === 'object' ? resBody : {}),
        usuario: extractUser(resBody) ?? resBody?.data ?? null
      };
    }
  },

  services: {
    list: (q) => {
      const query = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
      return request(`/api/servicios${query}`);
    },
    getById: (id) => request(`/api/servicios/${encodeURIComponent(id)}`),
    // Campos requeridos: Srv_prikey, Svc_nombre, Srv_tiempo, Svr_precio, Srv_fky_tp, Srv_estado (Srv_descrp opcional)
    create: (data) =>
      request('/api/servicios', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    update: (id, data) =>
      request(`/api/servicios/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    save: (data, isUpdate = false) => {
      const id = data?.Srv_prikey ?? data?.id;
      if (isUpdate && !id) {
        return Promise.reject(
          new Error('Falta el ID del servicio (Srv_prikey) para actualizar.')
        );
      }
      return isUpdate
        ? request(`/api/servicios/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify(data)
          })
        : request('/api/servicios', {
            method: 'POST',
            body: JSON.stringify(data)
          });
    },
    delete: (id) =>
      request(`/api/servicios/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      })
  },

  staff: {
    list: () => notImplemented('staff'),
    save: () => notImplemented('staff'),
    delete: () => notImplemented('staff')
  },

  schedule: {
    get: () => notImplemented('schedule'),
    save: () => notImplemented('schedule')
  },

  appointments: {
    list: () => notImplemented('appointments'),
    create: () => notImplemented('appointments'),
    update: () => notImplemented('appointments'),
    delete: () => notImplemented('appointments')
  },

  payments: {
    list: () => notImplemented('payments'),
    create: () => notImplemented('payments')
  },

  clients: {
    list: () => notImplemented('clients')
  }
};

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_APPOINTMENTS,
  DEFAULT_HAIDEE_CLIENTS,
  DEFAULT_HAIDEE_STAFF,
  DEFAULT_MANUAL_PAYMENTS,
  DEFAULT_SALON_SERVICES,
  DEFAULT_SCHEDULE_CONFIG,
  DEFAULT_SERVICE_IMG,
  DEFAULT_WEEKLY_DAYS
} from '../data/haideeData';
import {
  api,
  getAuthToken,
  mapServiceFromApi,
  normalizeUser,
  setAuthToken,
  USE_REMOTE_API
} from '../services/api';
import { loadArray, loadJson, saveJson, STORAGE_KEYS } from '../utils/storage';
import { useToast } from './ToastContext';

const HaideeDataContext = createContext(null);

function seedClientsList(key, defaults) {
  const existing = loadArray(key, []);
  let changed = false;
  const next = [...existing];
  defaults.forEach((def) => {
    const exists = next.some((c) => (c.email || '').toLowerCase() === def.email.toLowerCase());
    if (!exists) {
      next.push(def);
      changed = true;
    }
  });
  if (changed) saveJson(key, next);
  return next;
}

function hydrateHaideeAppointments() {
  const saved = loadArray(STORAGE_KEYS.HAIDEE_APPOINTMENTS, null);
  const seeded = localStorage.getItem(STORAGE_KEYS.HAIDEE_APPOINTMENTS_SEEDED);
  if (saved) {
    if (!seeded) {
      const existingIds = new Set(saved.map((a) => a.id));
      const merged = [...saved, ...DEFAULT_APPOINTMENTS.filter((d) => !existingIds.has(d.id))];
      localStorage.setItem(STORAGE_KEYS.HAIDEE_APPOINTMENTS_SEEDED, '1');
      saveJson(STORAGE_KEYS.HAIDEE_APPOINTMENTS, merged);
      return merged;
    }
    return saved;
  }
  localStorage.setItem(STORAGE_KEYS.HAIDEE_APPOINTMENTS_SEEDED, '1');
  saveJson(STORAGE_KEYS.HAIDEE_APPOINTMENTS, DEFAULT_APPOINTMENTS);
  return DEFAULT_APPOINTMENTS.map((a) => ({ ...a }));
}

function hydrateHaideeServices() {
  const raw = loadArray(STORAGE_KEYS.HAIDEE_SERVICES, null);
  if (raw && raw.length) {
    return raw.map((s) => ({
      ...s,
      duration: typeof s.duration === 'number' ? s.duration : parseInt(s.duration, 10) || 45,
      price: Number(s.price || 0),
      desc: s.desc || s.description || 'Servicio profesional en Peluquería y Barbería Haidee.',
      img: s.img || DEFAULT_SERVICE_IMG
    }));
  }
  return DEFAULT_SALON_SERVICES.map((s) => ({ ...s }));
}

function hydrateHaideeStaff() {
  const raw = loadArray(STORAGE_KEYS.HAIDEE_STAFF, null);
  if (raw && raw.length) return raw;
  return DEFAULT_HAIDEE_STAFF.map((s) => ({ ...s }));
}

export function HaideeDataProvider({ children }) {
  const { showToast } = useToast();

  const [haideeServices, setHaideeServices] = useState(() =>
    USE_REMOTE_API ? [] : hydrateHaideeServices()
  );
  const [servicesLoading, setServicesLoading] = useState(USE_REMOTE_API);
  const [servicesError, setServicesError] = useState('');
  const [authLoading, setAuthLoading] = useState(() => Boolean(USE_REMOTE_API && getAuthToken()));
  const [haideeStaff, setHaideeStaff] = useState(hydrateHaideeStaff);
  const [haideeAppointments, setHaideeAppointments] = useState(hydrateHaideeAppointments);
  const [haideeSchedule, setHaideeSchedule] = useState(() =>
    loadJson(STORAGE_KEYS.HAIDEE_SCHEDULE, DEFAULT_SCHEDULE_CONFIG)
  );
  const [haideeWeeklyDays, setHaideeWeeklyDays] = useState(() =>
    loadArray(STORAGE_KEYS.HAIDEE_WEEKLY_DAYS, DEFAULT_WEEKLY_DAYS)
  );
  const [haideePayments, setHaideePayments] = useState(() =>
    loadArray(STORAGE_KEYS.HAIDEE_PAYMENTS, DEFAULT_MANUAL_PAYMENTS)
  );
  const [haideeClients, setHaideeClients] = useState(() =>
    seedClientsList(STORAGE_KEYS.HAIDEE_CLIENTS, DEFAULT_HAIDEE_CLIENTS)
  );
  const [haideeUser, setHaideeUser] = useState(() => {
    const email = (localStorage.getItem(STORAGE_KEYS.HAIDEE_USER_EMAIL) || '').trim();
    const name = (localStorage.getItem(STORAGE_KEYS.HAIDEE_USER_NAME) || '').trim();
    return email ? { email, name } : null;
  });
  const [adminSession, setAdminSession] = useState(() => loadJson(STORAGE_KEYS.ADMIN_SESSION, null));

  const persistWithAlert = useCallback(
    (key, value) => {
      const res = saveJson(key, value);
      if (!res.ok && res.isQuota) {
        showToast(res.error);
      }
      return res;
    },
    [showToast]
  );

  const clearLocalSession = useCallback(() => {
    setAuthToken(null);
    localStorage.removeItem(STORAGE_KEYS.HAIDEE_USER_EMAIL);
    localStorage.removeItem(STORAGE_KEYS.HAIDEE_USER_NAME);
    localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    setHaideeUser(null);
    setAdminSession(null);
  }, []);

  const applyAuthenticatedUser = useCallback((rawUser) => {
    const normalized = normalizeUser(rawUser);
    if (!normalized) return null;

    if (normalized.rol === 'ROL-ADMIN' || normalized.rol === 'ROL-TRAB') {
      const session = {
        ...normalized,
        role: normalized.rol === 'ROL-ADMIN' ? 'ADMIN_HAIDEE' : 'TRAB_HAIDEE',
        backendRole: normalized.rol,
        user: normalized.email,
        loggedAt: new Date().toISOString()
      };
      saveJson(STORAGE_KEYS.ADMIN_SESSION, session);
      setAdminSession(session);
      // También mantenemos datos de perfil si el admin/trabajador visita /perfil
      localStorage.setItem(STORAGE_KEYS.HAIDEE_USER_EMAIL, normalized.email);
      localStorage.setItem(STORAGE_KEYS.HAIDEE_USER_NAME, normalized.name);
      setHaideeUser(normalized);
      return normalized;
    }

    localStorage.setItem(STORAGE_KEYS.HAIDEE_USER_EMAIL, normalized.email);
    localStorage.setItem(STORAGE_KEYS.HAIDEE_USER_NAME, normalized.name);
    localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    setAdminSession(null);
    setHaideeUser(normalized);
    return normalized;
  }, []);

  const refreshServices = useCallback(async (query = '') => {
    if (!USE_REMOTE_API) {
      const local = hydrateHaideeServices();
      setHaideeServices(local);
      return local;
    }

    setServicesLoading(true);
    setServicesError('');
    try {
      const resBody = await api.services.list(query);
      const list = Array.isArray(resBody?.data)
        ? resBody.data
        : Array.isArray(resBody)
          ? resBody
          : [];
      const mapped = list.map((item) => mapServiceFromApi(item, DEFAULT_SERVICE_IMG)).filter(Boolean);
      setHaideeServices(mapped);
      return mapped;
    } catch (err) {
      const msg = err?.message || 'No se pudieron cargar los servicios desde el servidor.';
      setServicesError(msg);
      throw err;
    } finally {
      setServicesLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!USE_REMOTE_API) return null;
    if (!getAuthToken()) {
      clearLocalSession();
      return null;
    }

    try {
      const resBody = await api.auth.me();
      const rawUser = resBody?.usuario ?? resBody?.data ?? null;
      if (!rawUser) {
        clearLocalSession();
        return null;
      }
      return applyAuthenticatedUser(rawUser);
    } catch (err) {
      if (err?.status === 401 || err?.status === 404) {
        clearLocalSession();
      }
      throw err;
    }
  }, [applyAuthenticatedUser, clearLocalSession]);

  // Cargar servicios reales desde el backend al iniciar
  useEffect(() => {
    if (!USE_REMOTE_API) return;
    refreshServices().catch(() => {});
  }, [refreshServices]);

  // Validar e hidratar sesión real con GET /api/auth/me al iniciar
  useEffect(() => {
    if (!USE_REMOTE_API) {
      setAuthLoading(false);
      return;
    }
    if (!getAuthToken()) {
      // Si había sesión demo guardada sin JWT real, la limpiamos para evitar estados falsos
      if (
        localStorage.getItem(STORAGE_KEYS.HAIDEE_USER_EMAIL) ||
        localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION)
      ) {
        clearLocalSession();
      }
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    setAuthLoading(true);
    api.auth
      .me()
      .then((resBody) => {
        if (cancelled) return;
        const rawUser = resBody?.usuario ?? resBody?.data ?? null;
        if (rawUser) applyAuthenticatedUser(rawUser);
        else clearLocalSession();
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.status === 401 || err?.status === 404) {
          clearLocalSession();
        }
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applyAuthenticatedUser, clearLocalSession]);

  // Sync to localStorage
  useEffect(() => {
    if (USE_REMOTE_API) return;
    persistWithAlert(STORAGE_KEYS.HAIDEE_SERVICES, haideeServices);
  }, [haideeServices, persistWithAlert]);
  useEffect(() => {
    persistWithAlert(STORAGE_KEYS.HAIDEE_STAFF, haideeStaff);
  }, [haideeStaff, persistWithAlert]);
  useEffect(() => {
    persistWithAlert(STORAGE_KEYS.HAIDEE_APPOINTMENTS, haideeAppointments);
  }, [haideeAppointments, persistWithAlert]);
  useEffect(() => {
    persistWithAlert(STORAGE_KEYS.HAIDEE_SCHEDULE, haideeSchedule);
  }, [haideeSchedule, persistWithAlert]);
  useEffect(() => {
    persistWithAlert(STORAGE_KEYS.HAIDEE_WEEKLY_DAYS, haideeWeeklyDays);
  }, [haideeWeeklyDays, persistWithAlert]);
  useEffect(() => {
    persistWithAlert(STORAGE_KEYS.HAIDEE_PAYMENTS, haideePayments);
  }, [haideePayments, persistWithAlert]);
  useEffect(() => {
    persistWithAlert(STORAGE_KEYS.HAIDEE_CLIENTS, haideeClients);
  }, [haideeClients, persistWithAlert]);

  // Cross-tab localStorage sync
  useEffect(() => {
    const onStorage = (e) => {
      if (!e.key) return;
      switch (e.key) {
        case STORAGE_KEYS.HAIDEE_SERVICES:
          if (!USE_REMOTE_API) {
            setHaideeServices(hydrateHaideeServices());
          }
          break;
        case STORAGE_KEYS.HAIDEE_STAFF:
          setHaideeStaff(hydrateHaideeStaff());
          break;
        case STORAGE_KEYS.HAIDEE_APPOINTMENTS:
          setHaideeAppointments(loadArray(STORAGE_KEYS.HAIDEE_APPOINTMENTS, DEFAULT_APPOINTMENTS));
          break;
        case STORAGE_KEYS.HAIDEE_SCHEDULE:
          setHaideeSchedule(loadJson(STORAGE_KEYS.HAIDEE_SCHEDULE, DEFAULT_SCHEDULE_CONFIG));
          break;
        case STORAGE_KEYS.HAIDEE_WEEKLY_DAYS:
          setHaideeWeeklyDays(loadArray(STORAGE_KEYS.HAIDEE_WEEKLY_DAYS, DEFAULT_WEEKLY_DAYS));
          break;
        case STORAGE_KEYS.HAIDEE_PAYMENTS:
          setHaideePayments(loadArray(STORAGE_KEYS.HAIDEE_PAYMENTS, DEFAULT_MANUAL_PAYMENTS));
          break;
        case STORAGE_KEYS.HAIDEE_CLIENTS:
          setHaideeClients(loadArray(STORAGE_KEYS.HAIDEE_CLIENTS, DEFAULT_HAIDEE_CLIENTS));
          break;
        case STORAGE_KEYS.ADMIN_SESSION:
          setAdminSession(loadJson(STORAGE_KEYS.ADMIN_SESSION, null));
          break;
        default:
          break;
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Auth helpers
  const loginHaideeClient = useCallback((client) => {
    const normalized = normalizeUser(client) || client;
    localStorage.setItem(STORAGE_KEYS.HAIDEE_USER_EMAIL, normalized.email);
    localStorage.setItem(STORAGE_KEYS.HAIDEE_USER_NAME, normalized.name);
    setHaideeUser(normalized);
  }, []);

  const logoutHaideeClient = useCallback(async () => {
    if (USE_REMOTE_API) {
      try {
        await api.auth.logout();
      } catch {
        // api.auth.logout() igualmente limpia el token en finally
      }
    }
    clearLocalSession();
  }, [clearLocalSession]);

  const loginAdmin = useCallback((session) => {
    const normalized = normalizeUser(session);
    const merged = {
      ...(normalized || {}),
      ...session,
      user: session.user || session.email || normalized?.email || '',
      email: session.email || session.user || normalized?.email || '',
      name: session.name || normalized?.name || session.user || ''
    };
    saveJson(STORAGE_KEYS.ADMIN_SESSION, merged);
    setAdminSession(merged);
    if (merged.email) {
      localStorage.setItem(STORAGE_KEYS.HAIDEE_USER_EMAIL, merged.email);
      localStorage.setItem(STORAGE_KEYS.HAIDEE_USER_NAME, merged.name);
      setHaideeUser(merged);
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    if (USE_REMOTE_API) {
      try {
        await api.auth.logout();
      } catch {
        // api.auth.logout() igualmente limpia el token en finally
      }
    }
    clearLocalSession();
  }, [clearLocalSession]);

  const value = {
    haideeServices,
    setHaideeServices,
    servicesLoading,
    servicesError,
    refreshServices,
    authLoading,
    refreshProfile,
    haideeStaff,
    setHaideeStaff,
    haideeAppointments,
    setHaideeAppointments,
    haideeSchedule,
    setHaideeSchedule,
    haideeWeeklyDays,
    setHaideeWeeklyDays,
    haideePayments,
    setHaideePayments,
    haideeClients,
    setHaideeClients,
    haideeUser,
    loginHaideeClient,
    logoutHaideeClient,
    adminSession,
    loginAdmin,
    logoutAdmin
  };

  return <HaideeDataContext.Provider value={value}>{children}</HaideeDataContext.Provider>;
}

export function useHaideeData() {
  const ctx = useContext(HaideeDataContext);
  if (!ctx) throw new Error('useHaideeData debe usarse dentro de HaideeDataProvider');
  return ctx;
}

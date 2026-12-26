import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHaideeData } from '../../context/HaideeDataContext';
import { ADMIN_ACCOUNTS } from '../../data/auth';
import { api, getAuthToken, setAuthToken, USE_REMOTE_API } from '../../services/api';
import HaideeCitasTab from './admin/HaideeCitasTab';
import HaideeHorariosTab from './admin/HaideeHorariosTab';
import HaideePagosTab from './admin/HaideePagosTab';
import HaideeResumenTab from './admin/HaideeResumenTab';
import HaideeServiciosTab from './admin/HaideeServiciosTab';

const ADMIN_TABS = [
  { key: 'resumen', label: 'Estadísticas y Resumen', icon: 'fa-solid fa-chart-line' },
  { key: 'citas', label: 'Notificaciones y Citas', icon: 'fa-solid fa-calendar-check' },
  { key: 'servicios', label: 'Editar Servicios', icon: 'fa-solid fa-wand-magic-sparkles' },
  { key: 'horarios', label: 'Editar Horarios', icon: 'fa-solid fa-clock' },
  { key: 'pagos', label: 'Pago Manual y Caja', icon: 'fa-solid fa-cash-register' }
];

const HAIDEE_ADMIN = ADMIN_ACCOUNTS.find((a) => a.role === 'ADMIN_HAIDEE');

export default function HaideeAdminPage() {
  const { adminSession, authLoading, loginAdmin, logoutAdmin, haideeAppointments } =
    useHaideeData();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('resumen');
  const [period, setPeriod] = useState('semana');
  const [preselectedApptId, setPreselectedApptId] = useState('');

  const [userInput, setUserInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const hasValidRole =
    adminSession &&
    (adminSession.role === 'ADMIN_HAIDEE' || adminSession.role === 'TRAB_HAIDEE');
  const isAuthorized = USE_REMOTE_API ? Boolean(hasValidRole && getAuthToken()) : Boolean(hasValidRole);

  const handleGateLogin = async (e) => {
    e.preventDefault();
    const u = userInput.trim().toLowerCase();
    const p = passInput.trim();

    if (!u || !p) {
      setAuthError('Ingresa tu correo y contraseña.');
      return;
    }

    if (!USE_REMOTE_API) {
      if (
        HAIDEE_ADMIN &&
        (u === HAIDEE_ADMIN.user || u === HAIDEE_ADMIN.altUser) &&
        p === HAIDEE_ADMIN.pass
      ) {
        setAuthError('');
        loginAdmin({
          user: HAIDEE_ADMIN.user,
          role: HAIDEE_ADMIN.role,
          backendRole: 'ROL-ADMIN',
          name: HAIDEE_ADMIN.name,
          loggedAt: new Date().toISOString()
        });
        return;
      }
      setAuthError('Usuario o contraseña incorrectos.');
      return;
    }

    setAuthSubmitting(true);
    setAuthError('');
    try {
      const data = await api.auth.login({ correo: u, password: p });
      const usuario = data?.usuario;
      const rol = usuario?.rol;

      if (rol !== 'ROL-ADMIN' && rol !== 'ROL-TRAB') {
        setAuthToken(null);
        setAuthError('Esta cuenta no tiene permisos de administrador o trabajador.');
        return;
      }

      loginAdmin({
        ...usuario,
        id: usuario.sub,
        user: usuario.correo,
        email: usuario.correo,
        role: rol === 'ROL-ADMIN' ? 'ADMIN_HAIDEE' : 'TRAB_HAIDEE',
        backendRole: rol,
        name: `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || usuario.correo,
        loggedAt: new Date().toISOString()
      });
    } catch (err) {
      setAuthError(err?.message || 'Credenciales incorrectas o error de conexión.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="theme-salon-admin">
        <div className="admin-auth-gate">
          <div className="auth-card">
            <p className="auth-desc" style={{ margin: 0 }}>
              Verificando sesión...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="theme-salon-admin">
        <div className="admin-auth-gate">
          <div className="auth-card">
            <div className="auth-badge-icon">
              <i className="fa-solid fa-scissors" />
            </div>
            <h2>Acceso Administrativo</h2>
            <p className="auth-desc">
              Peluquería y Barbería — Gestión de Citas, Servicios y Caja
            </p>

            <form onSubmit={handleGateLogin}>
              <div className="input-group">
                <label htmlFor="adminUser">{USE_REMOTE_API ? 'Correo electrónico' : 'Usuario'}</label>
                <input
                  type={USE_REMOTE_API ? 'email' : 'text'}
                  id="adminUser"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder={USE_REMOTE_API ? 'admin@ejemplo.com' : 'Ingresa tu usuario'}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="adminPass">Contraseña</label>
                <input
                  type="password"
                  id="adminPass"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                  required
                />
              </div>

              <p className="auth-error">{authError}</p>

              <button type="submit" className="primary-btn auth-submit" disabled={authSubmitting}>
                <i className="fa-solid fa-right-from-bracket" />{' '}
                {authSubmitting ? 'Verificando...' : 'Ingresar al Panel'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const newAppointmentsCount = haideeAppointments.filter(
    (a) => a.isNewNotif || a.status === 'Nueva'
  ).length;

  const switchTab = (tabKey) => {
    setActiveTab(tabKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="theme-salon-admin">
      <header className="admin-header">
        <div className="brand-logo">
          <div className="brand-icon-circle">
            <i className="fa-solid fa-scissors" />
          </div>
          <div className="brand-text">
            <span className="brand-title">Peluquería &amp; Barbería</span>
            <span className="brand-sub">ÁREA ADMINISTRATIVA</span>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn notif-btn"
            onClick={() => switchTab('citas')}
            title="Ver notificaciones de citas"
          >
            <i className="fa-regular fa-bell" />
            <span>Citas Nuevas</span>
            <span className="badge-count">{newAppointmentsCount}</span>
          </button>

          <div className="period-filter">
            <i className="fa-regular fa-calendar" />
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="hoy">Hoy</option>
              <option value="semana">Esta Semana</option>
              <option value="mes">Este Mes</option>
            </select>
          </div>

          <button
            type="button"
            className="icon-btn"
            disabled={loggingOut}
            onClick={async () => {
              setLoggingOut(true);
              try {
                await logoutAdmin();
              } finally {
                setLoggingOut(false);
                navigate('/');
              }
            }}
            title="Cerrar sesión"
          >
            <i className="fa-solid fa-right-from-bracket" />
            <span>{loggingOut ? 'Saliendo...' : 'Salir'}</span>
          </button>
        </div>
      </header>

      <main className="container">
        <nav className="admin-nav-tabs" aria-label="Módulos de peluquería">
          {ADMIN_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={`admin-tab-btn ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => switchTab(t.key)}
            >
              <i className={t.icon} /> {t.label}
            </button>
          ))}
        </nav>

        {activeTab === 'resumen' && (
          <HaideeResumenTab period={period} onSwitchTab={switchTab} />
        )}
        {activeTab === 'citas' && (
          <HaideeCitasTab
            onGoToPayment={(apptId) => {
              setPreselectedApptId(apptId);
              switchTab('pagos');
            }}
          />
        )}
        {activeTab === 'servicios' && <HaideeServiciosTab />}
        {activeTab === 'horarios' && <HaideeHorariosTab />}
        {activeTab === 'pagos' && (
          <HaideePagosTab
            preselectedAppointmentId={preselectedApptId}
            onClearPreselected={() => setPreselectedApptId('')}
          />
        )}
      </main>

      <footer className="main-footer">
        <div className="container footer-compact">
          <span>
            <strong>Peluquería y Barbería</strong> — Panel Administrativo
          </span>
          <span>Cordero, Municipio Andrés Bello, Táchira</span>
        </div>
      </footer>
    </div>
  );
}

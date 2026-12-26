import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useHaideeData } from '../../context/HaideeDataContext';
import { ESTADO_LABELS, getAuthToken, ROLE_LABELS, USE_REMOTE_API } from '../../services/api';
import { formatCOP, formatUSD, formatVES } from '../../utils/currency';

export default function HaideeProfilePage() {
  const {
    haideeUser,
    haideeClients,
    haideeAppointments,
    authLoading,
    refreshProfile,
    logoutHaideeClient
  } = useHaideeData();
  const navigate = useNavigate();

  const [profileLoading, setProfileLoading] = useState(USE_REMOTE_API);
  const [profileError, setProfileError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (USE_REMOTE_API && !getAuthToken()) {
      navigate('/login?modo=login', { replace: true });
      return;
    }
    if (!USE_REMOTE_API && !haideeUser?.email) {
      navigate('/login?modo=login', { replace: true });
    }
  }, [authLoading, haideeUser?.email, navigate]);

  useEffect(() => {
    if (!USE_REMOTE_API || !getAuthToken()) {
      setProfileLoading(false);
      return;
    }

    let cancelled = false;
    setProfileLoading(true);
    setProfileError('');
    refreshProfile()
      .then((user) => {
        if (!cancelled && !user) {
          navigate('/login?modo=login', { replace: true });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.status === 401) {
          navigate('/login?modo=login', { replace: true });
          return;
        }
        setProfileError(err?.message || 'No se pudo cargar tu perfil desde el servidor.');
      })
      .finally(() => {
        if (!cancelled) setProfileLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate, refreshProfile]);

  const matchedClient = useMemo(() => {
    if (!haideeUser?.email) return null;
    return (
      haideeClients.find((c) => (c.email || '').toLowerCase() === haideeUser.email.toLowerCase()) ||
      null
    );
  }, [haideeClients, haideeUser]);

  const fullName =
    haideeUser?.name || matchedClient?.name || haideeUser?.email?.split('@')[0] || 'Cliente';
  const phone = haideeUser?.phone || matchedClient?.phone || 'No registrado';
  const cedula = haideeUser?.cedula || 'No registrada';
  const roleLabel =
    haideeUser?.rolLabel || ROLE_LABELS[haideeUser?.rol] || haideeUser?.rol || 'Cliente';
  const estadoLabel =
    haideeUser?.estadoLabel || ESTADO_LABELS[haideeUser?.estado] || haideeUser?.estado || '';
  const lastLoginText = haideeUser?.lastLoginAt
    ? new Date(haideeUser.lastLoginAt).toLocaleString('es-VE')
    : '';

  const userRecords = useMemo(() => {
    if (!haideeUser?.email) return [];
    const normEmail = haideeUser.email.toLowerCase();
    const normName = fullName.toLowerCase();
    return haideeAppointments.filter((item) => {
      if (!item) return false;
      const clientField = (item.client || item.clientEmail || item.email || '').toLowerCase().trim();
      const nameField = (item.clientName || '').toLowerCase().trim();
      return (
        clientField === normEmail ||
        (normName && (clientField === normName || nameField === normName))
      );
    });
  }, [haideeAppointments, haideeUser, fullName]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutHaideeClient();
    } finally {
      setLoggingOut(false);
      navigate('/');
    }
  };

  if (authLoading || (profileLoading && !haideeUser?.email)) {
    return (
      <div className="theme-haidee-profile">
        <main className="profile-container">
          <section className="profile-card">
            <p className="profile-subtext" style={{ textAlign: 'center', margin: '24px 0' }}>
              Cargando perfil...
            </p>
          </section>
        </main>
      </div>
    );
  }

  if (!haideeUser?.email) return null;

  return (
    <div className="theme-haidee-profile">
      <header className="profile-header">
        <Link to="/" className="brand-link">
          <img
            src="/assets/logo-peluqueria.jpeg"
            alt="Logo Peluquería y Barbería Haidee"
            className="brand-img"
          />
          <div>
            <span className="brand-title">Peluquería y Barbería Haidee</span>
            <small className="brand-sub">MI CUENTA</small>
          </div>
        </Link>

        <Link to="/" className="header-back-btn">
          <i className="fa-solid fa-scissors" />
          <span>Barbería</span>
        </Link>
      </header>

      <main className="profile-container">
        <section className="profile-card">
          <div className="profile-identity">
            <div className="avatar-circle">
              <i className="fa-regular fa-user" />
            </div>
            <div>
              <h1>{fullName}</h1>
              <p className="profile-subtext">{haideeUser.email}</p>
            </div>
          </div>

          {profileError && (
            <p style={{ color: '#be123c', fontSize: '0.9rem', marginBottom: 12 }} role="alert">
              {profileError}
            </p>
          )}

          <div className="data-panel">
            <div className="data-row">
              <span>
                <i className="fa-solid fa-id-card" /> Cédula
              </span>
              <strong>{cedula}</strong>
            </div>
            <div className="data-row">
              <span>
                <i className="fa-solid fa-phone" /> Teléfono / WhatsApp
              </span>
              <strong>{phone}</strong>
            </div>
            <div className="data-row">
              <span>
                <i className="fa-solid fa-id-badge" /> Rol
              </span>
              <strong>{roleLabel}</strong>
            </div>
            {estadoLabel && (
              <div className="data-row">
                <span>
                  <i className="fa-solid fa-circle-check" /> Estado
                </span>
                <strong>{estadoLabel}</strong>
              </div>
            )}
            {lastLoginText && (
              <div className="data-row">
                <span>
                  <i className="fa-regular fa-clock" /> Último acceso
                </span>
                <strong>{lastLoginText}</strong>
              </div>
            )}
          </div>

          <div className="orders-block">
            <div className="orders-header">
              <h2>
                <i className="fa-solid fa-calendar-check" /> Mis Citas y Servicios
              </h2>
              <span className="orders-badge">{userRecords.length}</span>
            </div>

            <div className="orders-list">
              {userRecords.length === 0 ? (
                <div className="empty-orders">
                  Todavía no tienes citas o servicios registrados con esta cuenta en Peluquería y
                  Barbería Haidee.
                </div>
              ) : (
                userRecords.map((rec) => {
                  const usdVal = Number(
                    rec.price ?? rec.amountPaidNowUSD ?? rec.subtotalUSD ?? rec.priceUSD ?? 0
                  );
                  const scheduleInfo = [rec.date, rec.time].filter(Boolean).join(' · ');

                  return (
                    <article className="order-box" key={rec.id}>
                      <div className="order-top">
                        <span className="order-code">
                          {rec.id || 'CITA'}
                          {scheduleInfo ? ` · ${scheduleInfo}` : ''}
                        </span>
                        <span className="order-status">{rec.status || 'Programada'}</span>
                      </div>
                      <p className="order-detail">
                        {rec.service || rec.serviceName || rec.items || 'Servicio de salón'}
                      </p>
                      <p className="order-cost">
                        <strong>Servicio:</strong> {formatUSD(usdVal)} · {formatVES(usdVal)} ·{' '}
                        {formatCOP(usdVal)}
                        {rec.phone && (
                          <>
                            {' '}
                            · <span>Tel: {rec.phone}</span>
                          </>
                        )}
                      </p>
                    </article>
                  );
                })
              )}
            </div>
          </div>

          <div className="profile-footer-actions">
            <Link to="/" className="btn-outline">
              <i className="fa-solid fa-arrow-left" /> Volver al salón
            </Link>
            {(haideeUser.rol === 'ROL-ADMIN' || haideeUser.rol === 'ROL-TRAB') && (
              <Link to="/admin" className="btn-outline">
                <i className="fa-solid fa-shield-halved" /> Panel Admin
              </Link>
            )}
            <button
              type="button"
              className="btn-primary"
              disabled={loggingOut}
              onClick={handleLogout}
            >
              <i className="fa-solid fa-right-from-bracket" />{' '}
              {loggingOut ? 'Cerrando...' : 'Cerrar sesión'}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

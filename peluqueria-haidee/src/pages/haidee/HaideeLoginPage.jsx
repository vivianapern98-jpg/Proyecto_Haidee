import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { GABYS_URL } from '../../config/links';
import { useHaideeData } from '../../context/HaideeDataContext';
import { loginApi, registerApi, setAuthToken } from '../../services/api';

export default function HaideeLoginPage() {
  const { loginHaideeClient, loginAdmin } = useHaideeData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState(searchParams.get('modo') === 'register' ? 'register' : 'login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const [regCedula, setRegCedula] = useState('');
  const [regName, setRegName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', isError: true });

  const switchTab = (next) => {
    setTab(next);
    setMessage({ text: '', isError: true });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const idClean = identifier.trim().toLowerCase();
    const passClean = password.trim();

    if (!idClean || !passClean) {
      setMessage({ text: 'Completa tu correo y contraseña.', isError: true });
      return;
    }

    setLoading(true);
    setMessage({ text: '', isError: false });

    try {
      const data = await loginApi(idClean, passClean);
      const usuario = data?.usuario;
      const rol = usuario?.rol;

      if (rol === 'ROL-ADMIN' || rol === 'ROL-TRAB') {
        loginAdmin({
          ...usuario,
          id: usuario.sub,
          role: rol === 'ROL-ADMIN' ? 'ADMIN_HAIDEE' : 'TRAB_HAIDEE',
          backendRole: rol,
          name: `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || usuario.correo,
          user: usuario.correo,
          email: usuario.correo,
          loggedAt: new Date().toISOString()
        });

        setMessage({
          text:
            rol === 'ROL-ADMIN'
              ? 'Acceso administrativo verificado. Abriendo panel...'
              : 'Acceso de trabajador verificado. Abriendo panel...',
          isError: false
        });
        setTimeout(() => navigate('/admin'), 450);
        return;
      }

      // Cliente (ROL-CLIENT)
      loginHaideeClient({
        ...usuario,
        id: usuario.sub,
        name: `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || usuario.correo,
        email: usuario.correo,
        phone: usuario.telefono || '',
        rol
      });

      setMessage({
        text: `¡Bienvenido/a, ${usuario.nombre || usuario.correo}! Entrando a Peluquería y Barbería Haidee...`,
        isError: false
      });
      setTimeout(() => navigate('/'), 450);
    } catch (err) {
      setMessage({
        text: err?.message || 'Credenciales incorrectas o error de conexión con el servidor.',
        isError: true
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const cedula = regCedula.trim();
    const nombre = regName.trim();
    const apellido = regLastName.trim();
    const telefono = regPhone.trim();
    const correo = regEmail.trim().toLowerCase();
    const pass = regPassword.trim();

    if (!cedula || !nombre || !apellido || !correo || !pass) {
      setMessage({ text: 'Completa todos los campos obligatorios.', isError: true });
      return;
    }

    setLoading(true);
    setMessage({ text: '', isError: false });

    try {
      await registerApi({
        cedula,
        nombre,
        apellido,
        correo,
        password: pass,
        telefono: telefono || undefined
      });
      // Mantiene el flujo explícito de iniciar sesión después de registrarse
      setAuthToken(null);

      setMessage({
        text: `¡Cuenta creada para ${nombre}! Ahora inicia sesión con tu correo y contraseña.`,
        isError: false
      });
      setIdentifier(correo);
      setPassword('');
      setRegPassword('');
      setTab('login');
    } catch (err) {
      setMessage({
        text: err?.message || 'No se pudo crear la cuenta. Verifica los datos e inténtalo de nuevo.',
        isError: true
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="theme-haidee-auth">
      <main className="auth-wrapper">
        <section className="auth-card">
          <Link to="/" className="back-store-link">
            <i className="fa-solid fa-arrow-left" /> Volver a Peluquería y Barbería Haidee
          </Link>

          <div className="auth-brand">
            <img
              src="/assets/logo-peluqueria.jpeg"
              alt="Logo Peluquería y Barbería Haidee"
              className="auth-logo"
            />
            <h1>Peluquería y Barbería Haidee</h1>
            <p>Acceso de Clientes, Trabajadores y Administración</p>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
              onClick={() => switchTab('login')}
              disabled={loading}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
              onClick={() => switchTab('register')}
              disabled={loading}
            >
              Crear Cuenta
            </button>
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin} autoComplete="on">
              <div className="input-group">
                <label htmlFor="loginIdentifier">Correo electrónico</label>
                <input
                  type="email"
                  id="loginIdentifier"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="ejemplo@correo.com"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="loginPassword">Contraseña</label>
                <input
                  type="password"
                  id="loginPassword"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  required
                />
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                <i className="fa-solid fa-right-to-bracket" />{' '}
                {loading ? 'Ingresando...' : 'Ingresar'}
              </button>

              <p className="auth-switch-hint">
                ¿Aún no tienes cuenta?{' '}
                <button type="button" className="link-btn" onClick={() => switchTab('register')}>
                  Regístrate aquí
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} autoComplete="on">
              <div className="input-group">
                <label htmlFor="regCedula">Cédula</label>
                <input
                  type="text"
                  id="regCedula"
                  value={regCedula}
                  onChange={(e) => setRegCedula(e.target.value)}
                  placeholder="Ej. V-12345678"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="regName">Nombre</label>
                <input
                  type="text"
                  id="regName"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Tu nombre"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="regLastName">Apellido</label>
                <input
                  type="text"
                  id="regLastName"
                  value={regLastName}
                  onChange={(e) => setRegLastName(e.target.value)}
                  placeholder="Tu apellido"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="regPhone">Teléfono / WhatsApp (opcional)</label>
                <input
                  type="tel"
                  id="regPhone"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="Ej. 0414-0000000"
                />
              </div>

              <div className="input-group">
                <label htmlFor="regEmail">Correo electrónico</label>
                <input
                  type="email"
                  id="regEmail"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="tucorreo@ejemplo.com"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="regPassword">Contraseña</label>
                <input
                  type="password"
                  id="regPassword"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Crea una contraseña"
                  minLength={6}
                  required
                />
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                <i className="fa-solid fa-user-plus" />{' '}
                {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
              </button>

              <p className="auth-switch-hint">
                ¿Ya tienes cuenta?{' '}
                <button type="button" className="link-btn" onClick={() => switchTab('login')}>
                  Inicia sesión
                </button>
              </p>
            </form>
          )}

          <p
            className="auth-message"
            style={{ color: message.isError ? '#be123c' : '#1d4ed8' }}
            role="alert"
          >
            {message.text}
          </p>

          <div className="auth-footer-links">
            {GABYS_URL && <a href={GABYS_URL}>Ir a Gaby&apos;s Shop</a>}
            <Link to="/admin">Panel Admin</Link>
          </div>
        </section>
      </main>
    </div>
  );
}

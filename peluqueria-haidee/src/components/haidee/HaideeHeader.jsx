import { Link, useNavigate } from 'react-router-dom';
import { GABYS_URL } from '../../config/links';
import { useHaideeData } from '../../context/HaideeDataContext';

export default function HaideeHeader({ searchTerm, onSearchChange, onSearchSubmit }) {
  const { haideeUser } = useHaideeData();
  const navigate = useNavigate();

  const userLabel = haideeUser
    ? haideeUser.name
      ? haideeUser.name.split(' ')[0]
      : haideeUser.email.split('@')[0]
    : 'Login';

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onSearchSubmit?.();
    }
  };

  return (
    <header className="main-header">
      <div className="brand-logo" onClick={() => navigate('/')}>
        <img
          src="/assets/logo-peluqueria.jpeg"
          alt="Logo Peluquería y Barbería Haidee"
          className="brand-logo-img"
        />
        <div className="brand-text">
          <span className="brand-title">Peluquería y Barbería</span>
          <span className="brand-sub">HAIDEE</span>
        </div>
      </div>

      <div className="search-bar">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange?.(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Buscar cortes, barba, secado..."
          aria-label="Buscar servicio"
        />
        <button type="button" onClick={() => onSearchSubmit?.()} aria-label="Buscar servicio">
          <i className="fa-solid fa-magnifying-glass" />
        </button>
      </div>

      <div className="header-actions">
        <Link
          to={haideeUser ? '/perfil' : '/login?modo=login'}
          className="icon-btn"
          title="Cuenta y Perfil"
        >
          <i className="fa-regular fa-user" />
          <span className="action-label">{userLabel}</span>
        </Link>

        <Link to="/agendar" className="icon-btn" title="Agendar Cita">
          <i className="fa-regular fa-calendar-check" />
          <span className="action-label">Citas</span>
        </Link>

        {GABYS_URL && (
          <a href={GABYS_URL} className="switch-business-btn" title="Ir a Gaby's Shop">
            <i
              className="fa-solid fa-bag-shopping"
              aria-hidden="true"
              style={{ fontSize: '1.15rem', width: '28px', textAlign: 'center' }}
            />
            <div>
              <small>Ir a</small>
              <strong>Gaby&apos;s Shop</strong>
            </div>
          </a>
        )}
      </div>
    </header>
  );
}

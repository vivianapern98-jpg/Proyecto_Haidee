import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HaideeFooter from '../../components/haidee/HaideeFooter';
import HaideeHeader from '../../components/haidee/HaideeHeader';
import { useHaideeData } from '../../context/HaideeDataContext';
import { DEFAULT_SERVICE_IMG } from '../../data/haideeData';
import { USE_REMOTE_API } from '../../services/api';
import { STORAGE_KEYS } from '../../utils/storage';

export default function HaideeHomePage() {
  const { haideeServices, servicesLoading, servicesError, refreshServices } = useHaideeData();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_BUSINESS, 'PELUQUERIA_HAIDEE');
  }, []);

  // Consulta al backend GET /api/servicios?q=... con pequeño debounce
  useEffect(() => {
    if (!USE_REMOTE_API) return;
    const timer = setTimeout(() => {
      refreshServices(searchTerm).catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [refreshServices, searchTerm]);

  const visibleServices = USE_REMOTE_API
    ? haideeServices.filter((s) => s.active !== false)
    : haideeServices.filter((s) => {
        const clean = searchTerm.toLowerCase().trim();
        if (!clean) return true;
        return (
          (s.name || '').toLowerCase().includes(clean) ||
          (s.desc || '').toLowerCase().includes(clean) ||
          (s.category || '').toLowerCase().includes(clean)
        );
      });

  const openBooking = (serviceId) => {
    navigate(serviceId ? `/agendar?servicio=${encodeURIComponent(serviceId)}` : '/agendar');
  };

  return (
    <div className="theme-barber">
      <HaideeHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchSubmit={() => {
          if (USE_REMOTE_API) refreshServices(searchTerm).catch(() => {});
        }}
      />

      <main>
        <div className="container view-fade">
          <div className="barber-hero">
            <div className="hero-text">
              <span className="pill-tag">Estilo &amp; Cuidado Personal en Cordero</span>
              <h1>Peluquería y Barbería Haidee</h1>
              <p>
                Cortes clásicos y modernos, perfilado de barba, hidratación capilar y estilismo
                profesional. Agenda tu turno en línea sin esperas.
              </p>
              <button
                type="button"
                className="primary-btn"
                onClick={() => openBooking(visibleServices[0]?.id)}
              >
                <i className="fa-regular fa-calendar-check" /> Agendar Cita Ahora
              </button>
            </div>
            <div className="hero-media">
              <img
                src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=700&q=80"
                alt="Servicio Barbería Haidee"
              />
            </div>
          </div>

          <h2 className="section-heading">Nuestros Servicios</h2>
          <div className="services-list">
            {servicesError ? (
              <p style={{ color: '#be123c', gridColumn: '1 / -1' }} role="alert">
                {servicesError}
              </p>
            ) : servicesLoading && visibleServices.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
                Cargando servicios...
              </p>
            ) : visibleServices.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
                No encontramos servicios que coincidan con tu búsqueda.
              </p>
            ) : (
              visibleServices.map((srv) => (
                <div className="service-card" key={srv.id}>
                  <img src={srv.img || DEFAULT_SERVICE_IMG} alt={srv.name} />
                  <div className="service-info">
                    <h4>{srv.name}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {srv.desc || 'Servicio profesional en Peluquería y Barbería Haidee.'}
                    </p>
                    <div className="service-meta">
                      <span>
                        <i className="fa-regular fa-clock" /> {srv.duration} min
                      </span>
                      <span className="price-tag">${Number(srv.price).toFixed(2)}</span>
                    </div>
                    <button
                      type="button"
                      className="primary-btn"
                      style={{ marginTop: 'auto' }}
                      onClick={() => openBooking(srv.id)}
                    >
                      Apartar Cita
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <h2 className="section-heading">Galería de Procedimientos y Resultados</h2>
          <div className="procedures-grid">
            <div className="procedure-card">
              <img
                src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80"
                alt="Corte Fade"
              />
              <div className="proc-overlay">
                <i className="fa-solid fa-play-circle" />
                <span>Procedimiento: Degradado Mid Fade</span>
              </div>
            </div>
            <div className="procedure-card">
              <img
                src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80"
                alt="Estilismo y Peluquería"
              />
              <div className="proc-overlay">
                <i className="fa-solid fa-play-circle" />
                <span>Procedimiento: Hidratación y Secado</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <HaideeFooter />
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import HaideeFooter from '../../components/haidee/HaideeFooter';
import HaideeHeader from '../../components/haidee/HaideeHeader';
import { useHaideeData } from '../../context/HaideeDataContext';
import { useToast } from '../../context/ToastContext';
import {
  AVAILABLE_DAYS,
  AVAILABLE_HOURS,
  DEFAULT_SERVICE_IMG,
  STAFF_MEMBERS
} from '../../data/haideeData';
import { api, mapServiceFromApi, USE_REMOTE_API } from '../../services/api';
import { generateCode } from '../../utils/ids';

export default function HaideeBookingPage() {
  const {
    haideeServices,
    haideeUser,
    haideeClients,
    haideeSchedule,
    setHaideeAppointments
  } = useHaideeData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialServiceId = (searchParams.get('servicio') || '').trim();
  const [selectedServiceId, setSelectedServiceId] = useState(() => {
    if (initialServiceId) return initialServiceId;
    return haideeServices[0]?.id ? String(haideeServices[0].id) : '';
  });
  const [fetchedService, setFetchedService] = useState(null);

  const [selectedDay, setSelectedDay] = useState('Mar 23');
  const [selectedHour, setSelectedHour] = useState('10:30 AM');
  const [selectedStaff, setSelectedStaff] = useState(STAFF_MEMBERS[0].name);

  const matchedClient = useMemo(() => {
    if (!haideeUser?.email) return null;
    return (
      haideeClients.find((c) => (c.email || '').toLowerCase() === haideeUser.email.toLowerCase()) ||
      null
    );
  }, [haideeClients, haideeUser]);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (haideeUser || matchedClient) {
      setClientName((prev) => prev || haideeUser?.name || matchedClient?.name || '');
      setClientPhone((prev) => prev || haideeUser?.phone || matchedClient?.phone || '');
    }
  }, [haideeUser, matchedClient]);

  // Si la lista de servicios llegó asíncronamente del backend, selecciona el primero
  useEffect(() => {
    if (!selectedServiceId && haideeServices.length > 0) {
      setSelectedServiceId(String(haideeServices[0].id));
    }
  }, [haideeServices, selectedServiceId]);

  // Consulta detalle real en GET /api/servicios/:id
  useEffect(() => {
    if (!USE_REMOTE_API || !selectedServiceId) {
      setFetchedService(null);
      return;
    }

    let cancelled = false;
    api.services
      .getById(selectedServiceId)
      .then((resBody) => {
        if (cancelled) return;
        const raw = resBody?.data ?? resBody;
        setFetchedService(mapServiceFromApi(raw, DEFAULT_SERVICE_IMG));
      })
      .catch(() => {
        if (!cancelled) setFetchedService(null);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedServiceId]);

  const selectedService =
    (fetchedService && String(fetchedService.id) === String(selectedServiceId)
      ? fetchedService
      : null) ||
    haideeServices.find((s) => String(s.id) === String(selectedServiceId)) ||
    haideeServices[0];

  const handleSubmit = () => {
    const nameTrim = clientName.trim();
    const phoneTrim = clientPhone.trim();

    if (!nameTrim) {
      showToast('Por favor ingresa tu nombre para apartar la cita.', 'haidee');
      return;
    }
    if (!phoneTrim) {
      showToast('Por favor ingresa tu teléfono o WhatsApp de contacto.', 'haidee');
      return;
    }
    if (!selectedService) {
      showToast('Selecciona un servicio disponible.', 'haidee');
      return;
    }

    const ownerIdentifier = haideeUser?.email ? haideeUser.email.toLowerCase() : nameTrim;
    const newAppointment = {
      id: generateCode('CIT'),
      client: ownerIdentifier,
      clientEmail: haideeUser?.email || '',
      clientName: nameTrim,
      phone: phoneTrim,
      service: `${selectedService.name} (${selectedStaff})`,
      date: selectedDay,
      time: selectedHour,
      price: Number(selectedService.price || 0),
      paidAmount: 0,
      status: 'Nueva',
      isNewNotif: true,
      createdAt: new Date().toISOString()
    };

    setHaideeAppointments((prev) => [newAppointment, ...prev]);
    showToast(
      `Cita ${newAppointment.id} creada: ${selectedService.name} el ${selectedDay} a las ${selectedHour}.`,
      'haidee'
    );
    setTimeout(() => navigate('/'), 1200);
  };

  return (
    <div className="theme-barber">
      <HaideeHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchSubmit={() => navigate('/')}
      />

      <main>
        <div className="container view-fade">
          <Link to="/" className="back-link">
            <i className="fa-solid fa-arrow-left" /> Volver a servicios de Barbería
          </Link>

          <h2 className="page-title">Página de Apartado de Cita</h2>

          <div className="booking-grid">
            {selectedService && (
              <div className="card-box service-preview-card">
                <img
                  src={selectedService.img || DEFAULT_SERVICE_IMG}
                  alt={selectedService.name}
                />
                <div className="service-preview-info" style={{ flex: 1 }}>
                  <h3>{selectedService.name}</h3>
                  <span className="price-tag">${Number(selectedService.price).toFixed(2)}</span>
                  <p>
                    <i className="fa-regular fa-clock" /> Duración: {selectedService.duration} min
                  </p>
                  {haideeServices.length > 1 && (
                    <select
                      className="booking-service-select"
                      style={{ marginTop: 8 }}
                      value={String(selectedService.id)}
                      onChange={(e) => setSelectedServiceId(e.target.value)}
                      aria-label="Cambiar servicio"
                    >
                      {haideeServices.map((s) => (
                        <option key={s.id} value={String(s.id)}>
                          {s.name} — ${Number(s.price).toFixed(2)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            )}

            <div className="card-box">
              <h3>1. Días Disponibles</h3>
              <div className="days-grid">
                {AVAILABLE_DAYS.map((day) => (
                  <button
                    type="button"
                    key={day}
                    className={`day-slot ${selectedDay === day ? 'selected' : ''}`}
                    onClick={() => setSelectedDay(day)}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div className="card-box">
              <h3>2. Turno / Disponibilidad de Hora</h3>
              <p className="selected-date-label">Horarios disponibles para: {selectedDay}</p>
              <div className="hours-grid">
                {AVAILABLE_HOURS.map((hour) => (
                  <button
                    type="button"
                    key={hour}
                    className={`hour-slot ${selectedHour === hour ? 'selected' : ''}`}
                    onClick={() => setSelectedHour(hour)}
                  >
                    {hour}
                  </button>
                ))}
              </div>
            </div>

            <div className="card-box">
              <h3>3. Trabajador Disponible</h3>
              <div className="staff-list">
                {STAFF_MEMBERS.map((st) => (
                  <button
                    type="button"
                    key={st.id}
                    className={`staff-item ${selectedStaff === st.name ? 'selected' : ''}`}
                    onClick={() => setSelectedStaff(st.name)}
                  >
                    <i className="fa-solid fa-user-check" />
                    <div>
                      <strong>{st.name}</strong>
                      <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>{st.role}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="card-box booking-client-card">
              <h3>4. Tus Datos para la Cita</h3>
              <p className="selected-date-label">
                {haideeSchedule?.note
                  ? `${haideeSchedule.note} (${haideeSchedule.openTime || '08:30'} - ${haideeSchedule.closeTime || '19:00'})`
                  : 'Ingresa tu nombre y teléfono para confirmar la reserva.'}
              </p>
              <div className="booking-client-fields">
                <div className="auth-field">
                  <label htmlFor="bookingClientName">Nombre completo</label>
                  <input
                    type="text"
                    id="bookingClientName"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ej. Camila Ramírez"
                    required
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="bookingClientPhone">Teléfono / WhatsApp</label>
                  <input
                    type="tel"
                    id="bookingClientPhone"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Ej. 0414-0000000"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="booking-submit-bar">
            <button type="button" className="primary-btn large-btn" onClick={handleSubmit}>
              <i className="fa-solid fa-calendar-plus" /> Crear Cita
            </button>
          </div>
        </div>
      </main>

      <HaideeFooter />
    </div>
  );
}

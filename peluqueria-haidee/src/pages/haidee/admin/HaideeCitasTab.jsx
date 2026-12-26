import { useState } from 'react';
import { useHaideeData } from '../../../context/HaideeDataContext';
import { useToast } from '../../../context/ToastContext';

const APPT_FILTERS = ['Todas', 'Nueva', 'Confirmada', 'En atención', 'Completada'];

export default function HaideeCitasTab({ onGoToPayment }) {
  const { haideeAppointments, setHaideeAppointments } = useHaideeData();
  const { showToast } = useToast();
  const [filter, setFilter] = useState('Todas');

  const newNotifs = haideeAppointments.filter((a) => a.isNewNotif || a.status === 'Nueva');
  const rows =
    filter === 'Todas'
      ? haideeAppointments
      : haideeAppointments.filter((a) => a.status === filter);

  const markAllRead = () => {
    setHaideeAppointments((prev) => prev.map((a) => ({ ...a, isNewNotif: false })));
    showToast('Notificaciones marcadas como vistas', 'haidee');
  };

  const changeStatus = (id, nextStatus) => {
    setHaideeAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: nextStatus, isNewNotif: false } : a))
    );
    showToast(`Cita ${id} marcada como "${nextStatus}"`, 'haidee');
  };

  return (
    <section className="admin-section">
      <div className="dashboard-top">
        <div>
          <h1>Notificaciones y Gestión de Citas</h1>
          <p className="subtitle">
            Revisa las citas entrantes, confirma horarios, marca en atención o registra el cobro de
            la cita.
          </p>
        </div>
      </div>

      <div className="card-box">
        {newNotifs.length === 0 ? (
          <div className="notif-alert-box">
            <div>
              <strong>
                <i className="fa-regular fa-bell" /> Sin notificaciones de citas pendientes
              </strong>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Todas las citas entrantes han sido revisadas.
              </p>
            </div>
          </div>
        ) : (
          <div className="notif-alert-box">
            <div>
              <strong>
                <i className="fa-solid fa-bell" /> Tienes {newNotifs.length} notificación(es) de
                cita nueva
              </strong>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-main)', marginTop: 3 }}>
                {newNotifs
                  .map((c) => `${c.clientName || c.client} (${c.service} — ${c.time})`)
                  .join(' · ')}
              </p>
            </div>
            <button type="button" className="action-mini-btn" onClick={markAllRead}>
              Marcar alertas vistas
            </button>
          </div>
        )}
      </div>

      <div className="card-box">
        <div className="section-row">
          <h3>
            <i className="fa-solid fa-calendar-days" /> Agenda de Citas
          </h3>
          <div className="filter-pills">
            {APPT_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="cards-stack">
          {rows.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No hay citas en este estado.
            </p>
          ) : (
            rows.map((a) => {
              const remaining = Math.max(0, Number(a.price) - Number(a.paidAmount || 0));
              const badgeClass =
                a.status === 'Completada'
                  ? 'status-done'
                  : a.status === 'Confirmada' || a.status === 'En atención'
                    ? 'status-progress'
                    : 'status-pending';

              return (
                <div className="admin-item-card" key={a.id}>
                  <div>
                    <span className="pill-info">{a.id}</span>
                    <strong style={{ marginLeft: 6, color: 'var(--primary-dark)' }}>
                      {a.clientName || a.client}
                    </strong>
                    <span className={`badge-status ${badgeClass}`} style={{ marginLeft: 6 }}>
                      {a.status}
                    </span>
                    {a.isNewNotif && (
                      <span className="badge-status status-pending" style={{ marginLeft: 4 }}>
                        Nueva cita
                      </span>
                    )}
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      Servicio: <strong>{a.service}</strong> · {a.date} a las{' '}
                      <strong>{a.time}</strong> · Tel: {a.phone}
                    </div>
                    <div
                      style={{ fontSize: '0.82rem', color: 'var(--primary-dark)', marginTop: 2 }}
                    >
                      Total: ${Number(a.price).toFixed(2)} · Pagado: $
                      {Number(a.paidAmount || 0).toFixed(2)} · Pendiente:{' '}
                      <strong>${remaining.toFixed(2)}</strong>
                    </div>
                  </div>

                  <div className="admin-item-actions">
                    {a.status === 'Nueva' && (
                      <button
                        type="button"
                        className="action-mini-btn"
                        onClick={() => changeStatus(a.id, 'Confirmada')}
                      >
                        Confirmar
                      </button>
                    )}
                    {a.status !== 'En atención' && a.status !== 'Completada' && (
                      <button
                        type="button"
                        className="action-mini-btn"
                        onClick={() => changeStatus(a.id, 'En atención')}
                      >
                        En atención
                      </button>
                    )}
                    <button
                      type="button"
                      className="action-mini-btn"
                      onClick={() => onGoToPayment(a.id)}
                    >
                      Cobrar manual
                    </button>
                    {a.status !== 'Completada' && (
                      <button
                        type="button"
                        className="action-mini-btn"
                        onClick={() => changeStatus(a.id, 'Completada')}
                      >
                        Completar
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}

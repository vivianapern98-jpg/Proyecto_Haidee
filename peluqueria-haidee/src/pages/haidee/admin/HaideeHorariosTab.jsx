import { useState } from 'react';
import { useHaideeData } from '../../../context/HaideeDataContext';
import { useToast } from '../../../context/ToastContext';

export default function HaideeHorariosTab() {
  const { haideeSchedule, setHaideeSchedule, haideeWeeklyDays, setHaideeWeeklyDays } = useHaideeData();
  const { showToast } = useToast();

  const [openTime, setOpenTime] = useState(haideeSchedule.openTime || '08:30');
  const [closeTime, setCloseTime] = useState(haideeSchedule.closeTime || '19:00');
  const [breakStart, setBreakStart] = useState(haideeSchedule.breakStart || '12:30');
  const [breakEnd, setBreakEnd] = useState(haideeSchedule.breakEnd || '13:30');
  const [slotMinutes, setSlotMinutes] = useState(String(haideeSchedule.slotMinutes || 30));
  const [chairs, setChairs] = useState(String(haideeSchedule.chairs || 3));
  const [note, setNote] = useState(haideeSchedule.note || '');

  const handleSave = (e) => {
    e.preventDefault();
    const nextConfig = {
      openTime,
      closeTime,
      breakStart,
      breakEnd,
      slotMinutes: parseInt(slotMinutes, 10) || 30,
      chairs: parseInt(chairs, 10) || 1,
      note: note.trim()
    };

    setHaideeSchedule(nextConfig);
    setHaideeWeeklyDays((prev) =>
      prev.map((d) => (d.active ? { ...d, hours: `${openTime} - ${closeTime}` } : d))
    );
    showToast('Horarios y configuración actualizados', 'haidee');
  };

  const toggleDay = (dayName) => {
    setHaideeWeeklyDays((prev) =>
      prev.map((d) => {
        if (d.day !== dayName) return d;
        if (d.active) {
          showToast(`${dayName}: Cerrado`, 'haidee');
          return { ...d, prevHours: d.hours, active: false, hours: 'Cerrado' };
        }
        showToast(`${dayName}: Abierto`, 'haidee');
        return {
          ...d,
          active: true,
          hours: d.prevHours && d.prevHours !== 'Cerrado' ? d.prevHours : `${openTime} - ${closeTime}`
        };
      })
    );
  };

  return (
    <section className="admin-section">
      <div className="dashboard-top">
        <div>
          <h1>Editar Horarios de Atención</h1>
          <p className="subtitle">
            Configura los días laborales, horas de apertura/cierre, pausa de descanso e intervalo
            entre citas.
          </p>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card-box">
          <h3>
            <i className="fa-solid fa-sliders" /> Configuración General de Horario
          </h3>
          <form onSubmit={handleSave} className="admin-form">
            <div className="form-row-2">
              <div className="input-group">
                <label htmlFor="schedOpenTime">Hora de apertura</label>
                <input
                  type="time"
                  id="schedOpenTime"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="schedCloseTime">Hora de cierre</label>
                <input
                  type="time"
                  id="schedCloseTime"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="input-group">
                <label htmlFor="schedBreakStart">Inicio descanso / almuerzo</label>
                <input
                  type="time"
                  id="schedBreakStart"
                  value={breakStart}
                  onChange={(e) => setBreakStart(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="schedBreakEnd">Fin descanso / almuerzo</label>
                <input
                  type="time"
                  id="schedBreakEnd"
                  value={breakEnd}
                  onChange={(e) => setBreakEnd(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="input-group">
                <label htmlFor="schedSlotMinutes">Intervalo de turnos (min)</label>
                <input
                  type="number"
                  min="10"
                  step="5"
                  id="schedSlotMinutes"
                  value={slotMinutes}
                  onChange={(e) => setSlotMinutes(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="schedChairs">Sillas / puestos activos</label>
                <input
                  type="number"
                  min="1"
                  id="schedChairs"
                  value={chairs}
                  onChange={(e) => setChairs(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="schedNote">Aviso de horario para clientes</label>
              <input
                type="text"
                id="schedNote"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ej. Citas de coloración se agendan antes de las 3:00 PM"
              />
            </div>

            <button type="submit" className="primary-btn full-width">
              <i className="fa-solid fa-check" /> Guardar Configuración de Horarios
            </button>
          </form>
        </div>

        <div className="card-box">
          <h3>
            <i className="fa-solid fa-calendar-week" /> Días de la Semana
          </h3>
          <p className="hint">Activa o desactiva días y ajusta horas específicas si lo requieres.</p>
          <div className="cards-stack">
            {haideeWeeklyDays.map((d) => (
              <div className="admin-item-card" key={d.day}>
                <div>
                  <strong>{d.day}</strong>
                  <span
                    className={`badge-status ${d.active ? 'status-done' : 'status-pending'}`}
                    style={{ marginLeft: 8 }}
                  >
                    {d.active ? 'Abierto' : 'Cerrado'}
                  </span>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
                    Horario: <strong>{d.hours}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="action-mini-btn"
                  onClick={() => toggleDay(d.day)}
                >
                  {d.active ? 'Marcar Cerrado' : 'Activar Día'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

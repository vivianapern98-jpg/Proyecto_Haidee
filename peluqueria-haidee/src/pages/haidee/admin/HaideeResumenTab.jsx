import { useState } from 'react';
import { useHaideeData } from '../../../context/HaideeDataContext';
import { useToast } from '../../../context/ToastContext';
import { SALON_STATS_BY_PERIOD, SERVICE_DEMAND_DATA } from '../../../data/haideeData';
import { exportHaideeReportPDF } from '../../../utils/pdfReports';

const STATUS_FILTERS = ['Todas', 'Nueva', 'Confirmada', 'Completada'];

export default function HaideeResumenTab({ period, onSwitchTab }) {
  const { haideeAppointments, haideePayments } = useHaideeData();
  const { showToast } = useToast();
  const [filter, setFilter] = useState('Todas');

  const data = SALON_STATS_BY_PERIOD[period] || SALON_STATS_BY_PERIOD.semana;

  const newCount = haideeAppointments.filter((a) => a.status === 'Nueva').length;
  const confCount = haideeAppointments.filter((a) => a.status === 'Confirmada').length;
  const attCount = haideeAppointments.filter((a) => a.status === 'En atención').length;
  const doneCount = haideeAppointments.filter((a) => a.status === 'Completada').length;

  const dynamicSummary = [
    { title: 'Nuevas (Notificación)', count: newCount, desc: 'Citas por revisar o confirmar' },
    { title: 'Confirmadas', count: confCount, desc: 'Listas para su hora de atención' },
    { title: 'En Atención', count: attCount, desc: 'Clientes siendo atendidos ahora' },
    { title: 'Completadas', count: doneCount, desc: 'Servicios finalizados' }
  ];

  const rows =
    filter === 'Todas'
      ? haideeAppointments
      : haideeAppointments.filter((a) => a.status === filter);

  const handleExport = async () => {
    try {
      const { filename, count } = await exportHaideeReportPDF({
        appointments: haideeAppointments,
        payments: haideePayments,
        periodKey: period,
        periodLabel: data.label
      });
      showToast(`Reporte PDF descargado: ${filename} (${count} cita/s en período)`, 'haidee');
    } catch (err) {
      showToast(`No se pudo generar el PDF: ${err.message}`, 'haidee');
    }
  };

  return (
    <section className="admin-section">
      <div className="dashboard-top">
        <div>
          <h1>Estadísticas de Peluquería y Barbería</h1>
          <p className="subtitle">
            Indicadores de citas, ocupación de sillas, tiempos de atención e ingresos por período.
          </p>
        </div>
        <button type="button" className="primary-btn" onClick={handleExport}>
          <i className="fa-solid fa-file-export" /> Exportar Reporte
        </button>
      </div>

      <section className="kpi-grid">
        {data.kpis.map((k) => (
          <article className="kpi-card" key={k.label}>
            <div className="kpi-top">
              <div className="kpi-icon">
                <i className={`fa-solid ${k.icon}`} />
              </div>
              <span className="kpi-trend">{k.trend}</span>
            </div>
            <div className="kpi-value">{k.value}</div>
            <div className="kpi-label">{k.label}</div>
          </article>
        ))}
      </section>

      <section className="card-box">
        <div className="section-row">
          <h3>
            <i className="fa-solid fa-diagram-project" /> Flujo Operativo de Atención
          </h3>
          <span className="pill-info">Haz clic en una etapa para ir a gestión</span>
        </div>
        <div className="process-grid">
          {data.stages.map((s) => (
            <article
              key={s.step}
              className="process-card clickable"
              onClick={() => onSwitchTab(s.tab)}
              title={`Ir a ${s.title}`}
            >
              <span className="process-step">{s.step}</span>
              <h4>{s.title}</h4>
              <div className="process-metric">{s.metric}</div>
              <p className="process-sub">{s.sub}</p>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${s.pct}%` }} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="two-col-grid">
        <div className="card-box">
          <h3>
            <i className="fa-solid fa-chart-bar" /> Demanda por Tipo de Servicio
          </h3>
          <p className="hint">Citas atendidas frente a capacidad programada</p>
          <div className="bars-list">
            {SERVICE_DEMAND_DATA.map((item) => {
              const pct = Math.round((item.done / item.total) * 100);
              return (
                <div key={item.name}>
                  <div className="bar-row-top">
                    <span>{item.name}</span>
                    <span>
                      {item.done} / {item.total} citas ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-box">
          <h3>
            <i className="fa-solid fa-circle-info" /> Estado de Citas y Cobros
          </h3>
          <p className="hint">Resumen operativo del salón</p>
          <div className="status-cards">
            {dynamicSummary.map((st) => (
              <div className="status-box" key={st.title}>
                <span>{st.title}</span>
                <strong>{st.count}</strong>
                <span>{st.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="card-box">
        <div className="section-row">
          <div>
            <h3>
              <i className="fa-solid fa-list-check" /> Agenda y Movimientos Recientes
            </h3>
            <p className="hint" style={{ margin: '2px 0 0' }}>
              Consulta rápida de citas programadas, en atención y cerradas.
            </p>
          </div>
          <div className="filter-pills">
            {STATUS_FILTERS.map((f) => (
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

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Cliente</th>
                <th>Servicio</th>
                <th>Fecha / Hora</th>
                <th>Monto</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const badgeClass =
                  a.status === 'Completada'
                    ? 'status-done'
                    : a.status === 'Confirmada' || a.status === 'En atención'
                      ? 'status-progress'
                      : 'status-pending';
                return (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.id}</strong>
                    </td>
                    <td>{a.clientName || a.client}</td>
                    <td>{a.service}</td>
                    <td>
                      {a.date} · {a.time}
                    </td>
                    <td>${Number(a.price).toFixed(2)}</td>
                    <td>
                      <span className={`badge-status ${badgeClass}`}>{a.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

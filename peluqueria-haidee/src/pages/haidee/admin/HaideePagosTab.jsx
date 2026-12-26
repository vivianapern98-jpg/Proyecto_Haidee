import { useEffect, useState } from 'react';
import { useHaideeData } from '../../../context/HaideeDataContext';
import { useToast } from '../../../context/ToastContext';
import { generateCode } from '../../../utils/ids';

export default function HaideePagosTab({ preselectedAppointmentId, onClearPreselected }) {
  const {
    haideeAppointments,
    setHaideeAppointments,
    haideePayments,
    setHaideePayments
  } = useHaideeData();
  const { showToast } = useToast();

  const [appointmentId, setAppointmentId] = useState('');
  const [clientName, setClientName] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Efectivo ($)');
  const [kind, setKind] = useState('Pago completo');
  const [ref, setRef] = useState('');

  const applyAppointment = (id) => {
    setAppointmentId(id);
    if (!id) return;
    const appt = haideeAppointments.find((a) => a.id === id);
    if (!appt) return;
    const remaining = Math.max(0, Number(appt.price) - Number(appt.paidAmount || 0));
    setClientName(appt.clientName || appt.client);
    setServiceName(appt.service);
    setAmount(remaining > 0 ? remaining.toFixed(2) : Number(appt.price).toFixed(2));
  };

  useEffect(() => {
    if (preselectedAppointmentId) {
      applyAppointment(preselectedAppointmentId);
      onClearPreselected?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedAppointmentId]);

  const totalPayments = haideePayments.reduce((acc, p) => acc + Number(p.amount || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount) || 0;
    if (numAmount <= 0) {
      showToast('Ingresa un monto mayor a cero.', 'haidee');
      return;
    }

    if (appointmentId) {
      setHaideeAppointments((prev) =>
        prev.map((a) => {
          if (a.id !== appointmentId) return a;
          const nextPaid = Number(a.paidAmount || 0) + numAmount;
          return {
            ...a,
            paidAmount: nextPaid,
            status: nextPaid >= Number(a.price) ? 'Completada' : a.status,
            isNewNotif: false
          };
        })
      );
    }

    const nowStr = new Date().toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
    const newPayment = {
      id: generateCode('PAG'),
      appointmentId: appointmentId || 'DIRECTO',
      client: clientName.trim(),
      service: serviceName.trim(),
      amount: numAmount,
      method,
      kind,
      ref: ref.trim() || 'Registro manual',
      date: `Hoy · ${nowStr}`
    };

    setHaideePayments((prev) => [newPayment, ...prev]);
    setAppointmentId('');
    setClientName('');
    setServiceName('');
    setAmount('');
    setRef('');
    showToast(`Pago manual de $${numAmount.toFixed(2)} registrado`, 'haidee');
  };

  return (
    <section className="admin-section">
      <div className="dashboard-top">
        <div>
          <h1>Registro de Pago Manual y Caja</h1>
          <p className="subtitle">
            Registra pagos realizados directamente con el administrador (efectivo, transferencia,
            pago móvil, punto).
          </p>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="card-box">
          <h3>
            <i className="fa-solid fa-money-bill-wave" /> Registrar Pago Manual
          </h3>
          <form onSubmit={handleSubmit} className="admin-form">
            <div className="input-group">
              <label htmlFor="payAppointmentSelect">Vincular a cita existente (opcional)</label>
              <select
                id="payAppointmentSelect"
                value={appointmentId}
                onChange={(e) => applyAppointment(e.target.value)}
              >
                <option value="">-- Pago directo / cliente sin cita previa --</option>
                {haideeAppointments.map((a) => {
                  const rem = Math.max(0, Number(a.price) - Number(a.paidAmount || 0));
                  return (
                    <option key={a.id} value={a.id}>
                      {a.id} · {a.clientName || a.client} — {a.service} (Pendiente: $
                      {rem.toFixed(2)})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="form-row-2">
              <div className="input-group">
                <label htmlFor="payClientName">Nombre del cliente</label>
                <input
                  type="text"
                  id="payClientName"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ej. Valeria Mendoza"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="payServiceName">Servicio cobrado</label>
                <input
                  type="text"
                  id="payServiceName"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  placeholder="Ej. Corte + Secado"
                  required
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="input-group">
                <label htmlFor="payAmount">Monto recibido</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="payAmount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="15.00"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="payMethod">Método de pago</label>
                <select
                  id="payMethod"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  required
                >
                  <option value="Efectivo ($)">Efectivo ($)</option>
                  <option value="Pago Móvil">Pago Móvil</option>
                  <option value="Transferencia">Transferencia</option>
                  <option value="Punto de Venta">Punto de Venta</option>
                  <option value="Binance">Binance</option>
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div className="input-group">
                <label htmlFor="payKind">Tipo de pago</label>
                <select id="payKind" value={kind} onChange={(e) => setKind(e.target.value)}>
                  <option value="Pago completo">Pago completo</option>
                  <option value="Abono / Adelanto">Abono / Adelanto</option>
                  <option value="Saldo restante">Saldo restante</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="payRef">Referencia / Nota de caja</label>
                <input
                  type="text"
                  id="payRef"
                  value={ref}
                  onChange={(e) => setRef(e.target.value)}
                  placeholder="Ej. Ref 4821 / Recibido en caja"
                />
              </div>
            </div>

            <button type="submit" className="primary-btn full-width">
              <i className="fa-solid fa-circle-check" /> Asentar Pago
            </button>
          </form>
        </div>

        <div className="card-box">
          <div className="section-row">
            <h3>
              <i className="fa-solid fa-receipt" /> Historial de Pagos
            </h3>
            <span className="pill-info">Total: ${totalPayments.toFixed(2)}</span>
          </div>
          <div className="cards-stack">
            {haideePayments.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Aún no hay pagos manuales registrados.
              </p>
            ) : (
              haideePayments.map((p) => (
                <div className="admin-item-card" key={p.id}>
                  <div>
                    <span className="pill-info">{p.id}</span>
                    <strong style={{ marginLeft: 6, color: 'var(--primary-dark)' }}>
                      {p.client}
                    </strong>
                    <span className="badge-status status-done" style={{ marginLeft: 6 }}>
                      ${Number(p.amount).toFixed(2)}
                    </span>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      {p.service} · <strong>{p.method}</strong> · {p.kind}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {p.date} · Cita: {p.appointmentId} · Nota: {p.ref}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

import { isDateInPeriod } from './dates';

export async function exportHaideeReportPDF({ appointments, payments, periodKey, periodLabel }) {
  const { jsPDF } = await import('jspdf');
  const filteredAppts = appointments.filter((a) => isDateInPeriod(a.date, periodKey));
  const filteredPayments = payments.filter((p) => isDateInPeriod(p.dateISO || p.date, periodKey));

  const totalRevenue = filteredPayments.reduce((acc, p) => acc + Number(p.amount || 0), 0);
  const completedCount = filteredAppts.filter((a) => a.status === 'Completada').length;
  const cancelledCount = filteredAppts.filter((a) => a.status === 'Cancelada').length;
  const activeCount = filteredAppts.length - completedCount - cancelledCount;

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 48;
  const marginX = 40;
  const maxWidth = 515;

  const ensureSpace = (needed = 24) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 48;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Peluquería y Barbería Haidee — Reporte Administrativo', marginX, y);
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Período: ${periodLabel}  |  Generado: ${new Date().toLocaleString('es-VE')}`,
    marginX,
    y
  );
  y += 24;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Resumen Ejecutivo', marginX, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  [
    `• Citas en el período (${periodLabel}): ${filteredAppts.length} (${completedCount} completadas, ${activeCount} activas, ${cancelledCount} canceladas)`,
    `• Pagos registrados en caja: ${filteredPayments.length}`,
    `• Ingresos totales asentados: $${totalRevenue.toFixed(2)}`
  ].forEach((line) => {
    ensureSpace(18);
    doc.text(line, marginX + 8, y, { maxWidth });
    y += 16;
  });

  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Detalle de Citas', marginX, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  if (!filteredAppts.length) {
    doc.text(`No hay citas registradas para "${periodLabel}".`, marginX + 8, y);
  } else {
    filteredAppts.forEach((a) => {
      ensureSpace(32);
      doc.setFont('helvetica', 'bold');
      doc.text(
        `${a.id} | ${a.clientName || a.client} | ${a.staffName || 'Sin asignar'} | Estado: ${a.status}`,
        marginX + 8,
        y,
        { maxWidth }
      );
      y += 13;
      doc.setFont('helvetica', 'normal');
      doc.text(
        `   Servicio: ${a.serviceName || a.service} | Fecha: ${a.date} ${a.time} | Total: $${Number(a.price).toFixed(2)} | Pagado: $${Number(a.paidAmount || 0).toFixed(2)}`,
        marginX + 8,
        y,
        { maxWidth }
      );
      y += 16;
    });
  }

  const filename = `reporte-haidee-${periodKey}.pdf`;
  doc.save(filename);
  return { filename, count: filteredAppts.length };
}

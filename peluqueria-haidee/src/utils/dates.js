const DAY_NAMES_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DAY_SHORT_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTH_SHORT_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function toISODate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO, days) {
  const d = parseISODate(baseISO);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function parseISODate(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return new Date();
  const match = isoStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const parsed = new Date(isoStr);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function isISODate(str) {
  return typeof str === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(str);
}

export function getSpanishDayName(isoStr) {
  return DAY_NAMES_ES[parseISODate(isoStr).getDay()];
}

export function formatShortDateES(isoStr) {
  if (!isISODate(isoStr)) return isoStr || '';
  const d = parseISODate(isoStr);
  return `${DAY_SHORT_ES[d.getDay()]} ${String(d.getDate()).padStart(2, '0')} ${MONTH_SHORT_ES[d.getMonth()]}`;
}

export function formatLongDateES(isoStr) {
  if (!isISODate(isoStr)) return isoStr || '';
  const d = parseISODate(isoStr);
  return `${DAY_NAMES_ES[d.getDay()]} ${d.getDate()} de ${MONTH_SHORT_ES[d.getMonth()]} ${d.getFullYear()}`;
}

export function getUpcomingOpenDays(weeklyDays, count = 10, startISO = toISODate()) {
  const activeSet = new Set(
    (weeklyDays || []).filter((d) => d.active).map((d) => d.day)
  );
  const result = [];
  let offset = 0;
  while (result.length < count && offset < 60) {
    const iso = addDaysISO(startISO, offset);
    const dayName = getSpanishDayName(iso);
    if (activeSet.size === 0 || activeSet.has(dayName)) {
      const config = (weeklyDays || []).find((d) => d.day === dayName);
      result.push({
        iso,
        dayName,
        shortLabel: `${DAY_SHORT_ES[parseISODate(iso).getDay()]} ${String(parseISODate(iso).getDate()).padStart(2, '0')}`,
        monthLabel: MONTH_SHORT_ES[parseISODate(iso).getMonth()],
        hours: config?.hours || ''
      });
    }
    offset += 1;
  }
  return result;
}

export function timeToMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== 'string') return 0;
  const trimmed = hhmm.trim().toUpperCase();
  const ampmMatch = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (ampmMatch) {
    let h = Number(ampmMatch[1]);
    const m = Number(ampmMatch[2]);
    if (ampmMatch[3] === 'PM' && h < 12) h += 12;
    if (ampmMatch[3] === 'AM' && h === 12) h = 0;
    return h * 60 + m;
  }
  const [h, m] = trimmed.split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

export function minutesTo12h(totalMins) {
  const h24 = Math.floor(totalMins / 60) % 24;
  const m = totalMins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function generateTimeSlots({ openTime, closeTime, breakStart, breakEnd, slotMinutes }, workerShift = null) {
  const open = timeToMinutes(workerShift?.start || openTime || '08:30');
  const close = timeToMinutes(workerShift?.end || closeTime || '19:00');
  const bStart = breakStart ? timeToMinutes(breakStart) : -1;
  const bEnd = breakEnd ? timeToMinutes(breakEnd) : -1;
  const step = Math.max(15, Number(slotMinutes) || 30);

  const slots = [];
  for (let t = open; t + step <= close; t += step) {
    const insideBreak = bStart >= 0 && bEnd > bStart && t >= bStart && t < bEnd;
    if (!insideBreak) {
      slots.push(minutesTo12h(t));
    }
  }
  return slots;
}

export function isDateInPeriod(dateOrIso, period) {
  if (!dateOrIso) return true;
  const todayISO = toISODate();
  const targetISO = isISODate(dateOrIso)
    ? dateOrIso
    : typeof dateOrIso === 'string' && dateOrIso.length >= 10 && /^\d{4}-\d{2}-\d{2}/.test(dateOrIso)
      ? dateOrIso.slice(0, 10)
      : null;

  if (!targetISO) return true;
  if (period === 'hoy') return targetISO === todayISO;
  if (period === 'semana') {
    const start = addDaysISO(todayISO, -6);
    const end = addDaysISO(todayISO, 6);
    return targetISO >= start && targetISO <= end;
  }
  if (period === 'mes') {
    return targetISO.slice(0, 7) === todayISO.slice(0, 7);
  }
  return true;
}

export function getPeriodLabel(period) {
  if (period === 'hoy') return 'Hoy';
  if (period === 'semana') return 'Esta Semana';
  if (period === 'mes') return 'Este Mes';
  return 'General';
}

export function summarizeWeeklySchedule(weeklyDays, scheduleConfig) {
  const activeDays = (weeklyDays || []).filter((d) => d.active);
  if (!activeDays.length) return 'Horario por confirmar';
  const first = activeDays[0].day;
  const last = activeDays[activeDays.length - 1].day;
  const open = scheduleConfig?.openTime || '08:30';
  const close = scheduleConfig?.closeTime || '19:00';
  return `${first} a ${last} ${minutesTo12h(timeToMinutes(open))} - ${minutesTo12h(timeToMinutes(close))}`;
}

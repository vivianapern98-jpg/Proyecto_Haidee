import { addDaysISO, toISODate } from '../utils/dates';

export const DEFAULT_SERVICE_IMG = '/assets/logo-peluqueria.jpeg';

export const DEFAULT_SALON_SERVICES = [
  {
    id: 101,
    name: 'Corte de Caballero & Fade',
    category: 'Barbería',
    price: 6.00,
    duration: 40,
    specialist: 'Carlos',
    desc: 'Corte personalizado con acabado a navaja y lavado refrescante.',
    img: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 102,
    name: 'Perfilado y Ritual de Barba',
    category: 'Barbería',
    price: 4.50,
    duration: 30,
    specialist: 'Carlos',
    desc: 'Toalla caliente, aceites esenciales y delineado de precisión.',
    img: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 103,
    name: 'Corte Dama & Secado',
    category: 'Corte Dama',
    price: 10.00,
    duration: 60,
    specialist: 'Haidee',
    desc: 'Corte de puntas o cambio de estilo con hidratación ligera.',
    img: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 104,
    name: 'Coloración y Tintes',
    category: 'Coloración y Tintes',
    price: 28.00,
    duration: 90,
    specialist: 'Haidee',
    desc: 'Aplicación de tinte o retoque de raíz con protector capilar.',
    img: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 105,
    name: 'Hidratación y Keratina Express',
    category: 'Tratamientos Capilares',
    price: 22.00,
    duration: 60,
    specialist: 'Haidee',
    desc: 'Nutrición profunda para brillo y control de frizz.',
    img: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=500&q=80'
  }
];

// Trabajadores con horario propio y cuenta de acceso al portal /haidee/trabajador
// (Credenciales solo para modo DEMO en frontend sin backend)
export const DEFAULT_HAIDEE_STAFF = [
  {
    id: 1,
    name: 'Haidee (Estilista Principal)',
    shortName: 'Haidee',
    role: 'Peluquería, Coloración y Cortes Dama',
    username: 'haidee',
    email: 'haidee@haidee.com',
    password: 'trabajo2026',
    phone: '0414-7002201',
    shiftStart: '08:30',
    shiftEnd: '18:30',
    workDays: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    active: true
  },
  {
    id: 2,
    name: 'Carlos (Barbero)',
    shortName: 'Carlos',
    role: 'Cortes Caballero, Fade y Barba',
    username: 'carlos',
    email: 'carlos@haidee.com',
    password: 'trabajo2026',
    phone: '0424-7002202',
    shiftStart: '09:00',
    shiftEnd: '19:00',
    workDays: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    active: true
  }
];

export const ANY_STAFF_OPTION = {
  id: 0,
  name: 'Especialista Disponible',
  role: 'Cualquier turno libre'
};

export const DEFAULT_HAIDEE_CLIENTS = [
  {
    name: 'Viviana Pernia',
    phone: '0414-7001234',
    email: 'vivianapern98@gmail.com',
    password: 'cliente2026',
    createdAt: '2026-12-01T10:00:00.000Z'
  }
];

const TODAY = toISODate();
const TOMORROW = addDaysISO(TODAY, 1);

// Fechas unificadas en ISO YYYY-MM-DD para ordenar, filtrar y evitar dobles reservas
export const DEFAULT_APPOINTMENTS = [
  {
    id: 'CIT-201',
    client: 'Camila Ramírez',
    clientName: 'Camila Ramírez',
    clientEmail: '',
    phone: '0414-5550101',
    serviceName: 'Corte Dama & Secado',
    service: 'Corte Dama & Secado (Haidee (Estilista Principal))',
    staffId: 1,
    staffName: 'Haidee (Estilista Principal)',
    date: TODAY,
    time: '10:00 AM',
    price: 10.00,
    paidAmount: 0,
    status: 'Nueva',
    isNewNotif: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'CIT-202',
    client: 'Andrés Villamizar',
    clientName: 'Andrés Villamizar',
    clientEmail: '',
    phone: '0424-5550202',
    serviceName: 'Corte de Caballero & Fade',
    service: 'Corte de Caballero & Fade (Carlos (Barbero))',
    staffId: 2,
    staffName: 'Carlos (Barbero)',
    date: TODAY,
    time: '11:00 AM',
    price: 6.00,
    paidAmount: 0,
    status: 'Confirmada',
    isNewNotif: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'CIT-203',
    client: 'Mariana Useche',
    clientName: 'Mariana Useche',
    clientEmail: '',
    phone: '0412-5550303',
    serviceName: 'Coloración y Tintes',
    service: 'Coloración y Tintes (Haidee (Estilista Principal))',
    staffId: 1,
    staffName: 'Haidee (Estilista Principal)',
    date: TOMORROW,
    time: '02:00 PM',
    price: 28.00,
    paidAmount: 14.00,
    status: 'Nueva',
    isNewNotif: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'CIT-204',
    client: 'Carlos Delgado',
    clientName: 'Carlos Delgado',
    clientEmail: '',
    phone: '0416-5550404',
    serviceName: 'Perfilado y Ritual de Barba',
    service: 'Perfilado y Ritual de Barba (Carlos (Barbero))',
    staffId: 2,
    staffName: 'Carlos (Barbero)',
    date: TODAY,
    time: '09:30 AM',
    price: 4.50,
    paidAmount: 4.50,
    status: 'Completada',
    isNewNotif: false,
    createdAt: new Date().toISOString()
  }
];

export const DEFAULT_SCHEDULE_CONFIG = {
  openTime: '08:30',
  closeTime: '19:00',
  breakStart: '12:30',
  breakEnd: '13:30',
  slotMinutes: 30,
  chairs: 3,
  note: 'Llega 10 minutos antes de tu cita para iniciar puntualmente.'
};

export const DEFAULT_WEEKLY_DAYS = [
  { day: 'Lunes', active: true, hours: '08:30 - 19:00' },
  { day: 'Martes', active: true, hours: '08:30 - 19:00' },
  { day: 'Miércoles', active: true, hours: '08:30 - 19:00' },
  { day: 'Jueves', active: true, hours: '08:30 - 19:00' },
  { day: 'Viernes', active: true, hours: '08:30 - 19:30' },
  { day: 'Sábado', active: true, hours: '08:30 - 18:00' },
  { day: 'Domingo', active: false, hours: 'Cerrado' }
];

export const AVAILABLE_DAYS = [
  'Lun 22',
  'Mar 23',
  'Mié 24',
  'Jue 25',
  'Vie 26',
  'Sáb 27'
];

export const AVAILABLE_HOURS = [
  '08:30 AM',
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM'
];

export const STAFF_MEMBERS = [
  { id: 1, name: 'Haidee', role: 'Estilista Principal', specialty: 'Peluquería y coloración' },
  { id: 2, name: 'Carlos', role: 'Barbero', specialty: 'Corte y barba' }
];

export const DEFAULT_MANUAL_PAYMENTS = [
  {
    id: 'PAG-101',
    appointmentId: 'CIT-204',
    client: 'Carlos Delgado',
    service: 'Perfilado y Ritual de Barba',
    amount: 4.50,
    method: 'Efectivo ($)',
    kind: 'Pago completo',
    ref: 'Cobro directo en caja',
    dateISO: TODAY,
    date: `${TODAY} · 09:45 AM`
  },
  {
    id: 'PAG-102',
    appointmentId: 'CIT-203',
    client: 'Mariana Useche',
    service: 'Coloración y Tintes',
    amount: 14.00,
    method: 'Pago Móvil',
    kind: 'Abono / Adelanto',
    ref: 'Ref 9921',
    dateISO: TODAY,
    date: `${TODAY} · 10:15 AM`
  }
];

export const SALON_STATS_BY_PERIOD = {
  hoy: {
    label: 'Hoy',
    kpis: [
      { label: 'Citas Programadas', value: '3', trend: 'Agenda activa', icon: 'fa-calendar-check' },
      { label: 'Citas Completadas', value: '1', trend: 'Atención finalizada', icon: 'fa-circle-check' },
      { label: 'Sillas Disponibles', value: '3', trend: 'Capacidad instalada', icon: 'fa-chair' },
      { label: 'Ingresos Registrados', value: '$18.50', trend: 'Caja del día', icon: 'fa-cash-register' }
    ],
    stages: [
      { step: 'Etapa 1', title: 'Nueva Solicitud', metric: '2 nuevas', sub: 'Pendientes de confirmación', pct: 100, tab: 'citas' },
      { step: 'Etapa 2', title: 'Confirmación', metric: '1 confirmada', sub: 'Preparada para atención', pct: 75, tab: 'citas' },
      { step: 'Etapa 3', title: 'En Atención', metric: '0 activas', sub: 'Sin clientes atendidos ahora', pct: 0, tab: 'citas' },
      { step: 'Etapa 4', title: 'Cobro y Cierre', metric: '1 cerrada', sub: 'Pago registrado', pct: 100, tab: 'pagos' }
    ]
  },
  semana: {
    label: 'Esta Semana',
    kpis: [
      { label: 'Citas Programadas', value: '18', trend: 'Agenda semanal', icon: 'fa-calendar-check' },
      { label: 'Citas Completadas', value: '12', trend: '67% de atención', icon: 'fa-circle-check' },
      { label: 'Ocupación Promedio', value: '72%', trend: 'Dentro de la meta', icon: 'fa-chart-line' },
      { label: 'Ingresos Registrados', value: '$126.50', trend: 'Caja de la semana', icon: 'fa-cash-register' }
    ],
    stages: [
      { step: 'Etapa 1', title: 'Nueva Solicitud', metric: '5 nuevas', sub: 'Por revisar y confirmar', pct: 85, tab: 'citas' },
      { step: 'Etapa 2', title: 'Confirmación', metric: '8 confirmadas', sub: 'Listas para su hora', pct: 78, tab: 'citas' },
      { step: 'Etapa 3', title: 'En Atención', metric: '3 activas', sub: 'Clientes siendo atendidos', pct: 60, tab: 'citas' },
      { step: 'Etapa 4', title: 'Cobro y Cierre', metric: '12 cerradas', sub: 'Servicios finalizados', pct: 67, tab: 'pagos' }
    ]
  },
  mes: {
    label: 'Este Mes',
    kpis: [
      { label: 'Citas Programadas', value: '64', trend: 'Agenda mensual', icon: 'fa-calendar-check' },
      { label: 'Citas Completadas', value: '48', trend: '75% de atención', icon: 'fa-circle-check' },
      { label: 'Ocupación Promedio', value: '78%', trend: 'Meta mensual cumplida', icon: 'fa-chart-line' },
      { label: 'Ingresos Registrados', value: '$540.00', trend: 'Caja del mes', icon: 'fa-cash-register' }
    ],
    stages: [
      { step: 'Etapa 1', title: 'Nueva Solicitud', metric: '12 nuevas', sub: 'Por revisar y confirmar', pct: 82, tab: 'citas' },
      { step: 'Etapa 2', title: 'Confirmación', metric: '28 confirmadas', sub: 'Citas organizadas', pct: 88, tab: 'citas' },
      { step: 'Etapa 3', title: 'En Atención', metric: '8 activas', sub: 'Atención en curso', pct: 70, tab: 'citas' },
      { step: 'Etapa 4', title: 'Cobro y Cierre', metric: '48 cerradas', sub: 'Cobros asentados', pct: 75, tab: 'pagos' }
    ]
  }
};

export const SERVICE_DEMAND_DATA = [
  { name: 'Cortes de Caballero', done: 18, total: 22 },
  { name: 'Cortes y Secado de Dama', done: 14, total: 18 },
  { name: 'Coloración y Tintes', done: 8, total: 12 },
  { name: 'Barba y Perfilado', done: 11, total: 14 },
  { name: 'Tratamientos Capilares', done: 7, total: 10 }
];

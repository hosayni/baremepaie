export interface DayEntry {
  id: string;
  dayName: string;
  shortName: string;
  enabled: boolean;
  start: string;
  end: string;
  breakMinutes: number;
}

export interface WeekSettings {
  employeeName: string;
  periodLabel: string;
  baseWeeklyHours: number;
  hourlyRate: number;
  showPayEstimate: boolean;
}

export interface WeekTotals {
  totalMinutes: number;
  decimalHours: number;
  normalMinutes: number;
  overtime25Minutes: number;
  overtime50Minutes: number;
  normalPay: number;
  overtime25Pay: number;
  overtime50Pay: number;
  totalGrossPay: number;
  estimatedNetPay: number;
}

export const DEFAULT_WEEK_DAYS: DayEntry[] = [
  { id: 'lun', dayName: 'Lundi', shortName: 'Lun', enabled: true, start: '08:30', end: '17:00', breakMinutes: 60 },
  { id: 'mar', dayName: 'Mardi', shortName: 'Mar', enabled: true, start: '08:30', end: '17:00', breakMinutes: 60 },
  { id: 'mer', dayName: 'Mercredi', shortName: 'Mer', enabled: true, start: '08:30', end: '17:00', breakMinutes: 60 },
  { id: 'jeu', dayName: 'Jeudi', shortName: 'Jeu', enabled: true, start: '08:30', end: '17:00', breakMinutes: 60 },
  { id: 'ven', dayName: 'Vendredi', shortName: 'Ven', enabled: true, start: '08:30', end: '17:30', breakMinutes: 60 },
  { id: 'sam', dayName: 'Samedi', shortName: 'Sam', enabled: false, start: '09:00', end: '13:00', breakMinutes: 0 },
  { id: 'dim', dayName: 'Dimanche', shortName: 'Dim', enabled: false, start: '09:00', end: '13:00', breakMinutes: 0 },
];

export const DEFAULT_SETTINGS: WeekSettings = {
  employeeName: '',
  periodLabel: 'Semaine en cours',
  baseWeeklyHours: 35,
  hourlyRate: 12.31,
  showPayEstimate: true,
};

export function parseTimeToMinutes(timeStr: string): number | null {
  if (!timeStr) return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (Number.isNaN(hours) || Number.isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }
  return hours * 60 + minutes;
}

export function computeDayMinutes(day: DayEntry): { netMinutes: number; crossedMidnight: boolean } {
  if (!day.enabled) {
    return { netMinutes: 0, crossedMidnight: false };
  }
  const startMin = parseTimeToMinutes(day.start);
  const endMin = parseTimeToMinutes(day.end);
  if (startMin === null || endMin === null) {
    return { netMinutes: 0, crossedMidnight: false };
  }
  let diff = endMin - startMin;
  let crossedMidnight = false;
  if (diff < 0) {
    diff += 24 * 60;
    crossedMidnight = true;
  }
  const safeBreak = Math.max(0, Number.isFinite(day.breakMinutes) ? day.breakMinutes : 0);
  const netMinutes = Math.max(0, diff - safeBreak);
  return { netMinutes, crossedMidnight };
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const sign = totalMinutes < 0 ? '-' : '';
  const abs = Math.round(Math.abs(totalMinutes));
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${sign}${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`;
}

export function formatMinutesToClock(totalMinutes: number): string {
  const sign = totalMinutes < 0 ? '-' : '';
  const abs = Math.round(Math.abs(totalMinutes));
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function minutesToCentiemes(totalMinutes: number): number {
  const val = Math.round((totalMinutes / 60) * 100) / 100;
  return Object.is(val, -0) ? 0 : val;
}

export function formatFrenchNumber(value: number, decimals = 2): string {
  return value.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatEuro(value: number): string {
  return value.toLocaleString('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function calculateWeekTotals(days: DayEntry[], settings: WeekSettings): WeekTotals {
  const totalMinutes = days.reduce((acc, day) => acc + computeDayMinutes(day).netMinutes, 0);
  const decimalHours = minutesToCentiemes(totalMinutes);

  const safeBaseHours = Math.max(1, Number.isFinite(settings.baseWeeklyHours) ? settings.baseWeeklyHours : 35);
  const baseMinutes = Math.round(safeBaseHours * 60);
  const tier25CapMinutes = 8 * 60; // En France : +25% pour les 8 premières heures sup (ex: 36e à 43e)

  const normalMinutes = Math.min(totalMinutes, baseMinutes);
  const totalOvertime = Math.max(0, totalMinutes - baseMinutes);
  const overtime25Minutes = Math.min(totalOvertime, tier25CapMinutes);
  const overtime50Minutes = Math.max(0, totalOvertime - tier25CapMinutes);

  const roundCents = (v: number): number => Math.round((v + Number.EPSILON) * 100) / 100;
  const rate = Math.max(0, Number.isFinite(settings.hourlyRate) ? settings.hourlyRate : 0);
  const normalPay = roundCents((normalMinutes / 60) * rate);
  const overtime25Pay = roundCents((overtime25Minutes / 60) * rate * 1.25);
  const overtime50Pay = roundCents((overtime50Minutes / 60) * rate * 1.5);
  const totalGrossPay = roundCents(normalPay + overtime25Pay + overtime50Pay);
  const estimatedNetPay = roundCents(totalGrossPay * 0.78);

  return {
    totalMinutes,
    decimalHours,
    normalMinutes,
    overtime25Minutes,
    overtime50Minutes,
    normalPay,
    overtime25Pay,
    overtime50Pay,
    totalGrossPay,
    estimatedNetPay,
  };
}

export function buildTimesheetCsv(days: DayEntry[], settings: WeekSettings, totals: WeekTotals): string {
  const lines: string[] = [];
  if (settings.employeeName.trim()) {
    lines.push(`Salarié;${settings.employeeName.replace(/;/g, ',')}`);
  }
  lines.push(`Période;${(settings.periodLabel || 'Semaine en cours').replace(/;/g, ',')}`);
  lines.push(`Base hebdomadaire;${settings.baseWeeklyHours} h`);
  lines.push('');
  lines.push('Jour;Statut;Début;Fin;Pause (min);Total (HH:MM);Total (Centièmes)');

  for (const day of days) {
    const { netMinutes } = computeDayMinutes(day);
    const status = day.enabled ? 'Travaillé' : 'Repos';
    const start = day.enabled ? day.start : '-';
    const end = day.enabled ? day.end : '-';
    const brk = day.enabled ? String(day.breakMinutes) : '0';
    const hhmm = day.enabled ? formatMinutesToHHMM(netMinutes) : '00h00';
    const dec = day.enabled ? formatFrenchNumber(minutesToCentiemes(netMinutes)) : '0,00';
    lines.push(`${day.dayName};${status};${start};${end};${brk};${hhmm};${dec}`);
  }

  lines.push('');
  lines.push(`Total hebdomadaire;${formatMinutesToHHMM(totals.totalMinutes)};${formatFrenchNumber(totals.decimalHours)} h`);
  lines.push(`Heures normales;${formatMinutesToHHMM(totals.normalMinutes)};${formatFrenchNumber(minutesToCentiemes(totals.normalMinutes))} h`);
  lines.push(`Heures sup +25%;${formatMinutesToHHMM(totals.overtime25Minutes)};${formatFrenchNumber(minutesToCentiemes(totals.overtime25Minutes))} h`);
  lines.push(`Heures sup +50%;${formatMinutesToHHMM(totals.overtime50Minutes)};${formatFrenchNumber(minutesToCentiemes(totals.overtime50Minutes))} h`);

  if (settings.showPayEstimate && settings.hourlyRate > 0) {
    lines.push(`Taux horaire brut;${formatFrenchNumber(settings.hourlyRate)} EUR`);
    lines.push(`Estimation Brut total;${formatFrenchNumber(totals.totalGrossPay)} EUR`);
    lines.push(`Estimation Net (~78%);${formatFrenchNumber(totals.estimatedNetPay)} EUR`);
  }

  // UTF-8 BOM for clean French Excel import
  return '\uFEFF' + lines.join('\r\n');
}

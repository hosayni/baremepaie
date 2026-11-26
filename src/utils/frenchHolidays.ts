export interface HolidayInfo {
  dateKey: string; // YYYY-MM-DD
  date: Date;
  label: string;
  alsaceMoselleOnly?: boolean;
}

export interface BusinessDaysResult {
  calendarDays: number;
  weekendDays: number;
  joursOuvres: number; // Lun-Ven hors fériés tombant en semaine
  joursOuvrables: number; // Lun-Sam hors fériés hors dimanche
  holidaysInPeriod: Array<HolidayInfo & { dayOfWeek: number; countsAsOuvreReduction: boolean }>;
}

export const FRENCH_MONTHS = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date | null {
  const match = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  const dt = new Date(y, m, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m || dt.getDate() !== d) return null;
  return dt;
}

// Algorithme de Meeus / Butcher pour le dimanche de Pâques grégorien
function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-indexed
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function getFrenchHolidays(year: number, includeAlsaceMoselle = false): HolidayInfo[] {
  const easter = getEasterSunday(year);
  const items: Array<{ date: Date; label: string; alsaceMoselleOnly?: boolean }> = [
    { date: new Date(year, 0, 1), label: 'Jour de l’an' },
    { date: addDays(easter, -2), label: 'Vendredi Saint (Alsace-Moselle)', alsaceMoselleOnly: true },
    { date: addDays(easter, 1), label: 'Lundi de Pâques' },
    { date: new Date(year, 4, 1), label: 'Fête du Travail' },
    { date: new Date(year, 4, 8), label: 'Victoire 1945' },
    { date: addDays(easter, 39), label: 'Ascension' },
    { date: addDays(easter, 50), label: 'Lundi de Pentecôte' },
    { date: new Date(year, 6, 14), label: 'Fête nationale' },
    { date: new Date(year, 7, 15), label: 'Assomption' },
    { date: new Date(year, 10, 1), label: 'Toussaint' },
    { date: new Date(year, 10, 11), label: 'Armistice 1918' },
    { date: new Date(year, 11, 25), label: 'Noël' },
    { date: new Date(year, 11, 26), label: 'Saint-Étienne (Alsace-Moselle)', alsaceMoselleOnly: true },
  ];

  return items
    .filter((item) => includeAlsaceMoselle || !item.alsaceMoselleOnly)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((item) => ({
      ...item,
      dateKey: toDateKey(item.date),
    }));
}

export function calculateBusinessDays(
  startDate: Date,
  endDate: Date,
  options: { includeHolidays: boolean; includeAlsaceMoselle: boolean },
): BusinessDaysResult {
  const start = startDate <= endDate ? startDate : endDate;
  const end = startDate <= endDate ? endDate : startDate;

  const holidayMap = new Map<string, HolidayInfo>();
  if (options.includeHolidays) {
    for (let y = start.getFullYear(); y <= end.getFullYear(); y++) {
      for (const h of getFrenchHolidays(y, options.includeAlsaceMoselle)) {
        holidayMap.set(h.dateKey, h);
      }
    }
  }

  let calendarDays = 0;
  let weekendDays = 0;
  let joursOuvres = 0;
  let joursOuvrables = 0;
  const holidaysInPeriod: BusinessDaysResult['holidaysInPeriod'] = [];

  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const endClean = new Date(end.getFullYear(), end.getMonth(), end.getDate());

  while (cursor <= endClean) {
    calendarDays += 1;
    const dow = cursor.getDay(); // 0=Dim, 1=Lun .. 6=Sam
    const key = toDateKey(cursor);
    const holiday = holidayMap.get(key);

    if (dow === 0 || dow === 6) {
      weekendDays += 1;
    }

    if (holiday) {
      holidaysInPeriod.push({
        ...holiday,
        dayOfWeek: dow,
        countsAsOuvreReduction: dow >= 1 && dow <= 5,
      });
    }

    if (dow >= 1 && dow <= 5 && !holiday) {
      joursOuvres += 1;
    }

    if (dow >= 1 && dow <= 6 && !holiday) {
      joursOuvrables += 1;
    }

    cursor.setDate(cursor.getDate() + 1);
  }

  return {
    calendarDays,
    weekendDays,
    joursOuvres,
    joursOuvrables,
    holidaysInPeriod,
  };
}

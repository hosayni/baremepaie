import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarDays, Check, Copy } from 'lucide-react';
import {
  FRENCH_MONTHS,
  calculateBusinessDays,
  toDateKey,
} from '../utils/frenchHolidays';
import {
  loadStoredJson,
  readFiniteNumber,
  readIntInRange,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange, validateIsoDate } from '../utils/validation';

type CalcMode = 'month' | 'range';

const STORAGE_KEY = 'chronopaie_jours_ouvres_v1';

interface StoredJoursOuvres {
  mode: CalcMode;
  selectedYear: number;
  selectedMonth: number;
  rangeStartStr: string;
  rangeEndStr: string;
  includeHolidays: boolean;
  includeAlsaceMoselle: boolean;
  dailyHours: number;
}

const DAY_NAMES_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export function JoursOuvresCalculator() {
  const initialNow = useMemo(() => new Date(), []);
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredJoursOuvres>(STORAGE_KEY);
    const defaultStart = toDateKey(new Date(initialNow.getFullYear(), initialNow.getMonth(), 1));
    const defaultEnd = toDateKey(new Date(initialNow.getFullYear(), initialNow.getMonth() + 1, 0));

    const mode = readOneOf<CalcMode>(saved?.mode, ['month', 'range'], 'month');
    const selectedYear = readIntInRange(saved?.selectedYear, initialNow.getFullYear(), 2024, 2030);
    const selectedMonth = readIntInRange(saved?.selectedMonth, initialNow.getMonth(), 0, 11);
    const rangeStartStr =
      typeof saved?.rangeStartStr === 'string' && validateIsoDate(saved.rangeStartStr, 'Début').valid
        ? saved.rangeStartStr
        : defaultStart;
    const rangeEndStr =
      typeof saved?.rangeEndStr === 'string' && validateIsoDate(saved.rangeEndStr, 'Fin').valid
        ? saved.rangeEndStr
        : defaultEnd;
    const includeHolidays = typeof saved?.includeHolidays === 'boolean' ? saved.includeHolidays : true;
    const includeAlsaceMoselle =
      typeof saved?.includeAlsaceMoselle === 'boolean' ? saved.includeAlsaceMoselle : false;
    const dailyHours = readFiniteNumber(saved?.dailyHours, 7, 0.5, 24);

    return {
      mode,
      selectedYear,
      selectedMonth,
      rangeStartStr,
      rangeEndStr,
      includeHolidays,
      includeAlsaceMoselle,
      dailyHours,
    };
  }, [initialNow]);

  const [mode, setMode] = useState<CalcMode>(initial.mode);
  const [selectedYear, setSelectedYear] = useState<number>(initial.selectedYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(initial.selectedMonth); // 0..11

  const [rangeStartStr, setRangeStartStr] = useState<string>(initial.rangeStartStr);
  const [rangeEndStr, setRangeEndStr] = useState<string>(initial.rangeEndStr);

  const [includeHolidays, setIncludeHolidays] = useState<boolean>(initial.includeHolidays);
  const [includeAlsaceMoselle, setIncludeAlsaceMoselle] = useState<boolean>(initial.includeAlsaceMoselle);
  const [dailyHours, setDailyHours] = useState<number>(initial.dailyHours);
  const [dailyHoursInput, setDailyHoursInput] = useState<string>(() =>
    String(initial.dailyHours).replace('.', ','),
  );
  const [dailyHoursError, setDailyHoursError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const rangeStartCheck = useMemo(() => validateIsoDate(rangeStartStr, 'Date de début'), [rangeStartStr]);
  const rangeEndCheck = useMemo(() => validateIsoDate(rangeEndStr, 'Date de fin'), [rangeEndStr]);

  useEffect(() => {
    saveStoredJson<StoredJoursOuvres>(STORAGE_KEY, {
      mode,
      selectedYear,
      selectedMonth,
      rangeStartStr: rangeStartCheck.valid ? rangeStartStr : initial.rangeStartStr,
      rangeEndStr: rangeEndCheck.valid ? rangeEndStr : initial.rangeEndStr,
      includeHolidays,
      includeAlsaceMoselle,
      dailyHours,
    });
  }, [
    mode,
    selectedYear,
    selectedMonth,
    rangeStartStr,
    rangeEndStr,
    rangeStartCheck.valid,
    rangeEndCheck.valid,
    includeHolidays,
    includeAlsaceMoselle,
    dailyHours,
    initial.rangeStartStr,
    initial.rangeEndStr,
  ]);
  const rangeOrderError = useMemo(() => {
    if (mode !== 'range') return null;
    if (rangeStartCheck.valid && rangeEndCheck.valid && rangeStartCheck.value && rangeEndCheck.value) {
      if (rangeStartCheck.value > rangeEndCheck.value) {
        return 'La date de début doit être antérieure ou égale à la date de fin.';
      }
    }
    return null;
  }, [mode, rangeStartCheck, rangeEndCheck]);

  const { startDate, endDate, periodTitle } = useMemo(() => {
    if (mode === 'month') {
      const start = new Date(selectedYear, selectedMonth, 1);
      const end = new Date(selectedYear, selectedMonth + 1, 0);
      return {
        startDate: start,
        endDate: end,
        periodTitle: `${FRENCH_MONTHS[selectedMonth]} ${selectedYear}`,
      };
    }

    const parsedStart = rangeStartCheck.value || new Date(initialNow.getFullYear(), initialNow.getMonth(), 1);
    const parsedEnd = rangeEndCheck.value || new Date(initialNow.getFullYear(), initialNow.getMonth() + 1, 0);
    const orderedStart = parsedStart <= parsedEnd ? parsedStart : parsedEnd;
    const orderedEnd = parsedStart <= parsedEnd ? parsedEnd : parsedStart;

    return {
      startDate: orderedStart,
      endDate: orderedEnd,
      periodTitle: `Du ${orderedStart.toLocaleDateString('fr-FR')} au ${orderedEnd.toLocaleDateString('fr-FR')}`,
    };
  }, [mode, selectedYear, selectedMonth, rangeStartCheck.value, rangeEndCheck.value, initialNow]);

  const result = useMemo(
    () =>
      calculateBusinessDays(startDate, endDate, {
        includeHolidays,
        includeAlsaceMoselle,
      }),
    [startDate, endDate, includeHolidays, includeAlsaceMoselle],
  );

  // Yearly 12-month overview for the selected year
  const yearlyRows = useMemo(() => {
    const yearToShow = mode === 'month' ? selectedYear : startDate.getFullYear();
    return FRENCH_MONTHS.map((monthName, monthIdx) => {
      const mStart = new Date(yearToShow, monthIdx, 1);
      const mEnd = new Date(yearToShow, monthIdx + 1, 0);
      const stats = calculateBusinessDays(mStart, mEnd, {
        includeHolidays,
        includeAlsaceMoselle,
      });
      return {
        monthIdx,
        monthName,
        yearToShow,
        ...stats,
      };
    });
  }, [mode, selectedYear, startDate, includeHolidays, includeAlsaceMoselle]);

  const annualTotals = useMemo(() => {
    const joursOuvres = yearlyRows.reduce((acc, r) => acc + r.joursOuvres, 0);
    const joursOuvrables = yearlyRows.reduce((acc, r) => acc + r.joursOuvrables, 0);
    const totalHours = Math.round(joursOuvres * Math.max(0, dailyHours) * 100) / 100;
    return { joursOuvres, joursOuvrables, totalHours };
  }, [yearlyRows, dailyHours]);

  const equivalentHours = Math.round(result.joursOuvres * Math.max(0, dailyHours) * 100) / 100;

  const handleCopySummary = async () => {
    const lines = [
      `Décompte Jours Ouvrés & Ouvrables (France) — ${periodTitle}`,
      `Jours ouvrés (Lun–Ven) : ${result.joursOuvres} j`,
      `Jours ouvrables (Lun–Sam) : ${result.joursOuvrables} j`,
      `Jours calendaires : ${result.calendarDays} j (dont ${result.weekendDays} samedis/dimanches)`,
      `Volume horaire équivalent (${formatFrenchNumber(dailyHours, 1)} h/j) : ${formatFrenchNumber(equivalentHours)} h`,
      `Jours fériés sur la période : ${result.holidaysInPeriod.length}${includeAlsaceMoselle ? ' (régime Alsace-Moselle)' : ''}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <section aria-label="Calculateur de jours ouvrés et ouvrables en France" className="space-y-6">
      {/* 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Jours ouvrés (Lun–Ven)</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#002395] font-mono tabular-nums">
            {result.joursOuvres} j
          </p>
          <p className="mt-1 text-xs text-slate-500 truncate">{periodTitle}</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Jours ouvrables (Lun–Sam)</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
            {result.joursOuvrables} j
          </p>
          <p className="mt-1 text-xs text-slate-500">Base décompte congés payés</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Jours calendaires</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
            {result.calendarDays} j
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Dont {result.weekendDays} samedis/dimanches
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Volume horaire équivalent</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
            {formatFrenchNumber(equivalentHours)} h
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Base {formatFrenchNumber(dailyHours, 1)} h / jour ouvré
          </p>
        </div>
        </div>
      </div>

      {/* Main Split: Controls + Holidays (left 7 cols) | Yearly Monthly Table (right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Period Configuration & Public Holidays */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#002395]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Sélection de la période
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('month')}
                className={`px-3 py-1.5 text-xs rounded-md transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  mode === 'month'
                    ? 'bg-white text-[#002395] shadow-xs font-semibold border-b-2 border-[#002395]'
                    : 'font-medium text-slate-600 hover:text-[#002395] hover:bg-white/60'
                }`}
              >
                Par mois
              </button>
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`px-3 py-1.5 text-xs rounded-md transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  mode === 'range'
                    ? 'bg-white text-[#002395] shadow-xs font-semibold border-b-2 border-[#002395]'
                    : 'font-medium text-slate-600 hover:text-[#002395] hover:bg-white/60'
                }`}
              >
                Entre deux dates
              </button>
            </div>
          </div>

          <div className="p-5 space-y-5">
            {mode === 'month' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="jo-month" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Mois
                  </label>
                  <select
                    id="jo-month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#002395]"
                  >
                    {FRENCH_MONTHS.map((m, idx) => (
                      <option key={m} value={idx}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="jo-year" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Année
                  </label>
                  <select
                    id="jo-year"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#002395]"
                  >
                    {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="jo-start" className="block text-xs font-medium text-slate-600 mb-1.5">
                      Date de début (incluse)
                    </label>
                    <input
                      data-clarity-mask="true"
                      id="jo-start"
                      type="date"
                      value={rangeStartStr}
                      onChange={(e) => setRangeStartStr(e.target.value)}
                      aria-invalid={!rangeStartCheck.valid || Boolean(rangeOrderError)}
                      className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                        !rangeStartCheck.valid || rangeOrderError
                          ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                          : 'bg-white border-slate-200 focus:ring-[#002395]'
                      }`}
                    />
                  </div>
                  <div>
                    <label htmlFor="jo-end" className="block text-xs font-medium text-slate-600 mb-1.5">
                      Date de fin (incluse)
                    </label>
                    <input
                      data-clarity-mask="true"
                      id="jo-end"
                      type="date"
                      value={rangeEndStr}
                      onChange={(e) => setRangeEndStr(e.target.value)}
                      aria-invalid={!rangeEndCheck.valid || Boolean(rangeOrderError)}
                      className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                        !rangeEndCheck.valid || rangeOrderError
                          ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                          : 'bg-white border-slate-200 focus:ring-[#002395]'
                      }`}
                    />
                  </div>
                </div>
                {(rangeStartCheck.error || rangeEndCheck.error || rangeOrderError) && (
                  <div role="alert" className="space-y-1 rounded-lg bg-red-50/70 border border-red-200 px-3 py-2">
                    {[rangeStartCheck.error, rangeEndCheck.error, rangeOrderError]
                      .filter(Boolean)
                      .map((err) => (
                        <p key={err} className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                          <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                          <span>{err}</span>
                        </p>
                      ))}
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-2.5">
                <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                  <input
                    data-clarity-mask="true"
                    type="checkbox"
                    checked={includeHolidays}
                    onChange={(e) => setIncludeHolidays(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 accent-[#002395] focus:ring-[#002395]"
                  />
                  <span>Déduire les jours fériés français</span>
                </label>

                <label
                  className={`flex items-center gap-2.5 text-sm cursor-pointer ${
                    includeHolidays ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    type="checkbox"
                    checked={includeAlsaceMoselle}
                    disabled={!includeHolidays}
                    onChange={(e) => setIncludeAlsaceMoselle(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 accent-[#002395] focus:ring-[#002395]"
                  />
                  <span>Régime Alsace-Moselle (Vendredi Saint &amp; 26 déc.)</span>
                </label>
              </div>

              <div>
                <label htmlFor="jo-daily-hours" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Heures par jour (pour équivalent horaire)
                </label>
                <div className="flex items-center gap-2">
                  {[7, 7.8].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => {
                        setDailyHours(h);
                        setDailyHoursInput(h === 7 ? '7' : '7,8');
                        setDailyHoursError(null);
                      }}
                      className={`px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-md border transition-all duration-150 cursor-pointer ${
                        dailyHours === h && !dailyHoursError
                          ? 'bg-[#002395] hover:bg-[#001a70] text-white border-[#002395] shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#002395]/50 hover:text-[#002395] hover:bg-blue-50/40'
                      }`}
                    >
                      {h === 7 ? '7h (35h)' : '7,8h (39h)'}
                    </button>
                  ))}
                  <input
                    data-clarity-mask="true"
                    id="jo-daily-hours"
                    type="text"
                    inputMode="decimal"
                    value={dailyHoursInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setDailyHoursInput(raw);
                      const check = validateDecimalRange(raw, 0.5, 24, 'Heures par jour', '7,8');
                      if (!check.valid || check.value === undefined) {
                        setDailyHoursError(check.error || 'Durée invalide.');
                        return;
                      }
                      setDailyHoursError(null);
                      setDailyHours(check.value);
                    }}
                    aria-invalid={Boolean(dailyHoursError)}
                    className={`w-20 px-2.5 py-1.5 text-sm font-mono tabular-nums text-right border rounded-md focus:outline-none focus:ring-2 ${
                      dailyHoursError
                        ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                        : 'bg-white border-slate-200 focus:ring-[#002395]'
                    }`}
                  />
                </div>
                {dailyHoursError && (
                  <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{dailyHoursError}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Holidays List in Period */}
          <div className="p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Jours fériés sur la période ({result.holidaysInPeriod.length})
            </h3>
            {result.holidaysInPeriod.length === 0 ? (
              <p className="text-xs text-slate-500">
                {includeHolidays
                  ? 'Aucun jour férié légal ne tombe sur cette période.'
                  : 'La déduction des jours fériés est désactivée.'}
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 text-xs">
                {result.holidaysInPeriod.map((h) => (
                  <li key={h.dateKey} className="py-2 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-medium text-slate-900">{h.label}</span>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span className="font-mono tabular-nums text-slate-600">
                        {DAY_NAMES_FR[h.dayOfWeek]} {h.date.toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    <span
                      className={`font-mono whitespace-nowrap ${
                        h.countsAsOuvreReduction
                          ? 'text-[#C9191E] font-medium'
                          : h.dayOfWeek === 6
                            ? 'text-[#002395]'
                            : 'text-slate-400'
                      }`}
                    >
                      {h.countsAsOuvreReduction
                        ? 'Déduit (semaine)'
                        : h.dayOfWeek === 6
                          ? 'Samedi (déduit ouvrables)'
                          : 'Tombe un dimanche'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Calendrier légal français ({includeAlsaceMoselle ? 'Alsace-Moselle inclus' : 'Métropole'}).
            </p>
            <button
              type="button"
              onClick={handleCopySummary}
              className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395]/40 hover:text-[#002395] rounded-md transition-colors cursor-pointer"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span className="text-emerald-700">Copié</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copier le résumé</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Annual Table */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Calendrier {yearlyRows[0]?.yearToShow} mois par mois
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Cliquez sur un mois pour l&apos;afficher en détail.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 pl-5 pr-2">Mois</th>
                  <th className="py-2.5 px-2 text-right">Ouvrés</th>
                  <th className="py-2.5 px-2 text-right">Ouvrables</th>
                  <th className="py-2.5 pl-2 pr-5 text-right">Heures ({formatFrenchNumber(dailyHours, 1)}h)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                {yearlyRows.map((row) => {
                  const isActive = mode === 'month' && selectedMonth === row.monthIdx;
                  const monthHours = Math.round(row.joursOuvres * dailyHours * 100) / 100;
                  return (
                    <tr
                      key={row.monthName}
                      onClick={() => {
                        setMode('month');
                        setSelectedYear(row.yearToShow);
                        setSelectedMonth(row.monthIdx);
                      }}
                      className={`cursor-pointer transition-colors duration-150 ${
                        isActive
                          ? 'bg-blue-50/70 text-[#002395] font-semibold shadow-[inset_3px_0_0_#002395]'
                          : 'hover:bg-blue-50/35 text-slate-700'
                      }`}
                    >
                      <td className="py-2 pl-5 pr-2 font-sans">{row.monthName}</td>
                      <td className={`py-2 px-2 text-right font-semibold ${isActive ? 'text-[#002395]' : 'text-slate-900'}`}>
                        {row.joursOuvres} j
                      </td>
                      <td className="py-2 px-2 text-right text-slate-600">
                        {row.joursOuvrables} j
                      </td>
                      <td className="py-2 pl-2 pr-5 text-right text-slate-600">
                        {formatFrenchNumber(monthHours)} h
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50 font-semibold text-xs text-slate-900 font-mono tabular-nums">
                  <td className="py-2.5 pl-5 pr-2 font-sans">Total {yearlyRows[0]?.yearToShow}</td>
                  <td className="py-2.5 px-2 text-right text-[#002395]">{annualTotals.joursOuvres} j</td>
                  <td className="py-2.5 px-2 text-right text-slate-700">{annualTotals.joursOuvrables} j</td>
                  <td className="py-2.5 pl-2 pr-5 text-right text-slate-900">
                    {formatFrenchNumber(annualTotals.totalHours)} h
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

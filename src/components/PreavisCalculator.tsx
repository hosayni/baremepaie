import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarClock, Check, Copy } from 'lucide-react';
import { calculateBusinessDays, toDateKey } from '../utils/frenchHolidays';
import {
  loadStoredJson,
  readIntInRange,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { validateIntRange, validateIsoDate } from '../utils/validation';

export type PreavisMotif = 'demission' | 'licenciement';
type DurationUnit = 'months' | 'days';

const STORAGE_KEY = 'chronopaie_preavis_v1';

interface StoredPreavis {
  motif: PreavisMotif;
  notificationDateStr: string;
  durationUnit: DurationUnit;
  durationValue: number;
  cpBeforeDays: number;
  cpAfterDays: number;
  alsaceMoselle: boolean;
}

const PRESETS: Array<{
  label: string;
  sub: string;
  unit: DurationUnit;
  value: number;
}> = [
  { label: '15 jours', sub: 'Ancienneté < 6 mois / usage', unit: 'days', value: 15 },
  { label: '1 mois', sub: 'Employé / Licenciement 6m–2a', unit: 'months', value: 1 },
  { label: '2 mois', sub: 'ETAM / Licenciement ≥ 2 ans', unit: 'months', value: 2 },
  { label: '3 mois', sub: 'Cadre (Syntec / conventions)', unit: 'months', value: 3 },
];

function addMonthsFrenchPreavis(start: Date, months: number): Date {
  const year = start.getFullYear();
  const month = start.getMonth();
  const day = start.getDate();

  // Target anniversary month
  const targetYear = year + Math.floor((month + months) / 12);
  const targetMonth = (month + months) % 12;
  const daysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();

  // Service-Public rule: date-to-date ends the eve of anniversary day
  // If anniversary day doesn't exist in target month (e.g. Jan 31 + 1m -> Feb 28/29), ends last day of target month
  if (day > daysInTargetMonth) {
    return new Date(targetYear, targetMonth, daysInTargetMonth);
  }
  const anniversary = new Date(targetYear, targetMonth, day);
  anniversary.setDate(anniversary.getDate() - 1);
  return anniversary;
}

function addCalendarDays(date: Date, days: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

function formatLongDateFr(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function PreavisCalculator({
  initialMotif,
}: {
  initialMotif?: PreavisMotif;
}) {
  const todayKey = useMemo(() => toDateKey(new Date()), []);

  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredPreavis>(STORAGE_KEY);
    const motif = readOneOf<PreavisMotif>(
      saved?.motif,
      ['demission', 'licenciement'],
      'demission',
    );
    const notificationDateStr =
      typeof saved?.notificationDateStr === 'string' &&
      validateIsoDate(saved.notificationDateStr, 'Date de notification').valid
        ? saved.notificationDateStr
        : todayKey;
    const durationUnit = readOneOf<DurationUnit>(
      saved?.durationUnit,
      ['months', 'days'],
      'months',
    );
    const maxVal = durationUnit === 'months' ? 12 : 365;
    const durationValue = readIntInRange(saved?.durationValue, 1, 1, maxVal);
    const cpBeforeDays = readIntInRange(saved?.cpBeforeDays, 0, 0, 90);
    const cpAfterDays = readIntInRange(saved?.cpAfterDays, 0, 0, 90);
    const alsaceMoselle =
      typeof saved?.alsaceMoselle === 'boolean' ? saved.alsaceMoselle : false;

    return {
      motif,
      notificationDateStr,
      durationUnit,
      durationValue,
      cpBeforeDays,
      cpAfterDays,
      alsaceMoselle,
    };
  }, [todayKey]);

  const [motif, setMotif] = useState<PreavisMotif>(initialMotif ?? initial.motif);
  const [notificationDateStr, setNotificationDateStr] = useState<string>(
    initial.notificationDateStr,
  );
  const [durationUnit, setDurationUnit] = useState<DurationUnit>(initial.durationUnit);
  const [durationValue, setDurationValue] = useState<number>(initial.durationValue);
  const [durationInput, setDurationInput] = useState<string>(() =>
    String(initial.durationValue),
  );
  const [durationError, setDurationError] = useState<string | null>(null);

  const [cpBeforeDays, setCpBeforeDays] = useState<number>(initial.cpBeforeDays);
  const [cpBeforeInput, setCpBeforeInput] = useState<string>(() =>
    String(initial.cpBeforeDays),
  );
  const [cpBeforeError, setCpBeforeError] = useState<string | null>(null);

  const [cpAfterDays, setCpAfterDays] = useState<number>(initial.cpAfterDays);
  const [cpAfterInput, setCpAfterInput] = useState<string>(() =>
    String(initial.cpAfterDays),
  );
  const [cpAfterError, setCpAfterError] = useState<string | null>(null);

  const [alsaceMoselle, setAlsaceMoselle] = useState<boolean>(initial.alsaceMoselle);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (initialMotif) {
      setMotif(initialMotif);
    }
  }, [initialMotif]);

  const dateCheck = useMemo(
    () => validateIsoDate(notificationDateStr, 'Date de notification'),
    [notificationDateStr],
  );

  useEffect(() => {
    saveStoredJson<StoredPreavis>(STORAGE_KEY, {
      motif,
      notificationDateStr: dateCheck.valid ? notificationDateStr : todayKey,
      durationUnit,
      durationValue,
      cpBeforeDays,
      cpAfterDays,
      alsaceMoselle,
    });
  }, [
    motif,
    notificationDateStr,
    dateCheck.valid,
    todayKey,
    durationUnit,
    durationValue,
    cpBeforeDays,
    cpAfterDays,
    alsaceMoselle,
  ]);

  const calc = useMemo(() => {
    const startDate = dateCheck.value ?? new Date();
    const baseEndDate =
      durationUnit === 'months'
        ? addMonthsFrenchPreavis(startDate, Math.max(1, durationValue))
        : addCalendarDays(startDate, Math.max(1, durationValue) - 1);

    const finalEndDate = addCalendarDays(baseEndDate, cpBeforeDays);
    const businessStats = calculateBusinessDays(startDate, finalEndDate, {
      includeHolidays: true,
      includeAlsaceMoselle: alsaceMoselle,
    });

    const endDayOfWeek = finalEndDate.getDay();
    const endsOnWeekend = endDayOfWeek === 0 || endDayOfWeek === 6;

    return {
      startDate,
      baseEndDate,
      finalEndDate,
      calendarDays: businessStats.calendarDays,
      joursOuvres: businessStats.joursOuvres,
      holidaysCount: businessStats.holidaysInPeriod.filter((h) => h.countsAsOuvreReduction)
        .length,
      endsOnWeekend,
    };
  }, [dateCheck.value, durationUnit, durationValue, cpBeforeDays, alsaceMoselle]);

  const handleSelectPreset = (unit: DurationUnit, value: number) => {
    setDurationUnit(unit);
    setDurationValue(value);
    setDurationInput(String(value));
    setDurationError(null);
  };

  const handleCopySummary = async () => {
    const motifLabel = motif === 'demission' ? 'Préavis de démission' : 'Préavis de licenciement';
    const durationLabel = `${durationValue} ${durationUnit === 'months' ? 'mois' : 'jours calendaires'}`;
    const lines = [
      `Simulation ${motifLabel} (France)`,
      `Notification (1ère présentation / remise) : ${formatLongDateFr(calc.startDate)}`,
      `Durée du préavis : ${durationLabel}`,
      ...(cpBeforeDays > 0
        ? [`Report congés payés posés avant notification : +${cpBeforeDays} jours calendaires`]
        : []),
      `=> Date de fin du contrat : ${formatLongDateFr(calc.finalEndDate)} au soir`,
      `Total : ${calc.calendarDays} jours calendaires · ${calc.joursOuvres} jours ouvrés`,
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
    <section aria-label="Calculateur de préavis de démission et licenciement France" className="space-y-6">
      {/* 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:not(:last-child)]:border-b sm:[&>*:nth-child(n+3)]:border-b-0 sm:[&>*:nth-child(odd)]:border-r lg:[&>*]:border-b-0 lg:[&>*:not(:last-child)]:border-r">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Date de fin de contrat (au soir)</p>
            <p className="mt-1.5 text-lg sm:text-xl font-bold text-[#002395] capitalize">
              {dateCheck.valid ? formatLongDateFr(calc.finalEndDate) : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {cpBeforeDays > 0
                ? `Reporté de +${cpBeforeDays} j (fin initiale : ${calc.baseEndDate.toLocaleDateString('fr-FR')})`
                : 'Décompte de date à date (Code du travail)'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Durée totale calendaire</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {dateCheck.valid ? `${calc.calendarDays} j` : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Week-ends et fériés inclus
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Jours ouvrés sur la période</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {dateCheck.valid ? `${calc.joursOuvres} j` : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Dont {calc.holidaysCount} férié{calc.holidaysCount > 1 ? 's' : ''} déduit{calc.holidaysCount > 1 ? 's' : ''}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Impact congés payés</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#C9191E] font-mono tabular-nums">
              +{cpBeforeDays} j
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {cpAfterDays > 0
                ? `${cpAfterDays} j posés après : sans report`
                : 'Seuls les CP posés avant reportent'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Configuration (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#002395]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Paramètres du préavis
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { key: 'demission', label: 'Démission' },
                  { key: 'licenciement', label: 'Licenciement (CDI)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setMotif(opt.key)}
                  className={`px-3 py-1.5 text-xs rounded-md transition-all whitespace-nowrap cursor-pointer ${
                    motif === opt.key
                      ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                      : 'font-medium text-slate-600 hover:text-[#002395]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* Quick Presets */}
            <div className="no-print">
              <p className="text-xs font-medium text-slate-600 mb-2">
                Durées usuelles (conventions collectives &amp; Art. L1234-1)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PRESETS.map((p) => {
                  const active =
                    durationUnit === p.unit && durationValue === p.value && !durationError;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => handleSelectPreset(p.unit, p.value)}
                      className={`p-2.5 text-left rounded-lg border transition-all cursor-pointer ${
                        active
                          ? 'bg-blue-50/70 border-[#002395] text-[#002395]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-[#002395]/40'
                      }`}
                    >
                      <p className="text-xs font-semibold font-mono">{p.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">{p.sub}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pv-date" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Date de notification (1ère présentation LRAR ou remise)
                </label>
                <input
                  data-clarity-mask="true"
                  id="pv-date"
                  type="date"
                  value={notificationDateStr}
                  onChange={(e) => setNotificationDateStr(e.target.value)}
                  aria-invalid={!dateCheck.valid}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    !dateCheck.valid
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {dateCheck.error && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{dateCheck.error}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pv-duration" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Durée personnalisée du préavis
                </label>
                <div className="flex items-center gap-2">
                  <input
                    data-clarity-mask="true"
                    id="pv-duration"
                    type="text"
                    inputMode="numeric"
                    value={durationInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setDurationInput(raw);
                      const maxVal = durationUnit === 'months' ? 12 : 365;
                      const check = validateIntRange(raw, 1, maxVal, 'Durée du préavis');
                      if (!check.valid || check.value === undefined) {
                        setDurationError(check.error || 'Durée invalide.');
                        return;
                      }
                      setDurationError(null);
                      setDurationValue(check.value);
                    }}
                    aria-invalid={Boolean(durationError)}
                    className={`w-24 px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                      durationError
                        ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                        : 'bg-white border-slate-200 focus:ring-[#002395]'
                    }`}
                  />
                  <div className="flex-1 inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {(
                      [
                        { key: 'months', label: 'Mois' },
                        { key: 'days', label: 'Jours' },
                      ] as const
                    ).map((u) => (
                      <button
                        key={u.key}
                        type="button"
                        onClick={() => {
                          setDurationUnit(u.key);
                          const nextVal = u.key === 'months' ? Math.min(12, Math.max(1, durationValue)) : durationValue;
                          setDurationValue(nextVal);
                          setDurationInput(String(nextVal));
                          setDurationError(null);
                        }}
                        className={`flex-1 py-1.5 text-xs rounded-md transition-all cursor-pointer ${
                          durationUnit === u.key
                            ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                            : 'text-slate-600 hover:text-[#002395]'
                        }`}
                      >
                        {u.label}
                      </button>
                    ))}
                  </div>
                </div>
                {durationError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{durationError}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Suspension by Congés Payés */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label htmlFor="pv-cp-before" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Congés payés validés AVANT notification (jours)
                </label>
                <input
                  data-clarity-mask="true"
                  id="pv-cp-before"
                  type="text"
                  inputMode="numeric"
                  value={cpBeforeInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setCpBeforeInput(raw);
                    const check = validateIntRange(raw, 0, 90, 'Congés avant notification', 'j');
                    if (!check.valid || check.value === undefined) {
                      setCpBeforeError(check.error || 'Nombre invalide.');
                      return;
                    }
                    setCpBeforeError(null);
                    setCpBeforeDays(check.value);
                  }}
                  aria-invalid={Boolean(cpBeforeError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    cpBeforeError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Suspendent et prolongent le préavis d&apos;autant de jours calendaires.
                </p>
                {cpBeforeError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{cpBeforeError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="pv-cp-after" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Congés demandés APRÈS notification (jours)
                </label>
                <input
                  data-clarity-mask="true"
                  id="pv-cp-after"
                  type="text"
                  inputMode="numeric"
                  value={cpAfterInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setCpAfterInput(raw);
                    const check = validateIntRange(raw, 0, 90, 'Congés après notification', 'j');
                    if (!check.valid || check.value === undefined) {
                      setCpAfterError(check.error || 'Nombre invalide.');
                      return;
                    }
                    setCpAfterError(null);
                    setCpAfterDays(check.value);
                  }}
                  aria-invalid={Boolean(cpAfterError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    cpAfterError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Ne reportent pas la date de fin (sauf accord exprès de l&apos;employeur).
                </p>
                {cpAfterError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{cpAfterError}</span>
                  </p>
                )}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                data-clarity-mask="true"
                type="checkbox"
                checked={alsaceMoselle}
                onChange={(e) => setAlsaceMoselle(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-[#002395] focus:ring-[#002395]"
              />
              <span>Inclure les jours fériés Alsace-Moselle (Vendredi Saint &amp; 26 décembre)</span>
            </label>
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              {calc.endsOnWeekend
                ? 'La fin tombe un week-end : le contrat s’achève bien à cette date (pas de report automatique).'
                : 'Le préavis se compte en jours calendaires de date à date.'}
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
                  <span>Copier les dates</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Legal Rules & Timeline Reference (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Barème légal &amp; repères clés
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {motif === 'licenciement'
                ? 'Durées minimales légales en cas de licenciement (Art. L1234-1).'
                : 'En cas de démission, la durée dépend de la convention collective ou du contrat.'}
            </p>
          </div>

          <div className="p-5 space-y-3 text-xs">
            <div className="space-y-2 font-mono tabular-nums">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-sans text-slate-600">Licenciement (&lt; 6 mois)</span>
                <span className="text-slate-900 font-medium">Convention / Usage</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-sans text-slate-600">Licenciement (6 mois – 2 ans)</span>
                <span className="text-[#002395] font-semibold">1 mois min.</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-sans text-slate-600">Licenciement (≥ 2 ans)</span>
                <span className="text-[#002395] font-semibold">2 mois min.</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-sans text-slate-600">Démission Cadre (usage)</span>
                <span className="text-slate-900 font-medium">3 mois</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="font-sans text-slate-600">Démission Employé / Ouvrier</span>
                <span className="text-slate-900 font-medium">1 mois</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2 text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-900">Arrêt maladie ordinaire :</strong> ne suspend pas le préavis (la date de fin reste inchangée).
              </p>
              <p>
                <strong className="text-slate-900">Accident du travail / Maladie pro :</strong> suspend le préavis et reporte la date de fin.
              </p>
              <p>
                <strong className="text-slate-900">Dispense par l&apos;employeur :</strong> le salaire reste intégralement payé jusqu&apos;à la fin théorique du préavis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

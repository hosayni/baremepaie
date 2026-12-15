import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarCheck2, Check, Copy } from 'lucide-react';
import { calculateBusinessDays } from '../utils/frenchHolidays';
import {
  loadStoredJson,
  readFiniteNumber,
  readIntInRange,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro, formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange, validateIntRange } from '../utils/validation';

type CpUnit = 'ouvrables' | 'ouvres';
type RttRegime = 'forfait-jours' | 'horaire-39h';

const STORAGE_KEY = 'chronopaie_conges_rtt_v1';

interface StoredCongesRtt {
  unit: CpUnit;
  monthsWorked: number;
  daysTaken: number;
  refAnnualGross: number;
  monthlyGross: number;
  rttYear: number;
  rttRegime: RttRegime;
  alsaceMoselle: boolean;
  forfaitDays: number;
  weeklyHours: number;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

export function CongesRttCalculator({
  focusSection = 'cp',
}: {
  focusSection?: 'cp' | 'rtt';
}) {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredCongesRtt>(STORAGE_KEY);
    const unit = readOneOf<CpUnit>(saved?.unit, ['ouvrables', 'ouvres'], 'ouvrables');
    const monthsWorked = readFiniteNumber(saved?.monthsWorked, 12, 0, 12);
    const maxTaken = unit === 'ouvrables' ? 30 : 25;
    const daysTaken = readFiniteNumber(saved?.daysTaken, 12, 0, maxTaken);
    const refAnnualGross = readFiniteNumber(saved?.refAnnualGross, 28800, 0, 500000);
    const monthlyGross = readFiniteNumber(saved?.monthlyGross, 2400, 0, 100000);
    const rttYear = readOneOf<number>(saved?.rttYear, [2025, 2026, 2027, 2028], 2026);
    const rttRegime = readOneOf<RttRegime>(
      saved?.rttRegime,
      ['forfait-jours', 'horaire-39h'],
      'forfait-jours',
    );
    const alsaceMoselle = typeof saved?.alsaceMoselle === 'boolean' ? saved.alsaceMoselle : false;
    const forfaitDays = readIntInRange(saved?.forfaitDays, 218, 100, 235);
    const weeklyHours = readFiniteNumber(saved?.weeklyHours, 39, 35, 48);

    return {
      unit,
      monthsWorked,
      daysTaken,
      refAnnualGross,
      monthlyGross,
      rttYear,
      rttRegime,
      alsaceMoselle,
      forfaitDays,
      weeklyHours,
    };
  }, []);

  // Section A: Congés Payés & Indemnité CP (Art. L3141-3 & L3141-24)
  const [unit, setUnit] = useState<CpUnit>(initial.unit);
  const [monthsWorked, setMonthsWorked] = useState<number>(initial.monthsWorked);
  const [monthsInput, setMonthsInput] = useState<string>(() => formatInputNum(initial.monthsWorked));
  const [monthsError, setMonthsError] = useState<string | null>(null);

  const [daysTaken, setDaysTaken] = useState<number>(initial.daysTaken);
  const [daysTakenInput, setDaysTakenInput] = useState<string>(() => formatInputNum(initial.daysTaken));
  const [daysTakenError, setDaysTakenError] = useState<string | null>(null);

  const [refAnnualGross, setRefAnnualGross] = useState<number>(initial.refAnnualGross);
  const [refGrossInput, setRefGrossInput] = useState<string>(() => formatInputNum(initial.refAnnualGross));
  const [refGrossError, setRefGrossError] = useState<string | null>(null);

  const [monthlyGross, setMonthlyGross] = useState<number>(initial.monthlyGross);
  const [monthlyInput, setMonthlyInput] = useState<string>(() => formatInputNum(initial.monthlyGross));
  const [monthlyError, setMonthlyError] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  // Section B: Simulateur RTT 2026-2027
  const [rttYear, setRttYear] = useState<number>(initial.rttYear);
  const [rttRegime, setRttRegime] = useState<RttRegime>(initial.rttRegime);
  const [alsaceMoselle, setAlsaceMoselle] = useState<boolean>(initial.alsaceMoselle);

  const [forfaitDays, setForfaitDays] = useState<number>(initial.forfaitDays);
  const [forfaitInput, setForfaitInput] = useState<string>(() => String(initial.forfaitDays));
  const [forfaitError, setForfaitError] = useState<string | null>(null);

  const [weeklyHours, setWeeklyHours] = useState<number>(initial.weeklyHours);
  const [weeklyInput, setWeeklyInput] = useState<string>(() => formatInputNum(initial.weeklyHours));
  const [weeklyError, setWeeklyError] = useState<string | null>(null);

  useEffect(() => {
    saveStoredJson<StoredCongesRtt>(STORAGE_KEY, {
      unit,
      monthsWorked,
      daysTaken,
      refAnnualGross,
      monthlyGross,
      rttYear,
      rttRegime,
      alsaceMoselle,
      forfaitDays,
      weeklyHours,
    });
  }, [
    unit,
    monthsWorked,
    daysTaken,
    refAnnualGross,
    monthlyGross,
    rttYear,
    rttRegime,
    alsaceMoselle,
    forfaitDays,
    weeklyHours,
  ]);

  // Acquisition: 2.5 jours ouvrables/mois (max 30) or ~2.0833 jours ouvrés/mois (max 25)
  const rawAcquired = unit === 'ouvrables' ? monthsWorked * 2.5 : (monthsWorked * 25) / 12;
  const acquiredDays = Math.min(unit === 'ouvrables' ? 30 : 25, Math.ceil(rawAcquired));
  const monthWorkingDivisor = unit === 'ouvrables' ? 26 : 21.67;

  // Indemnité CP: Règle du 1/10e vs Maintien de salaire
  const indTenth =
    acquiredDays > 0 ? roundCents((refAnnualGross / 10) * (daysTaken / acquiredDays)) : 0;
  const indMaintien = roundCents(monthlyGross * (daysTaken / monthWorkingDivisor));
  const bestIndemnite = Math.max(indTenth, indMaintien);
  const bestMethod = indTenth >= indMaintien ? 'Règle du 1/10e' : 'Maintien de salaire';

  // RTT Calculation using exact French holidays for the chosen year
  const rttStats = useMemo(() => {
    const start = new Date(rttYear, 0, 1);
    const end = new Date(rttYear, 11, 31);
    const yearStats = calculateBusinessDays(start, end, {
      includeHolidays: true,
      includeAlsaceMoselle: alsaceMoselle,
    });
    const weekdayHolidaysCount = yearStats.holidaysInPeriod.filter((h) => h.countsAsOuvreReduction).length;
    const forfaitRtt = Math.max(0, yearStats.joursOuvres - 25 - forfaitDays);

    // Horaire regime (e.g. 39h/sem): extra weekly hours × ~45.4 actual working weeks (excl. 5 weeks CP + ~1.6 weeks holidays) / daily hours
    const extraHoursPerWeek = Math.max(0, weeklyHours - 35);
    const actualWorkingWeeks = yearStats.joursOuvres / 5 - 5; // 5 weeks CP
    const annualExtraHours = Math.max(0, extraHoursPerWeek * actualWorkingWeeks);
    const dailyHours = weeklyHours / 5;
    const horaireRttDays = dailyHours > 0 ? Math.round((annualExtraHours / dailyHours) * 10) / 10 : 0;

    return {
      calendarDays: yearStats.calendarDays,
      weekendDays: yearStats.weekendDays,
      joursOuvres: yearStats.joursOuvres,
      weekdayHolidaysCount,
      forfaitRtt,
      annualExtraHours: Math.round(annualExtraHours * 10) / 10,
      horaireRttDays,
    };
  }, [rttYear, alsaceMoselle, forfaitDays, weeklyHours]);

  const unitDisplay = unit === 'ouvrables' ? 'ouvrables' : 'ouvrés';

  const handleCopySummary = async () => {
    const lines = [
      `Simulation Congés Payés & RTT (France ${rttYear})`,
      `Acquis : ${acquiredDays} jours ${unitDisplay} (${formatFrenchNumber(monthsWorked, 1)} mois travaillés)`,
      `Indemnité pour ${daysTaken} jours pris :`,
      `- Règle du 1/10e : ${formatEuro(indTenth)}`,
      `- Maintien de salaire : ${formatEuro(indMaintien)}`,
      `=> Montant légal retenu (${bestMethod}) : ${formatEuro(bestIndemnite)} brut`,
      `RTT ${rttYear} (${rttRegime === 'forfait-jours' ? `Forfait ${forfaitDays}j` : `${weeklyHours}h/sem`}) : ${
        rttRegime === 'forfait-jours' ? `${rttStats.forfaitRtt} jours` : `${formatFrenchNumber(rttStats.horaireRttDays, 1)} jours (${formatFrenchNumber(rttStats.annualExtraHours, 1)} h)`
      }`,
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
    <section aria-label="Calculateur de congés payés, indemnité CP et RTT France" className="space-y-6">
      {/* Top 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Congés acquis ({unitDisplay})</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#002395] font-mono tabular-nums">
              {acquiredDays} j
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Base {unit === 'ouvrables' ? '2,5 j/mois (max 30)' : '2,08 j/mois (max 25)'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Indemnité CP retenue</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatEuro(bestIndemnite)}
            </p>
            <p className="mt-1 text-xs text-[#002395] font-medium">
              {bestMethod} (le plus favorable)
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Comparatif 1/10e vs Maintien</p>
            <p className="mt-1.5 text-lg sm:text-xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(indTenth)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Maintien : {formatEuro(indMaintien)}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">RTT estimés ({rttYear})</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#C9191E] font-mono tabular-nums">
              {rttRegime === 'forfait-jours'
                ? `${rttStats.forfaitRtt} j`
                : `${formatFrenchNumber(rttStats.horaireRttDays, 1)} j`}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {rttRegime === 'forfait-jours'
                ? `Forfait ${forfaitDays} j · ${rttStats.weekdayHolidaysCount} fériés sem.`
                : `${formatFrenchNumber(rttStats.annualExtraHours, 1)} h d'écart / an`}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Indemnité de Congés Payés */}
        <div
          className={`bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200 ${
            focusSection === 'rtt' ? 'order-2 lg:col-span-6' : 'order-1 lg:col-span-7'
          }`}
        >
          <div className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarCheck2 className="w-4 h-4 text-[#002395]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Calcul &amp; Indemnité de Congés Payés
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { key: 'ouvrables', label: 'Ouvrables (Lun–Sam)' },
                  { key: 'ouvres', label: 'Ouvrés (Lun–Ven)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setUnit(opt.key);
                    if (opt.key === 'ouvres' && daysTaken > 25) {
                      setDaysTaken(25);
                      setDaysTakenInput('25');
                    }
                  }}
                  className={`px-3 py-1.5 text-xs rounded-md transition-all duration-150 whitespace-nowrap cursor-pointer ${
                    unit === opt.key
                      ? 'bg-white text-[#002395] shadow-xs font-semibold border-b-2 border-[#002395]'
                      : 'font-medium text-slate-600 hover:text-[#002395] hover:bg-white/60'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cp-months" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Mois travaillés (période réf. 0–12)
                </label>
                <input
                  data-clarity-mask="true"
                  id="cp-months"
                  type="text"
                  inputMode="decimal"
                  value={monthsInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setMonthsInput(raw);
                    const check = validateDecimalRange(raw, 0, 12, 'Mois travaillés', '12');
                    if (!check.valid || check.value === undefined) {
                      setMonthsError(check.error || 'Nombre invalide.');
                      return;
                    }
                    setMonthsError(null);
                    setMonthsWorked(check.value);
                  }}
                  aria-invalid={Boolean(monthsError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    monthsError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {monthsError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{monthsError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cp-taken" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Jours de congés pris / soldés ({unitDisplay})
                </label>
                <input
                  data-clarity-mask="true"
                  id="cp-taken"
                  type="text"
                  inputMode="decimal"
                  value={daysTakenInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setDaysTakenInput(raw);
                    const maxD = unit === 'ouvrables' ? 30 : 25;
                    const check = validateDecimalRange(raw, 0, maxD, 'Jours pris', '12');
                    if (!check.valid || check.value === undefined) {
                      setDaysTakenError(check.error || 'Nombre invalide.');
                      return;
                    }
                    setDaysTakenError(null);
                    setDaysTaken(check.value);
                  }}
                  aria-invalid={Boolean(daysTakenError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    daysTakenError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {daysTakenError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{daysTakenError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cp-ref-gross" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Brut cumulé période réf. (1er juin – 31 mai)
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    refGrossError
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    id="cp-ref-gross"
                    type="text"
                    inputMode="decimal"
                    value={refGrossInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setRefGrossInput(raw);
                      const check = validateDecimalRange(raw, 0, 500000, 'Brut de référence', '28800');
                      if (!check.valid || check.value === undefined) {
                        setRefGrossError(check.error || 'Montant invalide.');
                        return;
                      }
                      setRefGrossError(null);
                      setRefAnnualGross(check.value);
                    }}
                    aria-invalid={Boolean(refGrossError)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1.5">€</span>
                </div>
                {refGrossError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{refGrossError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cp-monthly" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Salaire mensuel brut actuel
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    monthlyError
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    id="cp-monthly"
                    type="text"
                    inputMode="decimal"
                    value={monthlyInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setMonthlyInput(raw);
                      const check = validateDecimalRange(raw, 0, 100000, 'Salaire mensuel', '2400');
                      if (!check.valid || check.value === undefined) {
                        setMonthlyError(check.error || 'Montant invalide.');
                        return;
                      }
                      setMonthlyError(null);
                      setMonthlyGross(check.value);
                    }}
                    aria-invalid={Boolean(monthlyError)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1.5">€</span>
                </div>
                {monthlyError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{monthlyError}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Method comparison */}
            <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div
                className={`p-3.5 rounded-lg border ${
                  indTenth >= indMaintien
                    ? 'bg-blue-50/60 border-[#002395]/30'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">1. Règle du 1/10e</span>
                  {indTenth >= indMaintien && (
                    <span className="font-semibold text-[#002395]">Retenue</span>
                  )}
                </div>
                <p className="mt-1 font-mono text-base font-bold text-[#002395] tabular-nums">
                  {formatEuro(indTenth)}
                </p>
                <p className="mt-0.5 text-slate-500">10% du brut de réf. au prorata des jours pris</p>
              </div>

              <div
                className={`p-3.5 rounded-lg border ${
                  indMaintien > indTenth
                    ? 'bg-blue-50/60 border-[#002395]/30'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">2. Maintien de salaire</span>
                  {indMaintien > indTenth && (
                    <span className="font-semibold text-[#002395]">Retenue</span>
                  )}
                </div>
                <p className="mt-1 font-mono text-base font-bold text-slate-900 tabular-nums">
                  {formatEuro(indMaintien)}
                </p>
                <p className="mt-0.5 text-slate-500">
                  Base moyenne {formatFrenchNumber(monthWorkingDivisor, unit === 'ouvrables' ? 0 : 2)} j {unitDisplay}/mois
                </p>
              </div>
            </div>
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Art. L3141-24 : l&apos;employeur doit appliquer la méthode la plus avantageuse.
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
                  <span>Copier le calcul</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Calculateur RTT 2026-2027 */}
        <div
          className={`bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200 ${
            focusSection === 'rtt' ? 'order-1 lg:col-span-6' : 'order-2 lg:col-span-5'
          }`}
        >
          <div className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Calculateur RTT ({rttYear})</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Décompte exact avec jours fériés français.
              </p>
            </div>
            <select
              aria-label="Année RTT"
              value={rttYear}
              onChange={(e) => setRttYear(Number(e.target.value))}
              className="px-2.5 py-1.5 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002395]"
            >
              {[2025, 2026, 2027, 2028].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="p-5 space-y-4">
            <div className="inline-flex w-full items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { key: 'forfait-jours', label: 'Forfait jours (218 j)' },
                  { key: 'horaire-39h', label: 'Régime horaire (39h)' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setRttRegime(opt.key)}
                  className={`flex-1 px-2.5 py-1.5 text-xs rounded-md transition-all cursor-pointer ${
                    rttRegime === opt.key
                      ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                      : 'text-slate-600 hover:text-[#002395]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {rttRegime === 'forfait-jours' ? (
              <div>
                <label htmlFor="rtt-forfait" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Jours du forfait annuel (plafond légal : 218 j)
                </label>
                <input
                  data-clarity-mask="true"
                  id="rtt-forfait"
                  type="text"
                  inputMode="numeric"
                  value={forfaitInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setForfaitInput(raw);
                    const check = validateIntRange(raw, 100, 235, 'Forfait jours', 'j');
                    if (!check.valid || check.value === undefined) {
                      setForfaitError(check.error || 'Nombre invalide.');
                      return;
                    }
                    setForfaitError(null);
                    setForfaitDays(check.value);
                  }}
                  aria-invalid={Boolean(forfaitError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    forfaitError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {forfaitError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{forfaitError}</span>
                  </p>
                )}
              </div>
            ) : (
              <div>
                <label htmlFor="rtt-weekly" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Durée hebdomadaire travaillée (ex: 37h, 39h)
                </label>
                <input
                  data-clarity-mask="true"
                  id="rtt-weekly"
                  type="text"
                  inputMode="decimal"
                  value={weeklyInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setWeeklyInput(raw);
                    const check = validateDecimalRange(raw, 35, 48, 'Heures hebdomadaires', '39');
                    if (!check.valid || check.value === undefined) {
                      setWeeklyError(check.error || 'Durée invalide.');
                      return;
                    }
                    setWeeklyError(null);
                    setWeeklyHours(check.value);
                  }}
                  aria-invalid={Boolean(weeklyError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    weeklyError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {weeklyError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{weeklyError}</span>
                  </p>
                )}
              </div>
            )}

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                data-clarity-mask="true"
                type="checkbox"
                checked={alsaceMoselle}
                onChange={(e) => setAlsaceMoselle(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-[#002395] focus:ring-[#002395]"
              />
              <span>Inclure Alsace-Moselle (Vendredi Saint &amp; 26 déc.)</span>
            </label>

            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs font-mono tabular-nums">
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Jours calendaires ({rttYear})</span>
                <span>{rttStats.calendarDays} j</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Samedis &amp; dimanches</span>
                <span>- {rttStats.weekendDays} j</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Jours fériés en semaine</span>
                <span>- {rttStats.weekdayHolidaysCount} j</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Congés payés (5 semaines)</span>
                <span>- 25 j</span>
              </div>
              {rttRegime === 'forfait-jours' && (
                <div className="flex justify-between text-slate-600">
                  <span className="font-sans">Forfait annuel travaillé</span>
                  <span>- {forfaitDays} j</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-[#002395]">
                <span className="font-sans text-slate-900">Jours de RTT ({rttYear})</span>
                <span>
                  {rttRegime === 'forfait-jours'
                    ? `${rttStats.forfaitRtt} jours`
                    : `${formatFrenchNumber(rttStats.horaireRttDays, 1)} jours`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

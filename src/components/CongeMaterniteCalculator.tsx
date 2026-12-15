import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Baby,
  CalendarDays,
  Check,
  Copy,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { toDateKey } from '../utils/frenchHolidays';
import {
  loadStoredJson,
  readFiniteNumber,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro, formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange, validateIsoDate } from '../utils/validation';
import { MobileStickyResult } from './MobileStickyResult';

type MaternitySituation = '0-1' | '2-plus' | 'jumeaux' | 'triples';
type ReportWeeks = 0 | 1 | 2 | 3;

const STORAGE_KEY = 'baremepaie_conge_maternite_v1';
const PMSS_2026 = 4005;
const CPAM_ABATTEMENT = 0.21;
const CSG_CRDS_RATE = 0.067;

const SITUATION_CONFIG: Record<
  MaternitySituation,
  {
    label: string;
    sub: string;
    totalWeeks: number;
    prenatalWeeks: number;
    postnatalWeeks: number;
  }
> = {
  '0-1': {
    label: '1er ou 2e enfant',
    sub: '16 sem. (6 pré + 10 post)',
    totalWeeks: 16,
    prenatalWeeks: 6,
    postnatalWeeks: 10,
  },
  '2-plus': {
    label: '3e enfant ou plus',
    sub: '26 sem. (8 pré + 18 post)',
    totalWeeks: 26,
    prenatalWeeks: 8,
    postnatalWeeks: 18,
  },
  jumeaux: {
    label: 'Jumeaux',
    sub: '34 sem. (12 pré + 22 post)',
    totalWeeks: 34,
    prenatalWeeks: 12,
    postnatalWeeks: 22,
  },
  triples: {
    label: 'Triplés ou plus',
    sub: '46 sem. (24 pré + 22 post)',
    totalWeeks: 46,
    prenatalWeeks: 24,
    postnatalWeeks: 22,
  },
};

interface StoredMaternity {
  dpaDateStr: string;
  situation: MaternitySituation;
  includePathoPrenatal: boolean;
  reportWeeks: ReportWeeks;
  salaryM1: number;
  salaryM2: number;
  salaryM3: number;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

function addCalendarDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function getDefaultDpaKey(): string {
  const now = new Date();
  return toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 120));
}

function formatLongDateFr(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatShortDateFr(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function CongeMaterniteCalculator() {
  const defaultDpaKey = useMemo(() => getDefaultDpaKey(), []);

  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredMaternity>(STORAGE_KEY);
    const savedDpa =
      typeof saved?.dpaDateStr === 'string' && validateIsoDate(saved.dpaDateStr).valid
        ? saved.dpaDateStr
        : defaultDpaKey;
    return {
      dpaDateStr: savedDpa,
      situation: readOneOf<MaternitySituation>(
        saved?.situation,
        ['0-1', '2-plus', 'jumeaux', 'triples'],
        '0-1',
      ),
      includePathoPrenatal:
        typeof saved?.includePathoPrenatal === 'boolean' ? saved.includePathoPrenatal : false,
      reportWeeks: readOneOf<ReportWeeks>(saved?.reportWeeks, [0, 1, 2, 3], 0),
      salaryM1: readFiniteNumber(saved?.salaryM1, 2800, 0, 25000),
      salaryM2: readFiniteNumber(saved?.salaryM2, 2800, 0, 25000),
      salaryM3: readFiniteNumber(saved?.salaryM3, 2800, 0, 25000),
    };
  }, [defaultDpaKey]);

  const [dpaDateStr, setDpaDateStr] = useState<string>(initial.dpaDateStr);
  const [situation, setSituation] = useState<MaternitySituation>(initial.situation);
  const [includePathoPrenatal, setIncludePathoPrenatal] = useState<boolean>(
    initial.includePathoPrenatal,
  );
  const [reportWeeks, setReportWeeks] = useState<ReportWeeks>(initial.reportWeeks);

  const [salaryM1, setSalaryM1] = useState<number>(initial.salaryM1);
  const [salaryM1Input, setSalaryM1Input] = useState<string>(() =>
    formatInputNum(initial.salaryM1),
  );
  const [salaryM1Error, setSalaryM1Error] = useState<string | null>(null);

  const [salaryM2, setSalaryM2] = useState<number>(initial.salaryM2);
  const [salaryM2Input, setSalaryM2Input] = useState<string>(() =>
    formatInputNum(initial.salaryM2),
  );
  const [salaryM2Error, setSalaryM2Error] = useState<string | null>(null);

  const [salaryM3, setSalaryM3] = useState<number>(initial.salaryM3);
  const [salaryM3Input, setSalaryM3Input] = useState<string>(() =>
    formatInputNum(initial.salaryM3),
  );
  const [salaryM3Error, setSalaryM3Error] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  const dpaCheck = useMemo(
    () => validateIsoDate(dpaDateStr, "Date prévue d'accouchement (DPA)"),
    [dpaDateStr],
  );

  useEffect(() => {
    saveStoredJson<StoredMaternity>(STORAGE_KEY, {
      dpaDateStr: dpaCheck.valid ? dpaDateStr : defaultDpaKey,
      situation,
      includePathoPrenatal,
      reportWeeks,
      salaryM1,
      salaryM2,
      salaryM3,
    });
  }, [
    dpaDateStr,
    dpaCheck.valid,
    defaultDpaKey,
    situation,
    includePathoPrenatal,
    reportWeeks,
    salaryM1,
    salaryM2,
    salaryM3,
  ]);

  const calc = useMemo(() => {
    const cfg = SITUATION_CONFIG[situation];
    const effectiveReportWeeks = includePathoPrenatal ? 0 : reportWeeks;
    const prenatalWeeksEff = cfg.prenatalWeeks - effectiveReportWeeks;
    const postnatalWeeksEff = cfg.postnatalWeeks + effectiveReportWeeks;

    const prenatalDays = prenatalWeeksEff * 7;
    const postnatalDays = postnatalWeeksEff * 7;
    const pathoDays = includePathoPrenatal ? 14 : 0;
    const totalCalendarDays = pathoDays + prenatalDays + postnatalDays;
    const totalWeeks = totalCalendarDays / 7;

    const dpaDate = dpaCheck.value ?? new Date();
    const prenatalStart = addCalendarDays(dpaDate, -prenatalDays);
    const leaveStart = includePathoPrenatal ? addCalendarDays(prenatalStart, -14) : prenatalStart;
    const leaveEnd = addCalendarDays(dpaDate, postnatalDays - 1);
    const returnDate = addCalendarDays(dpaDate, postnatalDays);

    const cappedM1 = Math.min(salaryM1, PMSS_2026);
    const cappedM2 = Math.min(salaryM2, PMSS_2026);
    const cappedM3 = Math.min(salaryM3, PMSS_2026);
    const cappedTotal3Months = roundCents(cappedM1 + cappedM2 + cappedM3);
    const isPmssCapped =
      salaryM1 > PMSS_2026 || salaryM2 > PMSS_2026 || salaryM3 > PMSS_2026;

    const sjb = cappedTotal3Months / 91.25;
    const ijssBrutJour = roundCents(sjb * (1 - CPAM_ABATTEMENT));
    const ijssNetJour = roundCents(ijssBrutJour * (1 - CSG_CRDS_RATE));
    const ijssNetMois30 = roundCents(ijssNetJour * 30);
    const ijssNetTotal = roundCents(ijssNetJour * totalCalendarDays);

    return {
      cfg,
      effectiveReportWeeks,
      prenatalWeeksEff,
      postnatalWeeksEff,
      prenatalDays,
      postnatalDays,
      pathoDays,
      totalCalendarDays,
      totalWeeks,
      dpaDate,
      prenatalStart,
      leaveStart,
      leaveEnd,
      returnDate,
      cappedTotal3Months,
      isPmssCapped,
      sjb,
      ijssBrutJour,
      ijssNetJour,
      ijssNetMois30,
      ijssNetTotal,
    };
  }, [
    situation,
    includePathoPrenatal,
    reportWeeks,
    dpaCheck.value,
    salaryM1,
    salaryM2,
    salaryM3,
  ]);

  const handleApplyM1ToAll = () => {
    setSalaryM2(salaryM1);
    setSalaryM2Input(formatInputNum(salaryM1));
    setSalaryM2Error(null);
    setSalaryM3(salaryM1);
    setSalaryM3Input(formatInputNum(salaryM1));
    setSalaryM3Error(null);
  };

  const handleCopySummary = async () => {
    const lines = [
      `Calendrier Congé Maternité & IJSS CPAM 2026 (${calc.cfg.label})`,
      `Date prévue d'accouchement (DPA) : ${formatLongDateFr(calc.dpaDate)}`,
      `Début du congé${includePathoPrenatal ? ' (avec patho +14 j)' : ''} : ${formatLongDateFr(calc.leaveStart)}`,
      ...(includePathoPrenatal
        ? [`Début congé prénatal légal : ${formatLongDateFr(calc.prenatalStart)}`]
        : []),
      `Dernier jour de congé : ${formatLongDateFr(calc.leaveEnd)}`,
      `Date de reprise du travail : ${formatLongDateFr(calc.returnDate)}`,
      `Durée totale : ${calc.totalWeeks} semaines (${calc.totalCalendarDays} jours calendaires)`,
      `---`,
      `IJSS nette estimée : ${formatEuro(calc.ijssNetJour)} / jour (${formatEuro(calc.ijssNetMois30)} / 30 jours)`,
      `Cumul net estimé sur le congé : ${formatEuro(calc.ijssNetTotal)} (avant PAS)`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  const handleReset = () => {
    setDpaDateStr(defaultDpaKey);
    setSituation('0-1');
    setIncludePathoPrenatal(false);
    setReportWeeks(0);
    setSalaryM1(2800);
    setSalaryM1Input('2800');
    setSalaryM1Error(null);
    setSalaryM2(2800);
    setSalaryM2Input('2800');
    setSalaryM2Error(null);
    setSalaryM3(2800);
    setSalaryM3Input('2800');
    setSalaryM3Error(null);
    setCopiedSummary(false);
  };

  const pathoPct =
    calc.totalCalendarDays > 0 ? (calc.pathoDays / calc.totalCalendarDays) * 100 : 0;
  const prenatalPct =
    calc.totalCalendarDays > 0 ? (calc.prenatalDays / calc.totalCalendarDays) * 100 : 0;
  const postnatalPct = Math.max(0, 100 - pathoPct - prenatalPct);

  return (
    <section
      aria-label="Simulateur Congé Maternité et IJSS CPAM 2026"
      className="space-y-6 pb-24 lg:pb-0"
    >
      {/* Top 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:not(:last-child)]:border-b sm:[&>*:nth-child(n+3)]:border-b-0 sm:[&>*:nth-child(odd)]:border-r lg:[&>*]:border-b-0 lg:[&>*:not(:last-child)]:border-r">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Début du congé</p>
            <p className="mt-1.5 text-lg sm:text-xl font-bold text-[#002395] capitalize">
              {dpaCheck.valid ? formatLongDateFr(calc.leaveStart) : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {includePathoPrenatal
                ? `Patho +14 j (prénatal le ${formatShortDateFr(calc.prenatalStart)})`
                : `${calc.prenatalWeeksEff} sem. avant la DPA`}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Date de reprise du travail</p>
            <p className="mt-1.5 text-lg sm:text-xl font-bold text-slate-900 capitalize">
              {dpaCheck.valid ? formatLongDateFr(calc.returnDate) : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Dernier jour de congé : {dpaCheck.valid ? formatShortDateFr(calc.leaveEnd) : '—'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Durée totale du congé</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {calc.totalWeeks} sem.
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {calc.totalCalendarDays} jours calendaires (0 j carence)
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">IJSS nette CPAM estimée</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatEuro(calc.ijssNetJour)} / j
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Soit {formatEuro(calc.ijssNetMois30)} / 30 jours (avant PAS)
            </p>
          </div>
        </div>

        {/* Visual Timeline Bar */}
        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden flex">
            {calc.pathoDays > 0 && (
              <div
                className="h-full bg-[#ED2939] transition-all duration-200"
                style={{ width: `${pathoPct}%` }}
              />
            )}
            <div
              className="h-full bg-[#002395]/75 transition-all duration-200"
              style={{ width: `${prenatalPct}%` }}
            />
            <div
              className="h-full bg-emerald-600 transition-all duration-200"
              style={{ width: `${postnatalPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 shrink-0">
            {calc.pathoDays > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#ED2939]" aria-hidden="true" />
                Patho ({calc.pathoDays} j)
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#002395]/75" aria-hidden="true" />
              Prénatal ({calc.prenatalWeeksEff} sem.)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
              Postnatal ({calc.postnatalWeeksEff} sem.)
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Baby className="w-4 h-4 text-[#002395]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Paramètres du congé maternité 2026
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500">Art. L1225-17</span>
          </div>

          <div className="p-5 space-y-5">
            {/* DPA + Situation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="maternite-dpa" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Date prévue d&apos;accouchement (DPA)
                </label>
                <input
                  data-clarity-mask="true"
                  id="maternite-dpa"
                  type="date"
                  value={dpaDateStr}
                  onChange={(e) => setDpaDateStr(e.target.value)}
                  aria-invalid={!dpaCheck.valid}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    !dpaCheck.valid
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {!dpaCheck.valid && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{dpaCheck.error}</span>
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-slate-600 mb-1.5">
                  Report prénatal → postnatal (avis médical)
                </p>
                <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                  {([0, 1, 2, 3] as const).map((w) => {
                    const disabled = includePathoPrenatal && w > 0;
                    const active = calc.effectiveReportWeeks === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        disabled={disabled}
                        onClick={() => setReportWeeks(w)}
                        className={`px-2 py-1.5 text-xs rounded-md transition-all cursor-pointer ${
                          disabled
                            ? 'text-slate-400 cursor-not-allowed'
                            : active
                              ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                              : 'text-slate-600 hover:text-[#002395]'
                        }`}
                      >
                        {w === 0 ? 'Aucun' : `+${w} s.`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Family Situation Presets */}
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">
                Nombre d&apos;enfants déjà à charge / grossesse
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(Object.keys(SITUATION_CONFIG) as MaternitySituation[]).map((key) => {
                  const cfg = SITUATION_CONFIG[key];
                  const active = situation === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSituation(key)}
                      className={`p-2.5 text-left rounded-lg border transition-all cursor-pointer ${
                        active
                          ? 'bg-blue-50/70 border-[#002395] text-[#002395]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-[#002395]/40'
                      }`}
                    >
                      <p className="text-xs font-semibold">{cfg.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{cfg.sub}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pathological Leave Checkbox */}
            <div className="space-y-2">
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  data-clarity-mask="true"
                  type="checkbox"
                  checked={includePathoPrenatal}
                  onChange={(e) => setIncludePathoPrenatal(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-[#002395] focus:ring-[#002395]"
                />
                <span>
                  Inclure le <strong>congé pathologique prénatal (+14 jours)</strong> prescrit avant
                  le congé maternité (indemnisé au taux maternité sans carence)
                </span>
              </label>
              {includePathoPrenatal && reportWeeks > 0 && (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Un arrêt maladie ou congé pathologique pendant la période prénatale annule le
                  report vers le congé postnatal : le décompte est réajusté automatiquement.
                </p>
              )}
            </div>

            {/* 3 Last Monthly Gross Salaries */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    3 derniers salaires bruts mensuels (avant le congé)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Plafonnés individuellement au PMSS 2026 ({formatEuro(PMSS_2026)}/mois).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleApplyM1ToAll}
                  className="text-[11px] font-semibold text-[#002395] hover:underline cursor-pointer"
                >
                  Appliquer Mois -1 aux 3 mois
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: 'mat-sal-1',
                      label: 'Mois -1 (brut €)',
                      value: salaryM1Input,
                      error: salaryM1Error,
                      onChange: (raw: string) => {
                        setSalaryM1Input(raw);
                        const check = validateDecimalRange(raw, 0, 25000, 'Salaire Mois -1', '2800');
                        if (!check.valid || check.value === undefined) {
                          setSalaryM1Error(check.error || 'Montant invalide.');
                          return;
                        }
                        setSalaryM1Error(null);
                        setSalaryM1(check.value);
                      },
                    },
                    {
                      id: 'mat-sal-2',
                      label: 'Mois -2 (brut €)',
                      value: salaryM2Input,
                      error: salaryM2Error,
                      onChange: (raw: string) => {
                        setSalaryM2Input(raw);
                        const check = validateDecimalRange(raw, 0, 25000, 'Salaire Mois -2', '2800');
                        if (!check.valid || check.value === undefined) {
                          setSalaryM2Error(check.error || 'Montant invalide.');
                          return;
                        }
                        setSalaryM2Error(null);
                        setSalaryM2(check.value);
                      },
                    },
                    {
                      id: 'mat-sal-3',
                      label: 'Mois -3 (brut €)',
                      value: salaryM3Input,
                      error: salaryM3Error,
                      onChange: (raw: string) => {
                        setSalaryM3Input(raw);
                        const check = validateDecimalRange(raw, 0, 25000, 'Salaire Mois -3', '2800');
                        if (!check.valid || check.value === undefined) {
                          setSalaryM3Error(check.error || 'Montant invalide.');
                          return;
                        }
                        setSalaryM3Error(null);
                        setSalaryM3(check.value);
                      },
                    },
                  ] as const
                ).map((field) => (
                  <div key={field.id}>
                    <label htmlFor={field.id} className="block text-xs font-medium text-slate-600 mb-1">
                      {field.label}
                    </label>
                    <div
                      className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                        field.error
                          ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                          : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                      }`}
                    >
                      <input
                        data-clarity-mask="true"
                        id={field.id}
                        type="text"
                        inputMode="decimal"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        aria-invalid={Boolean(field.error)}
                        className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                      />
                      <span className="text-xs text-slate-500 ml-1">€</span>
                    </div>
                    {field.error && (
                      <p role="alert" className="mt-1 flex items-start gap-1 text-[11px] font-medium text-[#C9191E]">
                        <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{field.error}</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Plafond CPAM 2026 : max 104,02 € brut/j (97,05 € net/j).
            </p>
            <div className="no-print flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395]/40 hover:text-[#002395] rounded-md transition-colors cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copier le calendrier</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395]/40 hover:text-[#002395] rounded-md transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395]/40 hover:text-[#002395] rounded-md transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Réinitialiser</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Detailed Calendar & IJSS Ledger (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#002395]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Calendrier &amp; détail IJSS 2026
              </h2>
              <p className="text-xs text-slate-500">
                Versement CPAM tous les 14 jours sans délai de carence.
              </p>
            </div>
          </div>

          <div className="p-5 space-y-2.5 text-xs">
            {includePathoPrenatal && (
              <div className="flex justify-between gap-3 text-slate-700">
                <span>Début pathologique (+14 j)</span>
                <span className="font-mono font-semibold text-[#C9191E] capitalize">
                  {dpaCheck.valid ? formatShortDateFr(calc.leaveStart) : '—'}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-3 text-slate-700">
              <span>Début congé prénatal ({calc.prenatalWeeksEff} sem.)</span>
              <span className="font-mono font-semibold text-[#002395]">
                {dpaCheck.valid ? formatShortDateFr(calc.prenatalStart) : '—'}
              </span>
            </div>
            <div className="flex justify-between gap-3 text-slate-700">
              <span>Date prévue d&apos;accouchement (DPA)</span>
              <span className="font-mono font-semibold text-slate-900">
                {dpaCheck.valid ? formatShortDateFr(calc.dpaDate) : '—'}
              </span>
            </div>
            <div className="flex justify-between gap-3 text-slate-700">
              <span>Fin du congé postnatal ({calc.postnatalWeeksEff} sem.)</span>
              <span className="font-mono font-semibold text-slate-900">
                {dpaCheck.valid ? formatShortDateFr(calc.leaveEnd) : '—'}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between gap-3 font-semibold text-emerald-700">
              <span>Date de reprise du travail</span>
              <span className="font-mono">{dpaCheck.valid ? formatShortDateFr(calc.returnDate) : '—'}</span>
            </div>
          </div>

          <div className="p-5 space-y-2.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">Total 3 salaires retenus (plaf. PMSS)</span>
              <span className="font-semibold text-slate-900">
                {formatEuro(calc.cappedTotal3Months)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">Salaire journalier de base (÷ 91,25)</span>
              <span>{formatEuro(calc.sjb)} / j</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">IJSS brute après abattement (79 %)</span>
              <span>{formatEuro(calc.ijssBrutJour)} / j</span>
            </div>
            <div className="flex justify-between text-[#C9191E]">
              <span className="font-sans">CSG / CRDS retenues (6,7 %)</span>
              <span>- {formatEuro(roundCents(calc.ijssBrutJour - calc.ijssNetJour))} / j</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-[#002395]">
              <span className="font-sans text-slate-900">IJSS nette estimée / jour</span>
              <span>{formatEuro(calc.ijssNetJour)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span className="font-sans">Cumul net estimé ({calc.totalCalendarDays} j)</span>
              <span>{formatEuro(calc.ijssNetTotal)}</span>
            </div>
          </div>

          <div className="p-5 text-[11px] text-slate-500 leading-relaxed space-y-1.5">
            {calc.isPmssCapped && (
              <p className="text-[#002395] font-medium">
                Au moins un salaire saisi dépasse le PMSS 2026 ({formatEuro(PMSS_2026)}) : la CPAM
                plafonne l&apos;IJSS à 104,02 € brut/j (97,05 € net/j).
              </p>
            )}
            <p>
              <strong className="text-slate-700">Maintien de salaire :</strong> de nombreuses
              conventions collectives (Syntec, Banque, Métallurgie…) prévoient le maintien à 100 %
              du salaire net par l&apos;employeur (subrogation), y compris au-delà du PMSS.
            </p>
          </div>
        </div>
      </div>

      <MobileStickyResult
        label="Reprise / IJSS nette"
        value={`${dpaCheck.valid ? formatShortDateFr(calc.returnDate) : '—'} · ${formatEuro(calc.ijssNetJour)}/j`}
      />
    </section>
  );
}

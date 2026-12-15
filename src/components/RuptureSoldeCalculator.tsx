import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw, Scale } from 'lucide-react';
import {
  loadStoredJson,
  readFiniteNumber,
  readIntInRange,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro, formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange, validateIntRange } from '../utils/validation';
import { MobileStickyResult } from './MobileStickyResult';

export type DepartureType =
  | 'rupture'
  | 'licenciement'
  | 'cdd'
  | 'demission'
  | 'retraite-volontaire'
  | 'retraite-employeur';

type ConventionMode = 'legal' | 'syntec-cadre' | 'syntec-etam';

const STORAGE_KEY = 'chronopaie_rupture_solde_v1';

interface StoredRuptureSolde {
  departureType: DepartureType;
  conventionMode: ConventionMode;
  avg12: number;
  avg3: number;
  years: number;
  months: number;
  cddTotalGross: number;
  precariteRate: 10 | 6;
  workedDaysLastMonth: number;
  unusedCpDays: number;
}

const DEPARTURE_TYPES: Array<{ key: DepartureType; label: string; sub: string }> = [
  { key: 'rupture', label: 'Rupture conventionnelle', sub: 'Indemnité 1/4 + 1/3 (0 mois min.)' },
  { key: 'licenciement', label: 'Licenciement (CDI)', sub: 'Indemnité légale (8 mois min.)' },
  { key: 'cdd', label: 'Fin de CDD / Intérim', sub: 'Prime de précarité (10%)' },
  { key: 'demission', label: 'Démission', sub: 'Solde salaire + ICCP uniquement' },
  { key: 'retraite-volontaire', label: 'Départ à la retraite', sub: 'Volontaire (Art. D1237-1 : 0,5 à 2 m)' },
  { key: 'retraite-employeur', label: 'Mise à la retraite', sub: 'Employeur (Art. L1237-7 : barème légal)' },
];

const CONVENTION_MODES: Array<{ key: ConventionMode; label: string; sub: string }> = [
  { key: 'legal', label: 'Droit commun', sub: 'Code du travail (1/4 + 1/3)' },
  { key: 'syntec-cadre', label: 'Syntec Cadre', sub: '1/3 mois / an dès 2 ans (max 12 m)' },
  { key: 'syntec-etam', label: 'Syntec ETAM', sub: '0,25 ≤ 20 ans · 0,30 > 20 ans (max 10 m)' },
];

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

export function RuptureSoldeCalculator({
  initialDepartureType,
}: {
  initialDepartureType?: DepartureType;
}) {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredRuptureSolde>(STORAGE_KEY);
    const departureType = readOneOf<DepartureType>(
      saved?.departureType,
      ['rupture', 'licenciement', 'cdd', 'demission', 'retraite-volontaire', 'retraite-employeur'],
      'rupture',
    );
    const conventionMode = readOneOf<ConventionMode>(
      saved?.conventionMode,
      ['legal', 'syntec-cadre', 'syntec-etam'],
      'legal',
    );
    const avg12 = readFiniteNumber(saved?.avg12, 2600, 0, 100000);
    const avg3 = readFiniteNumber(saved?.avg3, 2750, 0, 100000);
    const years = readIntInRange(saved?.years, 5, 0, 50);
    const months = readIntInRange(saved?.months, 6, 0, 11);
    const cddTotalGross = readFiniteNumber(saved?.cddTotalGross, 18000, 0, 1000000);
    const precariteRate = readOneOf<10 | 6>(saved?.precariteRate, [10, 6], 10);
    const workedDaysLastMonth = readFiniteNumber(saved?.workedDaysLastMonth, 15, 0, 23);
    const unusedCpDays = readFiniteNumber(saved?.unusedCpDays, 8, 0, 60);

    return {
      departureType,
      conventionMode,
      avg12,
      avg3,
      years,
      months,
      cddTotalGross,
      precariteRate,
      workedDaysLastMonth,
      unusedCpDays,
    };
  }, []);

  const [departureType, setDepartureType] = useState<DepartureType>(
    initialDepartureType ?? initial.departureType,
  );
  const [conventionMode, setConventionMode] = useState<ConventionMode>(initial.conventionMode);

  useEffect(() => {
    if (initialDepartureType) {
      setDepartureType(initialDepartureType);
    }
  }, [initialDepartureType]);

  // Salaire de référence (moyenne 12 mois vs moyenne 3 mois)
  const [avg12, setAvg12] = useState<number>(initial.avg12);
  const [avg12Input, setAvg12Input] = useState<string>(() => formatInputNum(initial.avg12));
  const [avg12Error, setAvg12Error] = useState<string | null>(null);

  const [avg3, setAvg3] = useState<number>(initial.avg3);
  const [avg3Input, setAvg3Input] = useState<string>(() => formatInputNum(initial.avg3));
  const [avg3Error, setAvg3Error] = useState<string | null>(null);

  // Ancienneté (années + mois)
  const [years, setYears] = useState<number>(initial.years);
  const [yearsInput, setYearsInput] = useState<string>(() => String(initial.years));
  const [yearsError, setYearsError] = useState<string | null>(null);

  const [months, setMonths] = useState<number>(initial.months);
  const [monthsInput, setMonthsInput] = useState<string>(() => String(initial.months));
  const [monthsError, setMonthsError] = useState<string | null>(null);

  // CDD total gross earned
  const [cddTotalGross, setCddTotalGross] = useState<number>(initial.cddTotalGross);
  const [cddInput, setCddInput] = useState<string>(() => formatInputNum(initial.cddTotalGross));
  const [cddError, setCddError] = useState<string | null>(null);
  const [precariteRate, setPrecariteRate] = useState<10 | 6>(initial.precariteRate);

  // Solde de tout compte (dernier mois + congés payés restants)
  const [workedDaysLastMonth, setWorkedDaysLastMonth] = useState<number>(initial.workedDaysLastMonth);
  const [workedInput, setWorkedInput] = useState<string>(() => formatInputNum(initial.workedDaysLastMonth));
  const [workedError, setWorkedError] = useState<string | null>(null);

  const [unusedCpDays, setUnusedCpDays] = useState<number>(initial.unusedCpDays);
  const [cpInput, setCpInput] = useState<string>(() => formatInputNum(initial.unusedCpDays));
  const [cpError, setCpError] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredRuptureSolde>(STORAGE_KEY, {
      departureType,
      conventionMode,
      avg12,
      avg3,
      years,
      months,
      cddTotalGross,
      precariteRate,
      workedDaysLastMonth,
      unusedCpDays,
    });
  }, [
    departureType,
    conventionMode,
    avg12,
    avg3,
    years,
    months,
    cddTotalGross,
    precariteRate,
    workedDaysLastMonth,
    unusedCpDays,
  ]);

  // Reference salary: best between 12 months and 3 months (Code du travail Art. R1234-4)
  const refSalary = Math.max(avg12, avg3);
  const totalMonthsSeniority = years * 12 + months;
  const totalYearsSeniority = years + months / 12;

  // Legal severance calculation (Art. R1234-2): 1/4 <= 10 years, 1/3 > 10 years
  const tier1Years = Math.min(totalYearsSeniority, 10);
  const tier2Years = Math.max(0, totalYearsSeniority - 10);
  const rawSeverance = roundCents(refSalary * 0.25 * tier1Years + refSalary * (1 / 3) * tier2Years);

  // Syntec (IDCC 1486) severance formulas
  const syntecCadreRaw =
    totalYearsSeniority >= 2 ? roundCents(Math.min(12, totalYearsSeniority / 3) * refSalary) : 0;
  const syntecEtamRaw =
    totalYearsSeniority >= 2
      ? roundCents(
          Math.min(
            10,
            Math.min(totalYearsSeniority, 20) * 0.25 + Math.max(0, totalYearsSeniority - 20) * 0.3,
          ) * refSalary,
        )
      : 0;

  // Départ volontaire à la retraite (Art. D1237-1)
  const retraiteMonthsFactor =
    years >= 30 ? 2 : years >= 20 ? 1.5 : years >= 15 ? 1 : years >= 10 ? 0.5 : 0;
  const retraiteVolontaireIndemnite = roundCents(refSalary * retraiteMonthsFactor);

  const licenciementEligible = totalMonthsSeniority >= 8;
  const legalForDeparture =
    departureType === 'rupture'
      ? rawSeverance
      : departureType === 'licenciement'
        ? licenciementEligible
          ? rawSeverance
          : 0
        : 0;

  const syntecCandidate =
    conventionMode === 'syntec-cadre'
      ? syntecCadreRaw
      : conventionMode === 'syntec-etam'
        ? syntecEtamRaw
        : 0;

  const isSyntecActive =
    (departureType === 'rupture' || departureType === 'licenciement') && conventionMode !== 'legal';
  const syntecBeatsLegal = isSyntecActive && syntecCandidate > legalForDeparture;
  const syntecDelta = syntecBeatsLegal ? roundCents(syntecCandidate - legalForDeparture) : 0;

  const indemniteRupture =
    departureType === 'rupture' || departureType === 'licenciement'
      ? isSyntecActive
        ? Math.max(legalForDeparture, syntecCandidate)
        : legalForDeparture
      : departureType === 'retraite-volontaire'
        ? retraiteVolontaireIndemnite
        : departureType === 'retraite-employeur'
          ? rawSeverance
          : 0;

  const primePrecarite =
    departureType === 'cdd' ? roundCents(cddTotalGross * (precariteRate / 100)) : 0;

  const lastMonthProrata = roundCents(refSalary * (workedDaysLastMonth / 21.67));
  const iccpAmount = roundCents(refSalary * (unusedCpDays / 21.67));
  const totalSoldeBrut = roundCents(
    indemniteRupture + primePrecarite + lastMonthProrata + iccpAmount,
  );

  // Visual proportions for Tricolore breakdown bar
  const indPct = totalSoldeBrut > 0 ? ((indemniteRupture + primePrecarite) / totalSoldeBrut) * 100 : 0;
  const iccpPct = totalSoldeBrut > 0 ? (iccpAmount / totalSoldeBrut) * 100 : 0;
  const salaryPct = Math.max(0, 100 - indPct - iccpPct);

  const handleCopySummary = async () => {
    const depLabel = DEPARTURE_TYPES.find((d) => d.key === departureType)?.label || '';
    const convLabel =
      conventionMode === 'syntec-cadre'
        ? 'Syntec Cadre'
        : conventionMode === 'syntec-etam'
          ? 'Syntec ETAM'
          : 'Droit commun';
    const lines = [
      `Simulation ${depLabel} & Solde de tout compte (France)`,
      `Salaire de référence retenu : ${formatEuro(refSalary)} · Ancienneté : ${years} ans et ${months} mois`,
      ...(departureType === 'rupture' || departureType === 'licenciement'
        ? [
            `Indemnité (${convLabel}) : ${formatEuro(indemniteRupture)}${
              syntecBeatsLegal ? ` (+${formatEuro(syntecDelta)} vs légal)` : ''
            }`,
          ]
        : []),
      ...(departureType === 'retraite-volontaire'
        ? [`Indemnité départ volontaire à la retraite (${retraiteMonthsFactor} mois — Art. D1237-1) : ${formatEuro(indemniteRupture)}`]
        : []),
      ...(departureType === 'retraite-employeur'
        ? [`Indemnité mise à la retraite (Art. L1237-7) : ${formatEuro(indemniteRupture)}`]
        : []),
      ...(departureType === 'cdd'
        ? [`Prime de précarité (${precariteRate}%) : ${formatEuro(primePrecarite)}`]
        : []),
      `Prorata dernier mois (${workedDaysLastMonth} j ouvrés) : ${formatEuro(lastMonthProrata)}`,
      `Indemnité congés payés (ICCP, ${unusedCpDays} j ouvrés) : ${formatEuro(iccpAmount)}`,
      `=> Total Solde de tout compte brut estimé : ${formatEuro(totalSoldeBrut)}`,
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
    setDepartureType(initialDepartureType ?? 'rupture');
    setConventionMode('legal');
    setAvg12(2600);
    setAvg12Input('2600');
    setAvg12Error(null);
    setAvg3(2750);
    setAvg3Input('2750');
    setAvg3Error(null);
    setYears(5);
    setYearsInput('5');
    setYearsError(null);
    setMonths(6);
    setMonthsInput('6');
    setMonthsError(null);
    setCddTotalGross(18000);
    setCddInput('18000');
    setCddError(null);
    setPrecariteRate(10);
    setWorkedDaysLastMonth(15);
    setWorkedInput('15');
    setWorkedError(null);
    setUnusedCpDays(8);
    setCpInput('8');
    setCpError(null);
    setCopiedSummary(false);
  };

  return (
    <section aria-label="Calculateur rupture conventionnelle, licenciement et solde de tout compte" className="space-y-6 pb-24 lg:pb-0">
      {/* Top 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">
              {departureType === 'cdd'
                ? `Prime précarité (${precariteRate}%)`
                : departureType === 'demission'
                  ? 'Indemnité de rupture'
                  : departureType === 'retraite-volontaire'
                    ? 'Indemnité départ retraite'
                    : departureType === 'retraite-employeur'
                      ? 'Indemnité mise à la retraite'
                      : isSyntecActive
                        ? `Indemnité (${conventionMode === 'syntec-cadre' ? 'Syntec Cadre' : 'Syntec ETAM'})`
                        : 'Indemnité légale (1/4 + 1/3)'}
            </p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-[#002395] font-mono tabular-nums">
              {formatEuro(departureType === 'cdd' ? primePrecarite : indemniteRupture)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {departureType === 'cdd'
                ? `Sur ${formatEuro(cddTotalGross)} brut total`
                : departureType === 'licenciement' && !licenciementEligible
                  ? 'Ancienneté < 8 mois (0 € légal)'
                  : departureType === 'retraite-volontaire' && years < 10
                    ? 'Ancienneté < 10 ans (0 € légal)'
                    : syntecBeatsLegal
                      ? `+${formatEuro(syntecDelta)} vs droit commun`
                      : `Réf. ${formatEuro(refSalary)} · ${years}a ${months}m`}
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Indemnité congés payés (ICCP)</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(iccpAmount)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {unusedCpDays} jours ouvrés non pris
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Prorata dernier mois</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(lastMonthProrata)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {workedDaysLastMonth} jours ouvrés travaillés
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Total Solde de tout compte (Brut)</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatEuro(totalSoldeBrut)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {departureType === 'retraite-volontaire'
                ? 'Prime départ retraite imposable'
                : 'Avant CSG/CRDS et cotisations'}
            </p>
          </div>
        </div>

        {/* Tricolore Breakdown Bar */}
        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-[#002395] transition-all duration-200"
              style={{ width: `${indPct}%` }}
              title="Indemnité rupture / précarité"
            />
            <div
              className="h-full bg-blue-400 transition-all duration-200"
              style={{ width: `${iccpPct}%` }}
              title="Indemnité congés payés"
            />
            <div
              className="h-full bg-[#ED2939] transition-all duration-200"
              style={{ width: `${salaryPct}%` }}
              title="Prorata dernier salaire"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#002395]" aria-hidden="true" />
              Indemnité ({Math.round(indPct)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-400" aria-hidden="true" />
              ICCP ({Math.round(iccpPct)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#ED2939]" aria-hidden="true" />
              Prorata salaire ({Math.round(salaryPct)}%)
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Motif & Indemnité */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#002395]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Motif de fin de contrat &amp; Indemnité légale
            </h2>
          </div>

          <div className="p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEPARTURE_TYPES.map((item) => {
                const active = departureType === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setDepartureType(item.key)}
                    className={`p-3 text-left rounded-lg border transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-blue-50/70 border-[#002395] text-[#002395]'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-[#002395]/40'
                    }`}
                  >
                    <p className="text-xs font-semibold">{item.label}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.sub}</p>
                  </button>
                );
              })}
            </div>

            {(departureType === 'rupture' || departureType === 'licenciement') && (
              <div>
                <p className="text-xs font-medium text-slate-600 mb-2">
                  Convention collective applicable
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {CONVENTION_MODES.map((mode) => {
                    const active = conventionMode === mode.key;
                    return (
                      <button
                        key={mode.key}
                        type="button"
                        onClick={() => setConventionMode(mode.key)}
                        className={`p-2.5 text-left rounded-lg border transition-all cursor-pointer ${
                          active
                            ? 'bg-blue-50/70 border-[#002395] text-[#002395]'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-[#002395]/40'
                        }`}
                      >
                        <p className="text-xs font-semibold">{mode.label}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">{mode.sub}</p>
                      </button>
                    );
                  })}
                </div>
                {isSyntecActive && (
                  <p className="mt-2 text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    {totalYearsSeniority < 2
                      ? 'Syntec (IDCC 1486) exige au moins 2 ans d’ancienneté pour le barème conventionnel : le montant légal reste appliqué.'
                      : syntecBeatsLegal
                        ? `Barème Syntec retenu (${formatEuro(syntecCandidate)}) : +${formatEuro(syntecDelta)} par rapport au barème légal (${formatEuro(legalForDeparture)}).`
                        : `Le minimum légal (${formatEuro(legalForDeparture)}) reste supérieur ou égal au barème Syntec (${formatEuro(syntecCandidate)}) : la loi impose le montant le plus élevé.`}
                  </p>
                )}
              </div>
            )}

            {departureType === 'retraite-volontaire' && years < 10 && (
              <div role="alert" className="rounded-lg bg-amber-50/80 border border-amber-200 px-3.5 py-2.5">
                <p className="flex items-start gap-1.5 text-xs font-medium text-amber-900">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>
                    L&apos;indemnité légale de départ volontaire à la retraite (Art. D1237-1) démarre à partir de 10 ans d&apos;ancienneté (0,5 mois à 10 ans, 1 mois à 15 ans, 1,5 mois à 20 ans, 2 mois à 30 ans).
                  </span>
                </p>
              </div>
            )}

            {departureType === 'licenciement' && !licenciementEligible && (
              <div role="alert" className="rounded-lg bg-red-50/70 border border-red-200 px-3.5 py-2.5">
                <p className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    L&apos;indemnité légale de licenciement exige au moins 8 mois d&apos;ancienneté ininterrompue (Code du travail Art. L1234-9), sauf convention collective plus favorable.
                  </span>
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rs-avg12" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Salaire brut moyen (12 derniers mois)
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    avg12Error
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    id="rs-avg12"
                    type="text"
                    inputMode="decimal"
                    value={avg12Input}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setAvg12Input(raw);
                      const check = validateDecimalRange(raw, 0, 100000, 'Moyenne 12 mois', '2600');
                      if (!check.valid || check.value === undefined) {
                        setAvg12Error(check.error || 'Montant invalide.');
                        return;
                      }
                      setAvg12Error(null);
                      setAvg12(check.value);
                    }}
                    aria-invalid={Boolean(avg12Error)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1.5">€</span>
                </div>
                {avg12Error && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{avg12Error}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="rs-avg3" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Salaire brut moyen (3 derniers mois)
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    avg3Error
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    id="rs-avg3"
                    type="text"
                    inputMode="decimal"
                    value={avg3Input}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setAvg3Input(raw);
                      const check = validateDecimalRange(raw, 0, 100000, 'Moyenne 3 mois', '2750');
                      if (!check.valid || check.value === undefined) {
                        setAvg3Error(check.error || 'Montant invalide.');
                        return;
                      }
                      setAvg3Error(null);
                      setAvg3(check.value);
                    }}
                    aria-invalid={Boolean(avg3Error)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1.5">€</span>
                </div>
                {avg3Error && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{avg3Error}</span>
                  </p>
                )}
              </div>
            </div>

            {(departureType === 'rupture' ||
              departureType === 'licenciement' ||
              departureType === 'retraite-volontaire' ||
              departureType === 'retraite-employeur') && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="rs-years" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Ancienneté — Années (0–50)
                  </label>
                  <input
                    data-clarity-mask="true"
                    id="rs-years"
                    type="text"
                    inputMode="numeric"
                    value={yearsInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setYearsInput(raw);
                      const check = validateIntRange(raw, 0, 50, 'Années d’ancienneté');
                      if (!check.valid || check.value === undefined) {
                        setYearsError(check.error || 'Nombre invalide.');
                        return;
                      }
                      setYearsError(null);
                      setYears(check.value);
                    }}
                    aria-invalid={Boolean(yearsError)}
                    className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                      yearsError
                        ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                        : 'bg-white border-slate-200 focus:ring-[#002395]'
                    }`}
                  />
                  {yearsError && (
                    <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{yearsError}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="rs-months" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Mois supplémentaires (0–11)
                  </label>
                  <input
                    data-clarity-mask="true"
                    id="rs-months"
                    type="text"
                    inputMode="numeric"
                    value={monthsInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setMonthsInput(raw);
                      const check = validateIntRange(raw, 0, 11, 'Mois d’ancienneté');
                      if (!check.valid || check.value === undefined) {
                        setMonthsError(check.error || 'Nombre invalide.');
                        return;
                      }
                      setMonthsError(null);
                      setMonths(check.value);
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
              </div>
            )}

            {departureType === 'cdd' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="rs-cdd-gross" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Brut total perçu sur le CDD
                  </label>
                  <div
                    className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                      cddError
                        ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                        : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                    }`}
                  >
                    <input
                      data-clarity-mask="true"
                      id="rs-cdd-gross"
                      type="text"
                      inputMode="decimal"
                      value={cddInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setCddInput(raw);
                        const check = validateDecimalRange(raw, 0, 1000000, 'Brut total CDD', '18000');
                        if (!check.valid || check.value === undefined) {
                          setCddError(check.error || 'Montant invalide.');
                          return;
                        }
                        setCddError(null);
                        setCddTotalGross(check.value);
                      }}
                      aria-invalid={Boolean(cddError)}
                      className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                    />
                    <span className="text-xs text-slate-500 ml-1.5">€</span>
                  </div>
                  {cddError && (
                    <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{cddError}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Taux prime de précarité
                  </label>
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    {([10, 6] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setPrecariteRate(r)}
                        className={`flex-1 py-1.5 text-xs font-mono rounded-md transition-all cursor-pointer ${
                          precariteRate === r
                            ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                            : 'text-slate-600 hover:text-[#002395]'
                        }`}
                      >
                        {r}% {r === 10 ? '(légal)' : '(accord)'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Salaire de référence retenu : <span className="font-mono font-semibold text-slate-900">{formatEuro(refSalary)}</span> (meilleur 3m/12m).
            </p>
            <div className="no-print flex items-center gap-2">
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
                    <span>Copier le solde</span>
                  </>
                )}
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

        {/* Right: Solde de tout compte (dernier mois + ICCP) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Éléments du Solde de tout compte
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ajoutez les jours travaillés du dernier mois et vos congés payés non pris.
            </p>
          </div>

          <div className="p-5 space-y-4">
            <div>
              <label htmlFor="rs-worked-days" className="block text-xs font-medium text-slate-600 mb-1.5">
                Jours ouvrés travaillés sur le dernier mois (0–23)
              </label>
              <input
                data-clarity-mask="true"
                id="rs-worked-days"
                type="text"
                inputMode="decimal"
                value={workedInput}
                onChange={(e) => {
                  const raw = e.target.value;
                  setWorkedInput(raw);
                  const check = validateDecimalRange(raw, 0, 23, 'Jours travaillés', '15');
                  if (!check.valid || check.value === undefined) {
                    setWorkedError(check.error || 'Nombre invalide.');
                    return;
                  }
                  setWorkedError(null);
                  setWorkedDaysLastMonth(check.value);
                }}
                aria-invalid={Boolean(workedError)}
                className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                  workedError
                    ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                    : 'bg-white border-slate-200 focus:ring-[#002395]'
                }`}
              />
              {workedError && (
                <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{workedError}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="rs-cp-days" className="block text-xs font-medium text-slate-600 mb-1.5">
                Congés payés acquis non pris (jours ouvrés, 0–60)
              </label>
              <input
                data-clarity-mask="true"
                id="rs-cp-days"
                type="text"
                inputMode="decimal"
                value={cpInput}
                onChange={(e) => {
                  const raw = e.target.value;
                  setCpInput(raw);
                  const check = validateDecimalRange(raw, 0, 60, 'Congés restants', '8');
                  if (!check.valid || check.value === undefined) {
                    setCpError(check.error || 'Nombre invalide.');
                    return;
                  }
                  setCpError(null);
                  setUnusedCpDays(check.value);
                }}
                aria-invalid={Boolean(cpError)}
                className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                  cpError
                    ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                    : 'bg-white border-slate-200 focus:ring-[#002395]'
                }`}
              />
              {cpError && (
                <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{cpError}</span>
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs font-mono tabular-nums">
              {(departureType === 'rupture' || departureType === 'licenciement') && (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span className="font-sans">Tranche légal ≤ 10 ans (1/4 × {formatFrenchNumber(tier1Years, 2)}a)</span>
                    <span>{formatEuro(roundCents(refSalary * 0.25 * tier1Years))}</span>
                  </div>
                  {tier2Years > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span className="font-sans">Tranche légal &gt; 10 ans (1/3 × {formatFrenchNumber(tier2Years, 2)}a)</span>
                      <span>{formatEuro(roundCents(refSalary * (1 / 3) * tier2Years))}</span>
                    </div>
                  )}
                  {isSyntecActive && (
                    <div className="flex justify-between text-[#002395] font-semibold">
                      <span className="font-sans">
                        Retenu ({conventionMode === 'syntec-cadre' ? 'Syntec Cadre' : 'Syntec ETAM'})
                      </span>
                      <span>{formatEuro(indemniteRupture)}</span>
                    </div>
                  )}
                </>
              )}
              {departureType === 'retraite-volontaire' && (
                <div className="flex justify-between text-slate-600">
                  <span className="font-sans">
                    Départ retraite ({formatFrenchNumber(retraiteMonthsFactor, 1)} mois · Art. D1237-1)
                  </span>
                  <span>{formatEuro(indemniteRupture)}</span>
                </div>
              )}
              {departureType === 'retraite-employeur' && (
                <div className="flex justify-between text-slate-600">
                  <span className="font-sans">
                    Mise à la retraite (1/4 ≤ 10a + 1/3 &gt; 10a · Art. L1237-7)
                  </span>
                  <span>{formatEuro(indemniteRupture)}</span>
                </div>
              )}
              {departureType === 'cdd' && (
                <div className="flex justify-between text-slate-600">
                  <span className="font-sans">Prime précarité ({precariteRate}%)</span>
                  <span>{formatEuro(primePrecarite)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Prorata dernier mois</span>
                <span>{formatEuro(lastMonthProrata)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Indemnité congés payés (ICCP)</span>
                <span>{formatEuro(iccpAmount)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-emerald-700">
                <span className="font-sans text-slate-900">Solde de tout compte brut</span>
                <span>{formatEuro(totalSoldeBrut)}</span>
              </div>
              {(departureType === 'retraite-volontaire' || departureType === 'retraite-employeur') && (
                <p className="font-sans text-[11px] text-slate-500 pt-1 leading-relaxed">
                  {departureType === 'retraite-volontaire'
                    ? 'Régime fiscal/social : l’indemnité de départ volontaire à la retraite (hors PSE) est intégralement soumise aux cotisations sociales et à l’impôt sur le revenu.'
                    : 'Régime fiscal/social : l’indemnité de mise à la retraite est exonérée d’impôt et de cotisations dans les limites légales (Art. 80 duodecies CGI).'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      <MobileStickyResult label="Solde brut estimé" value={formatEuro(totalSoldeBrut)} />
    </section>
  );
}

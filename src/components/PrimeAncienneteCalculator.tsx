import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Award, Check, Copy } from 'lucide-react';
import {
  loadStoredJson,
  readFiniteNumber,
  readIntInRange,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro, formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange, validateIntRange } from '../utils/validation';

type CalculatorMode = 'metallurgie' | 'convention';
type MetallurgieClassId = 'A1' | 'A2' | 'B3' | 'B4' | 'C5' | 'C6' | 'D7' | 'D8' | 'E9' | 'E10';
type ConventionPresetId = 'pharmacie' | 'chimie' | 'libre';

const STORAGE_KEY = 'baremepaie_prime_anciennete_v1';
const MONTHLY_HOURS_35H = 151.67;

const METALLURGIE_CLASSES: Array<{
  id: MetallurgieClassId;
  group: string;
  ratePercent: number;
  label: string;
}> = [
  { id: 'A1', group: 'Groupe A', ratePercent: 1.45, label: 'A1 · Classe 1 (1,45 %)' },
  { id: 'A2', group: 'Groupe A', ratePercent: 1.6, label: 'A2 · Classe 2 (1,60 %)' },
  { id: 'B3', group: 'Groupe B', ratePercent: 1.75, label: 'B3 · Classe 3 (1,75 %)' },
  { id: 'B4', group: 'Groupe B', ratePercent: 1.95, label: 'B4 · Classe 4 (1,95 %)' },
  { id: 'C5', group: 'Groupe C', ratePercent: 2.2, label: 'C5 · Classe 5 (2,20 %)' },
  { id: 'C6', group: 'Groupe C', ratePercent: 2.45, label: 'C6 · Classe 6 (2,45 %)' },
  { id: 'D7', group: 'Groupe D', ratePercent: 2.6, label: 'D7 · Classe 7 (2,60 %)' },
  { id: 'D8', group: 'Groupe D', ratePercent: 2.9, label: 'D8 · Classe 8 (2,90 %)' },
  { id: 'E9', group: 'Groupe E', ratePercent: 3.3, label: 'E9 · Classe 9 (3,30 %)' },
  { id: 'E10', group: 'Groupe E', ratePercent: 3.8, label: 'E10 · Classe 10 (3,80 %)' },
];

interface StoredPrimeState {
  mode: CalculatorMode;
  metalClass: MetallurgieClassId;
  pointValue: number;
  seniorityYears: number;
  monthlyHours: number;
  hs25Hours: number;
  hs50Hours: number;
  convPreset: ConventionPresetId;
  baseSalary: number;
  customRatePercent: number;
  isCadre: boolean;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

function computeConventionRate(preset: ConventionPresetId, years: number, customRate: number): number {
  if (preset === 'libre') return Math.max(0, customRate);
  if (years < 3) return 0;
  if (preset === 'pharmacie') {
    // Pharmacie d'officine IDCC 1996 : paliers de 3 ans (3%, 6%, 9%, 12%, 15% max)
    const step = Math.min(5, Math.floor(years / 3));
    return step * 3;
  }
  // Chimie IDCC 0044 : 3% à 3 ans, +1%/an jusqu'à 15% à 15 ans
  return Math.min(15, years);
}

export function PrimeAncienneteCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredPrimeState>(STORAGE_KEY);
    return {
      mode: readOneOf<CalculatorMode>(saved?.mode, ['metallurgie', 'convention'], 'metallurgie'),
      metalClass: readOneOf<MetallurgieClassId>(
        saved?.metalClass,
        ['A1', 'A2', 'B3', 'B4', 'C5', 'C6', 'D7', 'D8', 'E9', 'E10'],
        'C6',
      ),
      pointValue: readFiniteNumber(saved?.pointValue, 5.8, 2, 15),
      seniorityYears: readIntInRange(saved?.seniorityYears, 10, 0, 45),
      monthlyHours: readFiniteNumber(saved?.monthlyHours, 151.67, 10, 151.67),
      hs25Hours: readFiniteNumber(saved?.hs25Hours, 0, 0, 40),
      hs50Hours: readFiniteNumber(saved?.hs50Hours, 0, 0, 40),
      convPreset: readOneOf<ConventionPresetId>(
        saved?.convPreset,
        ['pharmacie', 'chimie', 'libre'],
        'pharmacie',
      ),
      baseSalary: readFiniteNumber(saved?.baseSalary, 2200, 500, 20000),
      customRatePercent: readFiniteNumber(saved?.customRatePercent, 6, 0, 40),
      isCadre: typeof saved?.isCadre === 'boolean' ? saved.isCadre : false,
    };
  }, []);

  const [mode, setMode] = useState<CalculatorMode>(initial.mode);
  const [metalClass, setMetalClass] = useState<MetallurgieClassId>(initial.metalClass);

  const [pointValue, setPointValue] = useState<number>(initial.pointValue);
  const [pointInput, setPointInput] = useState<string>(() => formatInputNum(initial.pointValue));
  const [pointError, setPointError] = useState<string | null>(null);

  const [seniorityYears, setSeniorityYears] = useState<number>(initial.seniorityYears);
  const [seniorityInput, setSeniorityInput] = useState<string>(String(initial.seniorityYears));
  const [seniorityError, setSeniorityError] = useState<string | null>(null);

  const [monthlyHours, setMonthlyHours] = useState<number>(initial.monthlyHours);
  const [monthlyHoursInput, setMonthlyHoursInput] = useState<string>(() =>
    formatInputNum(initial.monthlyHours),
  );
  const [monthlyHoursError, setMonthlyHoursError] = useState<string | null>(null);

  const [hs25Hours, setHs25Hours] = useState<number>(initial.hs25Hours);
  const [hs25Input, setHs25Input] = useState<string>(() => formatInputNum(initial.hs25Hours));
  const [hs25Error, setHs25Error] = useState<string | null>(null);

  const [hs50Hours, setHs50Hours] = useState<number>(initial.hs50Hours);
  const [hs50Input, setHs50Input] = useState<string>(() => formatInputNum(initial.hs50Hours));
  const [hs50Error, setHs50Error] = useState<string | null>(null);

  const [convPreset, setConvPreset] = useState<ConventionPresetId>(initial.convPreset);
  const [baseSalary, setBaseSalary] = useState<number>(initial.baseSalary);
  const [baseSalaryInput, setBaseSalaryInput] = useState<string>(() =>
    formatInputNum(initial.baseSalary),
  );
  const [baseSalaryError, setBaseSalaryError] = useState<string | null>(null);

  const [customRatePercent, setCustomRatePercent] = useState<number>(initial.customRatePercent);
  const [customRateInput, setCustomRateInput] = useState<string>(() =>
    formatInputNum(initial.customRatePercent),
  );
  const [customRateError, setCustomRateError] = useState<string | null>(null);

  const [isCadre, setIsCadre] = useState<boolean>(initial.isCadre);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredPrimeState>(STORAGE_KEY, {
      mode,
      metalClass,
      pointValue,
      seniorityYears,
      monthlyHours,
      hs25Hours,
      hs50Hours,
      convPreset,
      baseSalary,
      customRatePercent,
      isCadre,
    });
  }, [
    mode,
    metalClass,
    pointValue,
    seniorityYears,
    monthlyHours,
    hs25Hours,
    hs50Hours,
    convPreset,
    baseSalary,
    customRatePercent,
    isCadre,
  ]);

  const selectedClass = useMemo(
    () => METALLURGIE_CLASSES.find((c) => c.id === metalClass) ?? METALLURGIE_CLASSES[5],
    [metalClass],
  );

  const results = useMemo(() => {
    if (mode === 'metallurgie') {
      const eligible = seniorityYears >= 3;
      const cappedYears = eligible ? Math.min(15, seniorityYears) : 0;
      const specificBase = roundCents(pointValue * selectedClass.ratePercent); // Valeur point * (taux % * 100) / 100
      const prime35hBrut = eligible
        ? roundCents(pointValue * selectedClass.ratePercent * cappedYears)
        : 0;
      const prorataRatio = Math.min(1, monthlyHours / MONTHLY_HOURS_35H);
      const primeContractBrut = roundCents(prime35hBrut * prorataRatio);

      // Art. 142.3 : la prime d'ancienneté est majorée pour les heures supplémentaires
      const hourlyPrime = prime35hBrut / MONTHLY_HOURS_35H;
      const hsBonusBrut = eligible
        ? roundCents(hs25Hours * hourlyPrime * 1.25 + hs50Hours * hourlyPrime * 1.5)
        : 0;
      const totalMonthlyBrut = roundCents(primeContractBrut + hsBonusBrut);
      const netRatio = 0.78; // Non-cadres A1-E10
      const totalMonthlyNet = roundCents(totalMonthlyBrut * netRatio);
      const annualBrut = roundCents(totalMonthlyBrut * 12);

      return {
        eligible,
        cappedYears,
        appliedRatePercent: cappedYears,
        specificBase,
        prime35hBrut,
        primeContractBrut,
        hsBonusBrut,
        totalMonthlyBrut,
        totalMonthlyNet,
        annualBrut,
        netRatio,
      };
    }

    const appliedRate = computeConventionRate(convPreset, seniorityYears, customRatePercent);
    const eligible = convPreset === 'libre' ? appliedRate > 0 : seniorityYears >= 3;
    const totalMonthlyBrut = eligible ? roundCents((baseSalary * appliedRate) / 100) : 0;
    const netRatio = isCadre ? 0.75 : 0.78;
    const totalMonthlyNet = roundCents(totalMonthlyBrut * netRatio);
    const annualBrut = roundCents(totalMonthlyBrut * 12);

    return {
      eligible,
      cappedYears: Math.min(15, seniorityYears),
      appliedRatePercent: appliedRate,
      specificBase: 0,
      prime35hBrut: totalMonthlyBrut,
      primeContractBrut: totalMonthlyBrut,
      hsBonusBrut: 0,
      totalMonthlyBrut,
      totalMonthlyNet,
      annualBrut,
      netRatio,
    };
  }, [
    mode,
    seniorityYears,
    pointValue,
    selectedClass,
    monthlyHours,
    hs25Hours,
    hs50Hours,
    convPreset,
    baseSalary,
    customRatePercent,
    isCadre,
  ]);

  const handleCopy = async () => {
    const lines =
      mode === 'metallurgie'
        ? [
            `Calcul Prime d'Ancienneté Métallurgie 2026 (CCN IDCC 3248 – BarèmePaie)`,
            `Classe d'emploi : ${selectedClass.id} (taux Annexe 7 : ${formatFrenchNumber(selectedClass.ratePercent, 2)} %)`,
            `Valeur du point territorial : ${formatEuro(pointValue)} · Ancienneté retenue : ${results.cappedYears} ans`,
            `Prime mensuelle base 35h : ${formatEuro(results.prime35hBrut)} brut`,
            results.hsBonusBrut > 0
              ? `Majoration heures supplémentaires : +${formatEuro(results.hsBonusBrut)} brut`
              : null,
            `Total mensuel : ${formatEuro(results.totalMonthlyBrut)} brut (≈ ${formatEuro(results.totalMonthlyNet)} net avant PAS)`,
            `Total annuel : ${formatEuro(results.annualBrut)} brut / an`,
          ].filter(Boolean)
        : [
            `Calcul Prime d'Ancienneté 2026 (${convPreset === 'pharmacie' ? 'Pharmacie d’officine IDCC 1996' : convPreset === 'chimie' ? 'Industries chimiques' : 'Taux conventionnel'} – BarèmePaie)`,
            `Salaire brut de base : ${formatEuro(baseSalary)} · Taux appliqué : ${formatFrenchNumber(results.appliedRatePercent, 2)} %`,
            `Prime mensuelle : ${formatEuro(results.totalMonthlyBrut)} brut (≈ ${formatEuro(results.totalMonthlyNet)} net avant PAS)`,
            `Total annuel : ${formatEuro(results.annualBrut)} brut / an`,
          ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="space-y-6" aria-label="Simulateur de prime d'ancienneté 2026">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Form */}
        <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 font-display flex items-center gap-2">
              <Award className="w-5 h-5 text-[#002395]" aria-hidden="true" />
              Paramètres de la prime d’ancienneté
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Nouvelle CCN Métallurgie (Art. 142 &amp; Annexe 7) ou autres conventions collectives
            </p>
          </div>

          {/* Segmented Mode Selector */}
          <div
            role="group"
            aria-label="Mode de calcul de la prime d'ancienneté"
            className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl"
          >
            <button
              type="button"
              onClick={() => setMode('metallurgie')}
              className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === 'metallurgie'
                  ? 'bg-white text-[#002395] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Métallurgie (IDCC 3248)
            </button>
            <button
              type="button"
              onClick={() => setMode('convention')}
              className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                mode === 'convention'
                  ? 'bg-white text-[#002395] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pharmacie / Autres CCN
            </button>
          </div>

          {mode === 'metallurgie' ? (
            <div className="space-y-4">
              {/* Classe d'emploi A1-E10 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="metal-class"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Classe d’emploi non-cadre (Groupes A à E · Annexe 7)
                </label>
                <select
                  id="metal-class"
                  value={metalClass}
                  onChange={(e) => setMetalClass(e.target.value as MetallurgieClassId)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#002395] focus:ring-2 focus:ring-[#002395]/15"
                >
                  {METALLURGIE_CLASSES.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500">
                  Les cadres (classes F11 à I18) ne bénéficient pas de la prime d’ancienneté conventionnelle.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="metal-point"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Valeur du point territorial (€)
                  </label>
                  <input
                    data-clarity-mask="true"
                    id="metal-point"
                    type="text"
                    inputMode="decimal"
                    value={pointInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setPointInput(raw);
                      const check = validateDecimalRange(raw, 2, 15, 'Valeur du point', '5,80');
                      if (check.valid && check.value !== undefined) {
                        setPointValue(check.value);
                        setPointError(null);
                      } else {
                        setPointError(check.error ?? null);
                      }
                    }}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
                      pointError
                        ? 'border-red-300 focus:ring-red-200'
                        : 'border-slate-200 focus:border-[#002395] focus:ring-[#002395]/15'
                    }`}
                  />
                  {pointError ? (
                    <p className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {pointError}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      Négociée par territoire (souvent entre 5,20 € et 6,15 €).
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="metal-years"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Ancienneté dans l’entreprise (ans)
                  </label>
                  <input
                    data-clarity-mask="true"
                    id="metal-years"
                    type="text"
                    inputMode="numeric"
                    value={seniorityInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setSeniorityInput(raw);
                      const check = validateIntRange(raw, 0, 45, 'Ancienneté', 'ans');
                      if (check.valid && check.value !== undefined) {
                        setSeniorityYears(check.value);
                        setSeniorityError(null);
                      } else {
                        setSeniorityError(check.error ?? null);
                      }
                    }}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
                      seniorityError
                        ? 'border-red-300 focus:ring-red-200'
                        : 'border-slate-200 focus:border-[#002395] focus:ring-[#002395]/15'
                    }`}
                  />
                  {seniorityError ? (
                    <p className="text-xs text-red-600">{seniorityError}</p>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      Ouverte dès 3 ans, plafonnée à 15 ans (15 %).
                    </p>
                  )}
                </div>
              </div>

              {/* Temps de travail & Heures sup */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <p className="text-xs font-semibold text-slate-700">
                  Temps de travail et heures supplémentaires du mois (Art. 142.3)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="metal-hours" className="block text-[11px] font-semibold text-slate-600">
                      Heures contrat / mois
                    </label>
                    <input
                      data-clarity-mask="true"
                      id="metal-hours"
                      type="text"
                      inputMode="decimal"
                      value={monthlyHoursInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setMonthlyHoursInput(raw);
                        const check = validateDecimalRange(
                          raw,
                          10,
                          151.67,
                          'Heures mensuelles',
                          '151,67',
                        );
                        if (check.valid && check.value !== undefined) {
                          setMonthlyHours(check.value);
                          setMonthlyHoursError(null);
                        } else {
                          setMonthlyHoursError(check.error ?? null);
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#002395]"
                    />
                    {monthlyHoursError && (
                      <p className="text-[11px] text-red-600">{monthlyHoursError}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="metal-hs25" className="block text-[11px] font-semibold text-slate-600">
                      Heures sup +25 %
                    </label>
                    <input
                      data-clarity-mask="true"
                      id="metal-hs25"
                      type="text"
                      inputMode="decimal"
                      value={hs25Input}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setHs25Input(raw);
                        const check = validateDecimalRange(raw, 0, 40, 'Heures sup 25%', '0');
                        if (check.valid && check.value !== undefined) {
                          setHs25Hours(check.value);
                          setHs25Error(null);
                        } else {
                          setHs25Error(check.error ?? null);
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#002395]"
                    />
                    {hs25Error && <p className="text-[11px] text-red-600">{hs25Error}</p>}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="metal-hs50" className="block text-[11px] font-semibold text-slate-600">
                      Heures sup +50 %
                    </label>
                    <input
                      data-clarity-mask="true"
                      id="metal-hs50"
                      type="text"
                      inputMode="decimal"
                      value={hs50Input}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setHs50Input(raw);
                        const check = validateDecimalRange(raw, 0, 40, 'Heures sup 50%', '0');
                        if (check.valid && check.value !== undefined) {
                          setHs50Hours(check.value);
                          setHs50Error(null);
                        } else {
                          setHs50Error(check.error ?? null);
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#002395]"
                    />
                    {hs50Error && <p className="text-[11px] text-red-600">{hs50Error}</p>}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Presets Autres CCN */}
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-slate-700">
                  Barème conventionnel
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'pharmacie', label: 'Pharmacie (3–15 %)' },
                      { id: 'chimie', label: 'Chimie (3–15 %)' },
                      { id: 'libre', label: 'Taux libre (%)' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setConvPreset(item.id)}
                      className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                        convPreset === item.id
                          ? 'border-[#002395] bg-[#002395]/5 text-[#002395]'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="conv-salary" className="block text-xs font-semibold text-slate-700">
                    Salaire brut de référence (€/mois)
                  </label>
                  <input
                    data-clarity-mask="true"
                    id="conv-salary"
                    type="text"
                    inputMode="decimal"
                    value={baseSalaryInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setBaseSalaryInput(raw);
                      const check = validateDecimalRange(raw, 500, 20000, 'Salaire de base', '2200');
                      if (check.valid && check.value !== undefined) {
                        setBaseSalary(check.value);
                        setBaseSalaryError(null);
                      } else {
                        setBaseSalaryError(check.error ?? null);
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#002395]"
                  />
                  {baseSalaryError && <p className="text-xs text-red-600">{baseSalaryError}</p>}
                </div>

                {convPreset === 'libre' ? (
                  <div className="space-y-1.5">
                    <label htmlFor="conv-rate" className="block text-xs font-semibold text-slate-700">
                      Taux d’ancienneté (%)
                    </label>
                    <input
                      data-clarity-mask="true"
                      id="conv-rate"
                      type="text"
                      inputMode="decimal"
                      value={customRateInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setCustomRateInput(raw);
                        const check = validateDecimalRange(raw, 0, 40, 'Taux', '6');
                        if (check.valid && check.value !== undefined) {
                          setCustomRatePercent(check.value);
                          setCustomRateError(null);
                        } else {
                          setCustomRateError(check.error ?? null);
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#002395]"
                    />
                    {customRateError && <p className="text-xs text-red-600">{customRateError}</p>}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label htmlFor="conv-years" className="block text-xs font-semibold text-slate-700">
                      Ancienneté (années complètes)
                    </label>
                    <input
                      data-clarity-mask="true"
                      id="conv-years"
                      type="text"
                      inputMode="numeric"
                      value={seniorityInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setSeniorityInput(raw);
                        const check = validateIntRange(raw, 0, 45, 'Ancienneté', 'ans');
                        if (check.valid && check.value !== undefined) {
                          setSeniorityYears(check.value);
                          setSeniorityError(null);
                        } else {
                          setSeniorityError(check.error ?? null);
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#002395]"
                    />
                    {seniorityError && <p className="text-xs text-red-600">{seniorityError}</p>}
                  </div>
                )}
              </div>

              <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 cursor-pointer">
                <span className="text-xs text-slate-600">
                  Statut Cadre (estimation nette ~75 % au lieu de ~78 %)
                </span>
                <input
                  data-clarity-mask="true"
                  type="checkbox"
                  checked={isCadre}
                  onChange={(e) => setIsCadre(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#002395] focus:ring-[#002395]"
                />
              </label>
            </div>
          )}
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#002395]">
                  {mode === 'metallurgie'
                    ? `Prime d’ancienneté Métallurgie · Classe ${selectedClass.id}`
                    : 'Prime d’ancienneté mensuelle estimée'}
                </p>
                <div className="mt-1.5 flex items-baseline gap-3 flex-wrap">
                  <span className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                    {formatEuro(results.totalMonthlyBrut)}
                  </span>
                  <span className="text-sm font-medium text-slate-500">brut / mois</span>
                </div>
                <p className="text-sm text-slate-600 mt-1 font-mono tabular-nums">
                  Soit <strong className="text-slate-900">≈ {formatEuro(results.totalMonthlyNet)}</strong> net avant impôt
                  {' · '}
                  <span className="text-slate-500 font-sans">
                    {formatEuro(results.annualBrut)} brut / an
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:border-[#002395] hover:text-[#002395] transition-colors cursor-pointer shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copié
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copier le calcul
                  </>
                )}
              </button>
            </div>

            {!results.eligible && (
              <div className="rounded-xl bg-amber-50 border border-amber-200/80 px-4 py-3 text-xs text-amber-900">
                L’ancienneté minimale requise est de <strong>3 années révolues</strong> dans l’entreprise pour déclencher le versement de la prime conventionnelle (0 € en dessous de 3 ans).
              </div>
            )}

            {/* Breakdown KPI Grid */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100">
              <div className="bg-slate-50/80 rounded-xl p-3">
                <p className="text-xs text-slate-500">Taux ancienneté</p>
                <p className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {formatFrenchNumber(results.appliedRatePercent, 1)} %
                </p>
                <p className="text-[11px] text-slate-500">
                  {mode === 'metallurgie' ? 'Plafonné à 15 ans' : 'Selon convention'}
                </p>
              </div>
              <div className="bg-slate-50/80 rounded-xl p-3">
                <p className="text-xs text-slate-500">
                  {mode === 'metallurgie' ? 'Base contrat (hors HS)' : 'Base mensuelle'}
                </p>
                <p className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {formatEuro(results.primeContractBrut)}
                </p>
                <p className="text-[11px] text-slate-500">
                  {mode === 'metallurgie'
                    ? `${formatFrenchNumber(monthlyHours, 2)} h / mois`
                    : `${formatEuro(baseSalary)} brut`}
                </p>
              </div>
              <div className="bg-slate-50/80 rounded-xl p-3">
                <p className="text-xs text-slate-500">
                  {mode === 'metallurgie' ? 'Majoration H. Sup.' : 'Cumul sur 12 mois'}
                </p>
                <p className="text-lg font-bold text-[#002395] font-mono tabular-nums mt-0.5">
                  {mode === 'metallurgie'
                    ? `+${formatEuro(results.hsBonusBrut)}`
                    : formatEuro(results.annualBrut)}
                </p>
                <p className="text-[11px] text-slate-500">
                  {mode === 'metallurgie' ? 'Art. 142.3 (+25/+50%)' : 'Brut annuel'}
                </p>
              </div>
            </div>

            {/* Transparent Formula Box */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 space-y-1.5 text-xs text-slate-600">
              <p className="font-semibold text-slate-900">Détail de la formule appliquée</p>
              {mode === 'metallurgie' ? (
                <p className="font-mono tabular-nums text-slate-700 leading-relaxed">
                  {formatEuro(pointValue)} (point) × {formatFrenchNumber(selectedClass.ratePercent, 2)} % (classe {selectedClass.id}) × 100 × {results.cappedYears} ans ={' '}
                  <strong className="text-slate-900">{formatEuro(results.prime35hBrut)}</strong> brut (base 35h)
                </p>
              ) : (
                <p className="font-mono tabular-nums text-slate-700 leading-relaxed">
                  {formatEuro(baseSalary)} × {formatFrenchNumber(results.appliedRatePercent, 2)} % ={' '}
                  <strong className="text-slate-900">{formatEuro(results.totalMonthlyBrut)}</strong> brut / mois
                </p>
              )}
              <p className="text-[11px] text-slate-500 pt-0.5">
                La prime d’ancienneté doit apparaître sur une ligne distincte du bulletin de paie et entre dans l’assiette des cotisations sociales, de l’impôt sur le revenu et du 1/10e des congés payés.
              </p>
            </div>
          </div>

          {/* Reference Table Annexe 7 (Metallurgie) */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
            <h3 className="text-sm font-bold text-slate-900 font-display">
              Barème officiel Annexe 7 — CCN Métallurgie (A1 à E10)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Classe</th>
                    <th className="py-2 pr-3 font-semibold">Taux Annexe 7</th>
                    <th className="py-2 pr-3 font-semibold text-right">À 3 ans</th>
                    <th className="py-2 pr-3 font-semibold text-right">À 10 ans</th>
                    <th className="py-2 font-semibold text-right">À 15 ans (max)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {METALLURGIE_CLASSES.map((cls) => {
                    const isCurrent = mode === 'metallurgie' && cls.id === metalClass;
                    return (
                      <tr
                        key={cls.id}
                        className={isCurrent ? 'bg-[#002395]/[0.04] font-semibold text-[#002395]' : 'text-slate-700'}
                      >
                        <td className="py-2 pr-3 font-sans font-semibold">{cls.id}</td>
                        <td className="py-2 pr-3">{formatFrenchNumber(cls.ratePercent, 2)} %</td>
                        <td className="py-2 pr-3 text-right">
                          {formatEuro(roundCents(pointValue * cls.ratePercent * 3))}
                        </td>
                        <td className="py-2 pr-3 text-right">
                          {formatEuro(roundCents(pointValue * cls.ratePercent * 10))}
                        </td>
                        <td className="py-2 text-right">
                          {formatEuro(roundCents(pointValue * cls.ratePercent * 15))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-slate-500">
              Montants bruts mensuels base 35h calculés avec la valeur du point saisie ({formatEuro(pointValue)}).
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, ShieldCheck } from 'lucide-react';
import { toDateKey } from '../utils/frenchHolidays';
import {
  loadStoredJson,
  readFiniteNumber,
  readIntInRange,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro, formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange, validateIntRange, validateIsoDate } from '../utils/validation';

type AgeBracket = 'under-55' | '55-56' | '57-plus';

const STORAGE_KEY = 'chronopaie_chomage_are_v1';

// Official 2026 France Travail / Unédic constants
const ARE_PARTIE_FIXE = 13.18;
const ARE_RATE_LOW = 0.404;
const ARE_RATE_HIGH = 0.57;
const ARE_MIN_DAILY = 32.13;
const ARE_MAX_DAILY = 294.21;
const ARE_CSG_THRESHOLD_DAILY = 61.0;
const ARE_CSG_CRDS_EFFECTIVE = 0.067 * 0.9825; // 6.2% CSG + 0.5% CRDS on 98.25%
const ARE_RETRAITE_RATE = 0.03; // 3% of SJR
const DIFFERE_SPECIFIQUE_DIVISOR = 109.6;

interface StoredChomage {
  monthlyGross: number;
  monthsWorked: number;
  ageBracket: AgeBracket;
  iccpAmount: number;
  supraLegalAmount: number;
  isEcoLicenciement: boolean;
  contractEndDateStr: string;
  pasPct: number;
}

const AGE_OPTIONS: Array<{
  key: AgeBracket;
  label: string;
  maxDays: number;
  maxMonthsLabel: string;
}> = [
  { key: 'under-55', label: 'Moins de 55 ans', maxDays: 548, maxMonthsLabel: '18 mois max (548 j)' },
  { key: '55-56', label: '55 à 56 ans', maxDays: 685, maxMonthsLabel: '22,5 mois max (685 j)' },
  { key: '57-plus', label: '57 ans et plus', maxDays: 822, maxMonthsLabel: '27 mois max (822 j)' },
];

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function ChomageAreCalculator() {
  const todayKey = useMemo(() => toDateKey(new Date()), []);

  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredChomage>(STORAGE_KEY);
    const monthlyGross = readFiniteNumber(saved?.monthlyGross, 2600, 500, 25000);
    const monthsWorked = readIntInRange(saved?.monthsWorked, 24, 6, 36);
    const ageBracket = readOneOf<AgeBracket>(
      saved?.ageBracket,
      ['under-55', '55-56', '57-plus'],
      'under-55',
    );
    const iccpAmount = readFiniteNumber(saved?.iccpAmount, 850, 0, 50000);
    const supraLegalAmount = readFiniteNumber(saved?.supraLegalAmount, 0, 0, 200000);
    const isEcoLicenciement =
      typeof saved?.isEcoLicenciement === 'boolean' ? saved.isEcoLicenciement : false;
    const contractEndDateStr =
      typeof saved?.contractEndDateStr === 'string' &&
      validateIsoDate(saved.contractEndDateStr, 'Date de fin').valid
        ? saved.contractEndDateStr
        : todayKey;
    const pasPct = readFiniteNumber(saved?.pasPct, 0, 0, 45);

    return {
      monthlyGross,
      monthsWorked,
      ageBracket,
      iccpAmount,
      supraLegalAmount,
      isEcoLicenciement,
      contractEndDateStr,
      pasPct,
    };
  }, [todayKey]);

  const [monthlyGross, setMonthlyGross] = useState<number>(initial.monthlyGross);
  const [grossInput, setGrossInput] = useState<string>(() => formatInputNum(initial.monthlyGross));
  const [grossError, setGrossError] = useState<string | null>(null);

  const [monthsWorked, setMonthsWorked] = useState<number>(initial.monthsWorked);
  const [monthsInput, setMonthsInput] = useState<string>(() => String(initial.monthsWorked));
  const [monthsError, setMonthsError] = useState<string | null>(null);

  const [ageBracket, setAgeBracket] = useState<AgeBracket>(initial.ageBracket);

  const [iccpAmount, setIccpAmount] = useState<number>(initial.iccpAmount);
  const [iccpInput, setIccpInput] = useState<string>(() => formatInputNum(initial.iccpAmount));
  const [iccpError, setIccpError] = useState<string | null>(null);

  const [supraLegalAmount, setSupraLegalAmount] = useState<number>(initial.supraLegalAmount);
  const [supraInput, setSupraInput] = useState<string>(() => formatInputNum(initial.supraLegalAmount));
  const [supraError, setSupraError] = useState<string | null>(null);

  const [isEcoLicenciement, setIsEcoLicenciement] = useState<boolean>(initial.isEcoLicenciement);

  const [contractEndDateStr, setContractEndDateStr] = useState<string>(initial.contractEndDateStr);
  const [pasPct, setPasPct] = useState<number>(initial.pasPct);
  const [pasInput, setPasInput] = useState<string>(() => formatInputNum(initial.pasPct));
  const [pasError, setPasError] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  const dateCheck = useMemo(
    () => validateIsoDate(contractEndDateStr, 'Date de fin de contrat'),
    [contractEndDateStr],
  );

  useEffect(() => {
    saveStoredJson<StoredChomage>(STORAGE_KEY, {
      monthlyGross,
      monthsWorked,
      ageBracket,
      iccpAmount,
      supraLegalAmount,
      isEcoLicenciement,
      contractEndDateStr: dateCheck.valid ? contractEndDateStr : todayKey,
      pasPct,
    });
  }, [
    monthlyGross,
    monthsWorked,
    ageBracket,
    iccpAmount,
    supraLegalAmount,
    isEcoLicenciement,
    contractEndDateStr,
    dateCheck.valid,
    todayKey,
    pasPct,
  ]);

  const calc = useMemo(() => {
    // SJR = annual gross / 365
    const sjr = (monthlyGross * 12) / 365;
    const formula1 = ARE_RATE_LOW * sjr + ARE_PARTIE_FIXE;
    const formula2 = ARE_RATE_HIGH * sjr;
    const bestRaw = Math.max(formula1, formula2);
    const usedFormula = formula1 >= formula2 ? '40,4% SJR + 13,18 €' : '57% SJR';

    // Floor 32.13 €, capped at 75% SJR and official plafond 294.21 €/j
    const dailyGross = roundCents(
      Math.min(ARE_MAX_DAILY, Math.min(0.75 * sjr, Math.max(ARE_MIN_DAILY, bestRaw))),
    );

    // Retenue retraite complémentaire (3% SJR) only if net stays >= 32.13 €
    const rawRetraite = roundCents(sjr * ARE_RETRAITE_RATE);
    const retraiteDeduction =
      dailyGross - rawRetraite >= ARE_MIN_DAILY ? rawRetraite : 0;

    // CSG + CRDS (6.7% on 98.25% of gross ARE) only if gross ARE >= 61 €/j, never reducing below 61 €
    let csgCrdsDeduction = 0;
    if (dailyGross >= ARE_CSG_THRESHOLD_DAILY) {
      const rawCsgCrds = roundCents(dailyGross * ARE_CSG_CRDS_EFFECTIVE);
      const afterRetraite = dailyGross - retraiteDeduction;
      if (afterRetraite > ARE_CSG_THRESHOLD_DAILY) {
        csgCrdsDeduction = roundCents(
          Math.min(rawCsgCrds, afterRetraite - ARE_CSG_THRESHOLD_DAILY),
        );
      }
    }

    const dailyNetBeforePas = roundCents(
      Math.max(0, dailyGross - retraiteDeduction - csgCrdsDeduction),
    );
    const dailyNetAfterPas = roundCents(dailyNetBeforePas * Math.max(0, 1 - pasPct / 100));

    // Since April 1, 2025 reform: France Travail pays a fixed 30-day monthly base
    const monthlyGrossAre = roundCents(dailyGross * 30);
    const monthlyNetBeforePas = roundCents(dailyNetBeforePas * 30);
    const monthlyNetAfterPas = roundCents(dailyNetAfterPas * 30);
    const replacementRatePct =
      monthlyGross > 0 ? Math.round((monthlyGrossAre / monthlyGross) * 100) : 0;

    // Duration (April 2025 reform: 18m <55, 22.5m 55-56, 27m >=57, with 0.75 conjoncturel coeff, min 182 days)
    const ageConfig = AGE_OPTIONS.find((a) => a.key === ageBracket) ?? AGE_OPTIONS[0];
    const workedCalendarDays = Math.round(monthsWorked * 30.4375);
    const durationDays = Math.min(
      ageConfig.maxDays,
      Math.max(182, Math.round(workedCalendarDays * 0.75)),
    );
    const durationMonths = Math.round((durationDays / 30.4375) * 10) / 10;

    // Différés d'indemnisation
    const fixedWaitingDays = 7;
    const cpDiffereDays = sjr > 0 ? Math.min(30, Math.floor(iccpAmount / sjr)) : 0;
    const specificCap = isEcoLicenciement ? 75 : 150;
    const specificDiffereDays = Math.min(
      specificCap,
      Math.floor(supraLegalAmount / DIFFERE_SPECIFIQUE_DIVISOR),
    );
    const totalDiffereDays = fixedWaitingDays + cpDiffereDays + specificDiffereDays;

    const endContract = dateCheck.value ?? new Date();
    const firstIndemnizedDate = addDays(endContract, 1 + totalDiffereDays);

    return {
      sjr: roundCents(sjr),
      usedFormula,
      dailyGross,
      retraiteDeduction,
      csgCrdsDeduction,
      dailyNetBeforePas,
      dailyNetAfterPas,
      monthlyGrossAre,
      monthlyNetBeforePas,
      monthlyNetAfterPas,
      replacementRatePct,
      durationDays,
      durationMonths,
      fixedWaitingDays,
      cpDiffereDays,
      specificDiffereDays,
      totalDiffereDays,
      firstIndemnizedDate,
    };
  }, [
    monthlyGross,
    monthsWorked,
    ageBracket,
    iccpAmount,
    supraLegalAmount,
    isEcoLicenciement,
    dateCheck.value,
    pasPct,
  ]);

  const handleCopySummary = async () => {
    const lines = [
      `Simulation Chômage ARE France Travail (Barème 2026)`,
      `Salaire brut mensuel : ${formatEuro(monthlyGross)} · SJR estimé : ${formatEuro(calc.sjr)}/jour`,
      `Formule retenue : ${calc.usedFormula}`,
      `---`,
      `ARE brute : ${formatEuro(calc.dailyGross)}/j (${formatEuro(calc.monthlyGrossAre)}/mois base 30j)`,
      `ARE nette avant impôt : ${formatEuro(calc.dailyNetBeforePas)}/j (${formatEuro(calc.monthlyNetBeforePas)}/mois)`,
      `ARE nette après PAS (${formatFrenchNumber(pasPct, 1)}%) : ${formatEuro(calc.monthlyNetAfterPas)}/mois`,
      `Durée estimée : ${calc.durationDays} jours (~${formatFrenchNumber(calc.durationMonths, 1)} mois)`,
      `Différé total : ${calc.totalDiffereDays} jours (début estimé le ${calc.firstIndemnizedDate.toLocaleDateString('fr-FR')})`,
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
    <section aria-label="Simulateur allocation chômage ARE France Travail 2026" className="space-y-6">
      {/* 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">ARE nette mensuelle (30 j)</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#002395] font-mono tabular-nums">
              {formatEuro(calc.monthlyNetAfterPas)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatEuro(calc.dailyNetAfterPas)} / jour · {pasPct > 0 ? `après PAS ${formatFrenchNumber(pasPct, 1)}%` : 'avant impôt'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">ARE brute (base 30 jours)</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(calc.monthlyGrossAre)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatEuro(calc.dailyGross)} / j · ~{calc.replacementRatePct}% du brut
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Durée d&apos;indemnisation</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {calc.durationDays} j
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Soit environ {formatFrenchNumber(calc.durationMonths, 1)} mois
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Différé avant 1er jour payé</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#C9191E] font-mono tabular-nums">
              {calc.totalDiffereDays} j
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Début : {dateCheck.valid ? calc.firstIndemnizedDate.toLocaleDateString('fr-FR') : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Salary, Age, Duration & Différés (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#002395]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Vos paramètres France Travail (Barème 2026)
            </h2>
          </div>

          <div className="p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="are-gross" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Salaire mensuel brut moyen (primes incluses)
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    grossError
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    id="are-gross"
                    type="text"
                    inputMode="decimal"
                    value={grossInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setGrossInput(raw);
                      const check = validateDecimalRange(raw, 500, 25000, 'Salaire mensuel brut', '2600');
                      if (!check.valid || check.value === undefined) {
                        setGrossError(check.error || 'Montant invalide.');
                        return;
                      }
                      setGrossError(null);
                      setMonthlyGross(check.value);
                    }}
                    aria-invalid={Boolean(grossError)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1.5">€</span>
                </div>
                {grossError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{grossError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="are-months" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Mois travaillés sur la période de référence (6–36)
                </label>
                <input
                  data-clarity-mask="true"
                  id="are-months"
                  type="text"
                  inputMode="numeric"
                  value={monthsInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setMonthsInput(raw);
                    const check = validateIntRange(raw, 6, 36, 'Mois travaillés', 'mois');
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
            </div>

            {/* Age Bracket */}
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">
                Âge à la fin du contrat (réforme durées avril 2025)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {AGE_OPTIONS.map((opt) => {
                  const active = ageBracket === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setAgeBracket(opt.key)}
                      className={`p-2.5 text-left rounded-lg border transition-all cursor-pointer ${
                        active
                          ? 'bg-blue-50/70 border-[#002395] text-[#002395]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-[#002395]/40'
                      }`}
                    >
                      <p className="text-xs font-semibold">{opt.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{opt.maxMonthsLabel}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Différés inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div>
                <label htmlFor="are-iccp" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Indemnité congés payés versée (ICCP brute)
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    iccpError
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    id="are-iccp"
                    type="text"
                    inputMode="decimal"
                    value={iccpInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setIccpInput(raw);
                      const check = validateDecimalRange(raw, 0, 50000, 'ICCP', '850');
                      if (!check.valid || check.value === undefined) {
                        setIccpError(check.error || 'Montant invalide.');
                        return;
                      }
                      setIccpError(null);
                      setIccpAmount(check.value);
                    }}
                    aria-invalid={Boolean(iccpError)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1.5">€</span>
                </div>
                {iccpError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{iccpError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="are-supra" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Indemnité supra-légale de rupture (au-delà du légal)
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    supraError
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    id="are-supra"
                    type="text"
                    inputMode="decimal"
                    value={supraInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setSupraInput(raw);
                      const check = validateDecimalRange(raw, 0, 200000, 'Indemnité supra-légale', '0');
                      if (!check.valid || check.value === undefined) {
                        setSupraError(check.error || 'Montant invalide.');
                        return;
                      }
                      setSupraError(null);
                      setSupraLegalAmount(check.value);
                    }}
                    aria-invalid={Boolean(supraError)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1.5">€</span>
                </div>
                {supraError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{supraError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="are-end-date" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Date de fin du contrat de travail
                </label>
                <input
                  data-clarity-mask="true"
                  id="are-end-date"
                  type="date"
                  value={contractEndDateStr}
                  onChange={(e) => setContractEndDateStr(e.target.value)}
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
                <label htmlFor="are-pas" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Prélèvement à la source (PAS %)
                </label>
                <input
                  data-clarity-mask="true"
                  id="are-pas"
                  type="text"
                  inputMode="decimal"
                  value={pasInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setPasInput(raw);
                    const check = validateDecimalRange(raw, 0, 45, 'Taux PAS', '0');
                    if (!check.valid || check.value === undefined) {
                      setPasError(check.error || 'Taux invalide.');
                      return;
                    }
                    setPasError(null);
                    setPasPct(check.value);
                  }}
                  aria-invalid={Boolean(pasError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    pasError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {pasError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{pasError}</span>
                  </p>
                )}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                data-clarity-mask="true"
                type="checkbox"
                checked={isEcoLicenciement}
                onChange={(e) => setIsEcoLicenciement(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-[#002395] focus:ring-[#002395]"
              />
              <span>Licenciement économique (plafond différé spécifique réduit à 75 jours au lieu de 150)</span>
            </label>
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Formule retenue : <span className="font-mono font-semibold text-slate-900">{calc.usedFormula}</span> (plancher 32,13 €/j).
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
                  <span>Copier l&apos;estimation</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Detailed Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Détail du calcul ARE &amp; différés
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mensualisation fixe sur 30 jours (réforme Unédic en vigueur).
            </p>
          </div>

          <div className="p-5 space-y-2.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">Salaire Journalier de Référence (SJR)</span>
              <span className="text-slate-900 font-semibold">{formatEuro(calc.sjr)} / j</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">Allocation brute journalière</span>
              <span className="text-slate-900">{formatEuro(calc.dailyGross)} / j</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">Retraite complémentaire (3% SJR)</span>
              <span className="text-[#C9191E]">- {formatEuro(calc.retraiteDeduction)} / j</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">CSG / CRDS (seuil 61 €/j)</span>
              <span className="text-[#C9191E]">- {formatEuro(calc.csgCrdsDeduction)} / j</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-[#002395] text-sm">
              <span className="font-sans text-slate-900">ARE nette (base 30 jours)</span>
              <span>{formatEuro(calc.monthlyNetBeforePas)}</span>
            </div>
          </div>

          <div className="p-5 space-y-2.5 text-xs font-mono tabular-nums">
            <p className="font-sans font-semibold text-slate-900 mb-1">
              Décompte des différés d&apos;indemnisation
            </p>
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">Délai d&apos;attente incompressible</span>
              <span>{calc.fixedWaitingDays} jours</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">Différé congés payés (ICCP ÷ SJR, max 30j)</span>
              <span>{calc.cpDiffereDays} jours</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">Différé spécifique (supra-légal ÷ 109,6 €)</span>
              <span>{calc.specificDiffereDays} jours</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-[#C9191E]">
              <span className="font-sans text-slate-900">Total carence avant 1er jour indemnisé</span>
              <span>{calc.totalDiffereDays} jours</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

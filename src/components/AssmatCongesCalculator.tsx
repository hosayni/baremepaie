import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Baby, Check, Copy, Sparkles } from 'lucide-react';
import {
  loadStoredJson,
  readFiniteNumber,
  readIntInRange,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro, formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange, validateIntRange } from '../utils/validation';

type AssmatContractType = 'incomplete' | 'complete';
type AmountMode = 'brut' | 'net';
type PaymentMode = 'juin' | 'principale' | 'prise';

const STORAGE_KEY = 'baremepaie_conges_assmat_v1';
const COEFF_NET_STANDARD = 0.7812;
const COEFF_NET_ALSACE = 0.7682;

interface StoredAssmatState {
  contractType: AssmatContractType;
  amountMode: AmountMode;
  paymentMode: PaymentMode;
  alsaceMoselle: boolean;
  workedWeeks: number;
  workedMonths: number;
  childrenUnder15: number;
  weeklyHours: number;
  hourlyRate: number;
  totalRefSalary: number;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

export function AssmatCongesCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredAssmatState>(STORAGE_KEY);
    return {
      contractType: readOneOf<AssmatContractType>(
        saved?.contractType,
        ['incomplete', 'complete'],
        'incomplete',
      ),
      amountMode: readOneOf<AmountMode>(saved?.amountMode, ['brut', 'net'], 'brut'),
      paymentMode: readOneOf<PaymentMode>(
        saved?.paymentMode,
        ['juin', 'principale', 'prise'],
        'juin',
      ),
      alsaceMoselle: typeof saved?.alsaceMoselle === 'boolean' ? saved.alsaceMoselle : false,
      workedWeeks: readFiniteNumber(saved?.workedWeeks, 38, 0, 46),
      workedMonths: readFiniteNumber(saved?.workedMonths, 12, 0, 12),
      childrenUnder15: readIntInRange(saved?.childrenUnder15, 0, 0, 6),
      weeklyHours: readFiniteNumber(saved?.weeklyHours, 40, 1, 50),
      hourlyRate: readFiniteNumber(saved?.hourlyRate, 4.5, 1, 30),
      totalRefSalary: readFiniteNumber(saved?.totalRefSalary, 7200, 0, 100000),
    };
  }, []);

  const [contractType, setContractType] = useState<AssmatContractType>(initial.contractType);
  const [amountMode, setAmountMode] = useState<AmountMode>(initial.amountMode);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(initial.paymentMode);
  const [alsaceMoselle, setAlsaceMoselle] = useState<boolean>(initial.alsaceMoselle);

  const [workedWeeks, setWorkedWeeks] = useState<number>(initial.workedWeeks);
  const [workedWeeksInput, setWorkedWeeksInput] = useState<string>(() =>
    formatInputNum(initial.workedWeeks),
  );
  const [workedWeeksError, setWorkedWeeksError] = useState<string | null>(null);

  const [workedMonths, setWorkedMonths] = useState<number>(initial.workedMonths);
  const [workedMonthsInput, setWorkedMonthsInput] = useState<string>(() =>
    formatInputNum(initial.workedMonths),
  );
  const [workedMonthsError, setWorkedMonthsError] = useState<string | null>(null);

  const [childrenUnder15, setChildrenUnder15] = useState<number>(initial.childrenUnder15);
  const [childrenInput, setChildrenInput] = useState<string>(String(initial.childrenUnder15));
  const [childrenError, setChildrenError] = useState<string | null>(null);

  const [weeklyHours, setWeeklyHours] = useState<number>(initial.weeklyHours);
  const [weeklyHoursInput, setWeeklyHoursInput] = useState<string>(() =>
    formatInputNum(initial.weeklyHours),
  );
  const [weeklyHoursError, setWeeklyHoursError] = useState<string | null>(null);

  const [hourlyRate, setHourlyRate] = useState<number>(initial.hourlyRate);
  const [hourlyRateInput, setHourlyRateInput] = useState<string>(() =>
    formatInputNum(initial.hourlyRate),
  );
  const [hourlyRateError, setHourlyRateError] = useState<string | null>(null);

  const [totalRefSalary, setTotalRefSalary] = useState<number>(initial.totalRefSalary);
  const [totalRefInput, setTotalRefInput] = useState<string>(() =>
    formatInputNum(initial.totalRefSalary),
  );
  const [totalRefError, setTotalRefError] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredAssmatState>(STORAGE_KEY, {
      contractType,
      amountMode,
      paymentMode,
      alsaceMoselle,
      workedWeeks,
      workedMonths,
      childrenUnder15,
      weeklyHours,
      hourlyRate,
      totalRefSalary,
    });
  }, [
    contractType,
    amountMode,
    paymentMode,
    alsaceMoselle,
    workedWeeks,
    workedMonths,
    childrenUnder15,
    weeklyHours,
    hourlyRate,
    totalRefSalary,
  ]);

  const netCoeff = alsaceMoselle ? COEFF_NET_ALSACE : COEFF_NET_STANDARD;

  const handleToggleAmountMode = (nextMode: AmountMode) => {
    if (nextMode === amountMode) return;
    const factor = nextMode === 'net' ? netCoeff : 1 / netCoeff;
    const nextRate = roundCents(hourlyRate * factor);
    const nextTotal = roundCents(totalRefSalary * factor);
    setAmountMode(nextMode);
    setHourlyRate(nextRate);
    setHourlyRateInput(formatInputNum(nextRate));
    setHourlyRateError(null);
    setTotalRefSalary(nextTotal);
    setTotalRefInput(formatInputNum(nextTotal));
    setTotalRefError(null);
  };

  const handleAutoEstimateRefSalary = () => {
    const estimatedWeeks =
      contractType === 'incomplete' ? workedWeeks : roundCents((workedMonths / 12) * 52);
    const estimated = roundCents(estimatedWeeks * weeklyHours * hourlyRate);
    setTotalRefSalary(estimated);
    setTotalRefInput(formatInputNum(estimated));
    setTotalRefError(null);
  };

  const results = useMemo(() => {
    // 1. Acquisition des jours ouvrables (CCN IDCC 3239 Art. 48-1-1-1)
    const rawDays =
      contractType === 'incomplete'
        ? (workedWeeks / 4) * 2.5
        : workedMonths * 2.5;
    const baseAcquiredDays = Math.min(30, Math.ceil(Math.max(0, rawDays) - 1e-9));
    const bonusChildrenDays = Math.max(0, Math.min(30 - baseAcquiredDays, childrenUnder15 * 2));
    const totalAcquiredDays = Math.min(30, baseAcquiredDays + bonusChildrenDays);

    // 2. Conversion des entrées en Brut de référence
    const hourlyRateBrut = amountMode === 'brut' ? hourlyRate : hourlyRate / netCoeff;
    const totalRefBrut = amountMode === 'brut' ? totalRefSalary : totalRefSalary / netCoeff;

    // 3. Double calcul obligatoire (CCN IDCC 3239 Art. 48-1-1-5)
    // Méthode 1 : 10 % de la rémunération brute de la période de référence (hors entretien & repas)
    const tenthBrut = roundCents(totalRefBrut * 0.1);
    const tenthNet = roundCents(tenthBrut * netCoeff);

    // Méthode 2 : Maintien de salaire = (jours ouvrables acquis / 6) * heures/sem * taux horaire brut
    const weeksOfLeave = totalAcquiredDays / 6;
    const maintienBrut = roundCents(weeksOfLeave * weeklyHours * hourlyRateBrut);
    const maintienNet = roundCents(maintienBrut * netCoeff);

    const winner: 'dixieme' | 'maintien' | 'egal' =
      Math.abs(tenthBrut - maintienBrut) < 0.01
        ? 'egal'
        : tenthBrut > maintienBrut
          ? 'dixieme'
          : 'maintien';

    const retainedBrut = Math.max(tenthBrut, maintienBrut);
    const retainedNet = roundCents(retainedBrut * netCoeff);
    const diffBrut = roundCents(Math.abs(tenthBrut - maintienBrut));
    const diffNet = roundCents(Math.abs(tenthNet - maintienNet));

    // Montant par jour ouvrable pris (utile si paiement au fur et à mesure de la prise)
    const perDayBrut = totalAcquiredDays > 0 ? roundCents(retainedBrut / totalAcquiredDays) : 0;
    const perDayNet = totalAcquiredDays > 0 ? roundCents(retainedNet / totalAcquiredDays) : 0;

    // Salaire mensuel mensualisé indicatif pour aider au remplissage Pajemploi
    const monthlyBaseBrut =
      contractType === 'incomplete'
        ? roundCents((hourlyRateBrut * weeklyHours * workedWeeks) / 12)
        : roundCents((hourlyRateBrut * weeklyHours * 52) / 12);
    const monthlyBaseNet = roundCents(monthlyBaseBrut * netCoeff);

    return {
      rawDays,
      baseAcquiredDays,
      bonusChildrenDays,
      totalAcquiredDays,
      weeksOfLeave,
      hourlyRateBrut,
      totalRefBrut,
      tenthBrut,
      tenthNet,
      maintienBrut,
      maintienNet,
      winner,
      retainedBrut,
      retainedNet,
      diffBrut,
      diffNet,
      perDayBrut,
      perDayNet,
      monthlyBaseBrut,
      monthlyBaseNet,
      pajemploiDaysToDeclare: contractType === 'incomplete' ? totalAcquiredDays : 0,
    };
  }, [
    contractType,
    workedWeeks,
    workedMonths,
    childrenUnder15,
    amountMode,
    hourlyRate,
    totalRefSalary,
    weeklyHours,
    netCoeff,
  ]);

  const handleCopySummary = async () => {
    const modeLabel =
      contractType === 'incomplete'
        ? `Année incomplète (${formatFrenchNumber(workedWeeks, 1)} sem. travaillées)`
        : `Année complète (${formatFrenchNumber(workedMonths, 1)} mois travaillés)`;
    const winnerLabel =
      results.winner === 'dixieme'
        ? 'Règle du 10 %'
        : results.winner === 'maintien'
          ? 'Maintien de salaire'
          : 'Égalité 10 % / Maintien';
    const text = [
      `Récapitulatif Congés Payés Assistante Maternelle (BarèmePaie – CCN IDCC 3239)`,
      `Contrat : ${modeLabel}`,
      `Jours ouvrables acquis : ${results.totalAcquiredDays} j (dont +${results.bonusChildrenDays} j enfant < 15 ans)`,
      `Méthode du 10 % : ${formatEuro(results.tenthBrut)} brut (${formatEuro(results.tenthNet)} net)`,
      `Maintien de salaire : ${formatEuro(results.maintienBrut)} brut (${formatEuro(results.maintienNet)} net)`,
      `Indemnité retenue (${winnerLabel}) : ${formatEuro(results.retainedBrut)} brut → ${formatEuro(results.retainedNet)} net Pajemploi`,
      contractType === 'incomplete'
        ? `Déclaration Pajemploi : ${results.pajemploiDaysToDeclare} jours de CP à déclarer en sus du salaire mensualisé.`
        : `Déclaration Pajemploi : 0 jour dans la case CP (congés inclus dans la mensualisation en année complète).`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  return (
    <section className="space-y-6" aria-label="Simulateur congés payés assistante maternelle et Pajemploi">
      {/* Main 2-column workspace: Parameters left, Institutional Results right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Form Card */}
        <div className="lg:col-span-6 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-display flex items-center gap-2">
                <Baby className="w-5 h-5 text-[#002395]" aria-hidden="true" />
                Paramètres du contrat Assmat
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Période de référence du 1er juin N-1 au 31 mai N · CCN IDCC 3239
              </p>
            </div>
          </div>

          {/* Segmented Contract Type Toggle */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">
              Type de mensualisation
            </span>
            <div
              role="group"
              aria-label="Type de contrat assistante maternelle"
              className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl"
            >
              <button
                type="button"
                onClick={() => setContractType('incomplete')}
                className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  contractType === 'incomplete'
                    ? 'bg-white text-[#002395] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Année incomplète (≤ 46 sem.)
              </button>
              <button
                type="button"
                onClick={() => setContractType('complete')}
                className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                  contractType === 'complete'
                    ? 'bg-white text-[#002395] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Année complète (52 sem.)
              </button>
            </div>
          </div>

          {/* Acquisition row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {contractType === 'incomplete' ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="assmat-worked-weeks"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Semaines travaillées (1er juin – 31 mai)
                </label>
                <input
                  data-clarity-mask="true"
                  id="assmat-worked-weeks"
                  type="text"
                  inputMode="decimal"
                  value={workedWeeksInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setWorkedWeeksInput(raw);
                    const check = validateDecimalRange(raw, 0, 46, 'Semaines travaillées');
                    if (check.valid && check.value !== undefined) {
                      setWorkedWeeks(check.value);
                      setWorkedWeeksError(null);
                    } else {
                      setWorkedWeeksError(check.error ?? null);
                    }
                  }}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
                    workedWeeksError
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-slate-200 focus:border-[#002395] focus:ring-[#002395]/15'
                  }`}
                />
                {workedWeeksError ? (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {workedWeeksError}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Inclut les semaines de CP acquises l’année précédente.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <label
                  htmlFor="assmat-worked-months"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Mois travaillés (1er juin – 31 mai)
                </label>
                <input
                  data-clarity-mask="true"
                  id="assmat-worked-months"
                  type="text"
                  inputMode="decimal"
                  value={workedMonthsInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setWorkedMonthsInput(raw);
                    const check = validateDecimalRange(raw, 0, 12, 'Mois travaillés');
                    if (check.valid && check.value !== undefined) {
                      setWorkedMonths(check.value);
                      setWorkedMonthsError(null);
                    } else {
                      setWorkedMonthsError(check.error ?? null);
                    }
                  }}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
                    workedMonthsError
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-slate-200 focus:border-[#002395] focus:ring-[#002395]/15'
                  }`}
                />
                {workedMonthsError ? (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {workedMonthsError}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    2,5 jours ouvrables par mois (max 30 jours/an).
                  </p>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="assmat-children"
                className="block text-xs font-semibold text-slate-700"
              >
                Enfants &lt; 15 ans de l’assmat
              </label>
              <input
                data-clarity-mask="true"
                id="assmat-children"
                type="text"
                inputMode="numeric"
                value={childrenInput}
                onChange={(e) => {
                  const raw = e.target.value;
                  setChildrenInput(raw);
                  const check = validateIntRange(raw, 0, 6, 'Enfants à charge');
                  if (check.valid && check.value !== undefined) {
                    setChildrenUnder15(check.value);
                    setChildrenError(null);
                  } else {
                    setChildrenError(check.error ?? null);
                  }
                }}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
                  childrenError
                    ? 'border-red-300 focus:ring-red-200'
                    : 'border-slate-200 focus:border-[#002395] focus:ring-[#002395]/15'
                }`}
              />
              {childrenError ? (
                <p className="text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {childrenError}
                </p>
              ) : (
                <p className="text-[11px] text-slate-500">
                  +2 j ouvrables / enfant (plafonné à 30 j au total).
                </p>
              )}
            </div>
          </div>

          {/* Brut / Net toggle */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Devise de saisie des montants
              </span>
              <div className="inline-flex p-0.5 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => handleToggleAmountMode('brut')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    amountMode === 'brut'
                      ? 'bg-white text-[#002395] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Brut (contrat)
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleAmountMode('net')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    amountMode === 'net'
                      ? 'bg-white text-[#002395] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Net (Pajemploi)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="assmat-weekly-hours"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Heures d’accueil / semaine
                </label>
                <input
                  data-clarity-mask="true"
                  id="assmat-weekly-hours"
                  type="text"
                  inputMode="decimal"
                  value={weeklyHoursInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setWeeklyHoursInput(raw);
                    const check = validateDecimalRange(raw, 1, 50, 'Heures par semaine');
                    if (check.valid && check.value !== undefined) {
                      setWeeklyHours(check.value);
                      setWeeklyHoursError(null);
                    } else {
                      setWeeklyHoursError(check.error ?? null);
                    }
                  }}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
                    weeklyHoursError
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-slate-200 focus:border-[#002395] focus:ring-[#002395]/15'
                  }`}
                />
                {weeklyHoursError && (
                  <p className="text-xs text-red-600">{weeklyHoursError}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="assmat-hourly-rate"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Taux horaire ({amountMode === 'brut' ? '€ brut/h' : '€ net/h'})
                </label>
                <input
                  data-clarity-mask="true"
                  id="assmat-hourly-rate"
                  type="text"
                  inputMode="decimal"
                  value={hourlyRateInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setHourlyRateInput(raw);
                    const check = validateDecimalRange(raw, 1, 30, 'Taux horaire');
                    if (check.valid && check.value !== undefined) {
                      setHourlyRate(check.value);
                      setHourlyRateError(null);
                    } else {
                      setHourlyRateError(check.error ?? null);
                    }
                  }}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
                    hourlyRateError
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-slate-200 focus:border-[#002395] focus:ring-[#002395]/15'
                  }`}
                />
                {hourlyRateError && (
                  <p className="text-xs text-red-600">{hourlyRateError}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="assmat-total-ref"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Total salaires perçus 1er juin – 31 mai ({amountMode === 'brut' ? '€ brut' : '€ net'})
                </label>
                <button
                  type="button"
                  onClick={handleAutoEstimateRefSalary}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#002395] hover:underline cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Estimer depuis le contrat
                </button>
              </div>
              <input
                data-clarity-mask="true"
                id="assmat-total-ref"
                type="text"
                inputMode="decimal"
                value={totalRefInput}
                onChange={(e) => {
                  const raw = e.target.value;
                  setTotalRefInput(raw);
                  const check = validateDecimalRange(raw, 0, 100000, 'Salaires de référence');
                  if (check.valid && check.value !== undefined) {
                    setTotalRefSalary(check.value);
                    setTotalRefError(null);
                  } else {
                    setTotalRefError(check.error ?? null);
                  }
                }}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 ${
                  totalRefError
                    ? 'border-red-300 focus:ring-red-200'
                    : 'border-slate-200 focus:border-[#002395] focus:ring-[#002395]/15'
                }`}
              />
              {totalRefError ? (
                <p className="text-xs text-red-600">{totalRefError}</p>
              ) : (
                <p className="text-[11px] text-slate-500">
                  Hors indemnités d’entretien, de repas et kilométriques (inclure les CP payés l’an passé).
                </p>
              )}
            </div>
          </div>

          {/* Payment mode (only for incomplete year) & Alsace-Moselle toggle */}
          {contractType === 'incomplete' && (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <span className="block text-xs font-semibold text-slate-700">
                Mode de paiement convenu au contrat (CCN IDCC 3239)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    { id: 'juin', label: 'En 1 fois en juin' },
                    { id: 'principale', label: 'Prise principale' },
                    { id: 'prise', label: 'Au fur et à mesure' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMode(opt.id)}
                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                      paymentMode === opt.id
                        ? 'border-[#002395] bg-[#002395]/5 text-[#002395]'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 cursor-pointer">
            <span className="text-xs text-slate-600">
              Régime local Alsace-Moselle (coefficient net 76,82 % au lieu de 78,12 %)
            </span>
            <input
              data-clarity-mask="true"
              type="checkbox"
              checked={alsaceMoselle}
              onChange={(e) => setAlsaceMoselle(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#002395] focus:ring-[#002395]"
            />
          </label>
        </div>

        {/* Right: Results & Pajemploi Declaration Guide */}
        <div className="lg:col-span-6 space-y-5">
          {/* Primary Hero Result Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#002395]">
                  Indemnité légale retenue (méthode la plus favorable)
                </p>
                <div className="mt-1.5 flex items-baseline gap-3 flex-wrap">
                  <span className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                    {formatEuro(results.retainedNet)}
                  </span>
                  <span className="text-sm font-medium text-slate-500">net Pajemploi</span>
                </div>
                <p className="text-sm text-slate-600 mt-1 font-mono tabular-nums">
                  Soit <strong className="text-slate-900">{formatEuro(results.retainedBrut)}</strong> brut
                  {' · '}
                  <span className="text-[#002395] font-sans font-semibold">
                    {results.winner === 'dixieme'
                      ? 'Règle du 10 % gagnante'
                      : results.winner === 'maintien'
                        ? 'Maintien de salaire gagnant'
                        : 'Montants identiques'}
                  </span>
                  {results.diffNet > 0 && (
                    <span className="text-slate-500 font-sans">
                      {' '}(+{formatEuro(results.diffNet)} net d’écart)
                    </span>
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:border-[#002395] hover:text-[#002395] transition-colors cursor-pointer shrink-0"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copié
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copier le récap
                  </>
                )}
              </button>
            </div>

            {/* Days acquired KPI row */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100">
              <div className="bg-slate-50/80 rounded-xl p-3">
                <p className="text-xs text-slate-500">CP acquis (arrondi sup.)</p>
                <p className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {results.totalAcquiredDays} j
                </p>
                <p className="text-[11px] text-slate-500">
                  {results.bonusChildrenDays > 0
                    ? `${results.baseAcquiredDays} j + ${results.bonusChildrenDays} j enfant`
                    : `Brut : ${formatFrenchNumber(results.rawDays, 2)} j`}
                </p>
              </div>
              <div className="bg-slate-50/80 rounded-xl p-3">
                <p className="text-xs text-slate-500">Équivalent semaines</p>
                <p className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {formatFrenchNumber(results.weeksOfLeave, 2)} sem.
                </p>
                <p className="text-[11px] text-slate-500">Base 6 j ouvrables/sem.</p>
              </div>
              <div className="bg-slate-50/80 rounded-xl p-3">
                <p className="text-xs text-slate-500">Valeur / jour ouvrable</p>
                <p className="text-lg font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                  {formatEuro(results.perDayNet)}
                </p>
                <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                  {formatEuro(results.perDayBrut)} brut / j
                </p>
              </div>
            </div>

            {/* Side-by-side Double Comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div
                className={`rounded-xl border p-4 space-y-1.5 ${
                  results.winner === 'dixieme'
                    ? 'border-[#002395] bg-[#002395]/[0.03]'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">1. Méthode du 10 %</span>
                  {results.winner === 'dixieme' && (
                    <span className="text-[11px] font-semibold text-[#002395]">Retenue</span>
                  )}
                </div>
                <p className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {formatEuro(results.tenthNet)} <span className="text-xs font-normal text-slate-500">net</span>
                </p>
                <p className="text-xs text-slate-600 font-mono tabular-nums">
                  {formatEuro(results.tenthBrut)} brut
                </p>
                <p className="text-[11px] text-slate-500 pt-1">
                  10 % × {formatEuro(results.totalRefBrut)} brut de référence
                </p>
              </div>

              <div
                className={`rounded-xl border p-4 space-y-1.5 ${
                  results.winner === 'maintien'
                    ? 'border-[#002395] bg-[#002395]/[0.03]'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">2. Maintien de salaire</span>
                  {results.winner === 'maintien' && (
                    <span className="text-[11px] font-semibold text-[#002395]">Retenue</span>
                  )}
                </div>
                <p className="text-xl font-bold text-slate-900 font-mono tabular-nums">
                  {formatEuro(results.maintienNet)} <span className="text-xs font-normal text-slate-500">net</span>
                </p>
                <p className="text-xs text-slate-600 font-mono tabular-nums">
                  {formatEuro(results.maintienBrut)} brut
                </p>
                <p className="text-[11px] text-slate-500 pt-1">
                  ({results.totalAcquiredDays} ÷ 6) × {formatFrenchNumber(weeklyHours, 1)} h × {formatEuro(results.hourlyRateBrut)}
                </p>
              </div>
            </div>
          </div>

          {/* Pajemploi Declaration Action Box */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
            <h2 className="text-base font-bold text-slate-900 font-display">
              Simulation Pajemploi 2026 : comment remplir votre déclaration ?
            </h2>

            {contractType === 'incomplete' ? (
              <div className="space-y-2.5 text-sm text-slate-600">
                <div className="flex items-center justify-between py-2 border-b border-slate-100 gap-4">
                  <span>Case « Nombre de jours de congés payés »</span>
                  <strong className="font-mono tabular-nums text-slate-900 shrink-0">
                    {paymentMode === 'prise'
                      ? 'Jours pris ce mois'
                      : `${results.pajemploiDaysToDeclare} jours`}
                  </strong>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100 gap-4">
                  <span>
                    {paymentMode === 'juin'
                      ? 'Montant CP net à ajouter en juin'
                      : paymentMode === 'principale'
                        ? 'Montant CP net à ajouter à la prise principale'
                        : 'Montant CP net par jour ouvrable pris'}
                  </span>
                  <strong className="font-mono tabular-nums text-[#002395] shrink-0">
                    +{formatEuro(paymentMode === 'prise' ? results.perDayNet : results.retainedNet)}
                  </strong>
                </div>
                <div className="flex items-center justify-between py-1.5 gap-4">
                  <span>Salaire mensualisé net indicatif + CP (si 1 fois)</span>
                  <strong className="font-mono tabular-nums text-slate-900 shrink-0">
                    {formatEuro(results.monthlyBaseNet + results.retainedNet)} net
                  </strong>
                </div>
                <p className="text-xs text-slate-500 pt-1 leading-relaxed">
                  Ne convertissez pas l’indemnité de congés payés en heures normales sur Pajemploi : déclarez uniquement les heures mensualisées habituelles, remplissez la case « Nombre de jours de congés payés » et ajoutez l’indemnité nette au « Salaire net total ».
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm text-slate-600">
                <div className="flex items-center justify-between py-2 border-b border-slate-100 gap-4">
                  <span>Case « Nombre de jours de congés payés »</span>
                  <strong className="font-mono tabular-nums text-slate-900 shrink-0">0 jour</strong>
                </div>
                <div className="flex flex-wrap items-center justify-between py-2 border-b border-slate-100 gap-x-4 gap-y-1">
                  <span>Régularisation si la règle du 10 % dépasse le maintien</span>
                  <strong className="font-mono tabular-nums text-[#002395]">
                    {results.winner === 'dixieme'
                      ? `+${formatEuro(results.diffNet)} net`
                      : '0,00 € (maintien déjà ≥ 10 %)'}
                  </strong>
                </div>
                <p className="text-xs text-slate-500 pt-1 leading-relaxed">
                  En année complète (52 semaines), les congés payés acquis sont déjà rémunérés par maintien de la mensualisation lors de leur prise : laissez la case « Nombre de jours de congés payés » à zéro sur Pajemploi, sauf fin de contrat (ICCP).
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

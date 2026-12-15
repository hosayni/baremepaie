import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  Copy,
  RotateCcw,
} from 'lucide-react';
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
import { PartnerCallout } from './PartnerCallout';

type MicroActivity = 'bnc' | 'bic-service';
type StatusKey = 'micro' | 'eurl' | 'sasu';

const STORAGE_KEY = 'baremepaie_eurl_sasu_v1';
const EURL_PARTNER_CALLOUT_ENABLED = false;
const MICRO_CA_CAP_2026 = 83600;
const IS_REDUCED_CAP = 42500;

const CA_PRESETS = [60000, 90000, 120000, 160000] as const;

interface StoredEurlSasu {
  annualCa: number;
  annualExpenses: number;
  microActivity: MicroActivity;
  remunerationSharePct: number;
  shareCapital: number;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

function computeIS2026(profit: number): number {
  const taxable = Math.max(0, profit);
  if (taxable <= IS_REDUCED_CAP) {
    return taxable * 0.15;
  }
  return IS_REDUCED_CAP * 0.15 + (taxable - IS_REDUCED_CAP) * 0.25;
}

export function EurlSasuCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredEurlSasu>(STORAGE_KEY);
    return {
      annualCa: readFiniteNumber(saved?.annualCa, 90000, 1000, 1000000),
      annualExpenses: readFiniteNumber(saved?.annualExpenses, 12000, 0, 500000),
      microActivity: readOneOf<MicroActivity>(
        saved?.microActivity,
        ['bnc', 'bic-service'],
        'bnc',
      ),
      remunerationSharePct: readIntInRange(saved?.remunerationSharePct, 70, 0, 100),
      shareCapital: readFiniteNumber(saved?.shareCapital, 1000, 1, 500000),
    };
  }, []);

  const [annualCa, setAnnualCa] = useState<number>(initial.annualCa);
  const [caInput, setCaInput] = useState<string>(() => formatInputNum(initial.annualCa));
  const [caError, setCaError] = useState<string | null>(null);

  const [annualExpenses, setAnnualExpenses] = useState<number>(initial.annualExpenses);
  const [expensesInput, setExpensesInput] = useState<string>(() =>
    formatInputNum(initial.annualExpenses),
  );
  const [expensesError, setExpensesError] = useState<string | null>(null);

  const [microActivity, setMicroActivity] = useState<MicroActivity>(initial.microActivity);
  const [remunerationSharePct, setRemunerationSharePct] = useState<number>(
    initial.remunerationSharePct,
  );

  const [shareCapital, setShareCapital] = useState<number>(initial.shareCapital);
  const [capitalInput, setCapitalInput] = useState<string>(() =>
    formatInputNum(initial.shareCapital),
  );
  const [capitalError, setCapitalError] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredEurlSasu>(STORAGE_KEY, {
      annualCa,
      annualExpenses,
      microActivity,
      remunerationSharePct,
      shareCapital,
    });
  }, [annualCa, annualExpenses, microActivity, remunerationSharePct, shareCapital]);

  const calc = useMemo(() => {
    // 1. Micro-entreprise 2026
    const urssafRate = microActivity === 'bnc' ? 25.6 : 21.2;
    const cfpRate = microActivity === 'bnc' ? 0.2 : 0.1;
    const microCotisations = roundCents(annualCa * ((urssafRate + cfpRate) / 100));
    const microNetAnnual = roundCents(Math.max(0, annualCa - microCotisations - annualExpenses));
    const microNetMonthly = roundCents(microNetAnnual / 12);
    const microExceedsCap = annualCa > MICRO_CA_CAP_2026;
    const microConservationPct =
      annualCa > 0 ? roundCents((microNetAnnual / annualCa) * 100) : 0;

    // 2. Base disponible EURL / SASU après charges & frais professionnels
    const disponible = Math.max(0, annualCa - annualExpenses);
    const remBudget = roundCents(disponible * (remunerationSharePct / 100));

    // EURL à l'IS (Gérant majoritaire TNS : ~45 % sur net ≈ 31 % du superbrut)
    const eurlNetRem = roundCents(remBudget / 1.45);
    const eurlCotisationsRem = roundCents(remBudget - eurlNetRem);
    const eurlBeneficeAvantIS = roundCents(Math.max(0, disponible - remBudget));
    const eurlIS = roundCents(computeIS2026(eurlBeneficeAvantIS));
    const eurlDivBrut = roundCents(Math.max(0, eurlBeneficeAvantIS - eurlIS));

    const seuil10 = shareCapital * 0.1;
    const divUnder10 = Math.min(eurlDivBrut, seuil10);
    const divOver10 = Math.max(0, eurlDivBrut - seuil10);
    const divTaxUnder10 = divUnder10 * 0.3;
    const divSocialOver10 = divOver10 * 0.31;
    const divIrOver10 = divOver10 * 0.128;
    const eurlDivTax = roundCents(divTaxUnder10 + divSocialOver10 + divIrOver10);
    const eurlDivNet = roundCents(Math.max(0, eurlDivBrut - eurlDivTax));
    const eurlNetAnnual = roundCents(eurlNetRem + eurlDivNet);
    const eurlNetMonthly = roundCents(eurlNetAnnual / 12);
    const eurlTotalChargesAndTaxes = roundCents(eurlCotisationsRem + eurlIS + eurlDivTax);
    const eurlConservationPct =
      annualCa > 0 ? roundCents((eurlNetAnnual / annualCa) * 100) : 0;

    // SASU à l'IS (Président assimilé salarié : ~80 % sur net ≈ 44,4 % du superbrut)
    const sasuNetRem = roundCents(remBudget / 1.8);
    const sasuCotisationsRem = roundCents(remBudget - sasuNetRem);
    const sasuBeneficeAvantIS = roundCents(Math.max(0, disponible - remBudget));
    const sasuIS = roundCents(computeIS2026(sasuBeneficeAvantIS));
    const sasuDivBrut = roundCents(Math.max(0, sasuBeneficeAvantIS - sasuIS));
    const sasuDivTax = roundCents(sasuDivBrut * 0.3);
    const sasuDivNet = roundCents(sasuDivBrut - sasuDivTax);
    const sasuNetAnnual = roundCents(sasuNetRem + sasuDivNet);
    const sasuNetMonthly = roundCents(sasuNetAnnual / 12);
    const sasuTotalChargesAndTaxes = roundCents(sasuCotisationsRem + sasuIS + sasuDivTax);
    const sasuConservationPct =
      annualCa > 0 ? roundCents((sasuNetAnnual / annualCa) * 100) : 0;

    // Meilleur statut éligible
    const candidates: Array<{ key: StatusKey; label: string; netAnnual: number }> = [
      ...(!microExceedsCap
        ? [{ key: 'micro' as const, label: 'Micro-entreprise', netAnnual: microNetAnnual }]
        : []),
      { key: 'eurl', label: "EURL à l'IS", netAnnual: eurlNetAnnual },
      { key: 'sasu', label: "SASU à l'IS", netAnnual: sasuNetAnnual },
    ];
    const best = candidates.reduce((acc, cur) =>
      cur.netAnnual > acc.netAnnual ? cur : acc,
    );

    return {
      disponible,
      urssafRate,
      cfpRate,
      microCotisations,
      microNetAnnual,
      microNetMonthly,
      microExceedsCap,
      microConservationPct,
      eurlNetRem,
      eurlCotisationsRem,
      eurlBeneficeAvantIS,
      eurlIS,
      eurlDivBrut,
      eurlDivTax,
      eurlDivNet,
      eurlNetAnnual,
      eurlNetMonthly,
      eurlTotalChargesAndTaxes,
      eurlConservationPct,
      sasuNetRem,
      sasuCotisationsRem,
      sasuBeneficeAvantIS,
      sasuIS,
      sasuDivBrut,
      sasuDivTax,
      sasuDivNet,
      sasuNetAnnual,
      sasuNetMonthly,
      sasuTotalChargesAndTaxes,
      sasuConservationPct,
      bestKey: best.key,
      bestLabel: best.label,
      bestNetMonthly: roundCents(best.netAnnual / 12),
    };
  }, [annualCa, annualExpenses, microActivity, remunerationSharePct, shareCapital]);

  const handleSelectCaPreset = (amount: number) => {
    setAnnualCa(amount);
    setCaInput(formatInputNum(amount));
    setCaError(null);
  };

  const handleCopySummary = async () => {
    const lines = [
      `Comparatif EURL / SASU vs Micro-entreprise 2026 (BarèmePaie)`,
      `CA annuel HT : ${formatEuro(annualCa)} · Frais pro : ${formatEuro(annualExpenses)}`,
      `Répartition EURL/SASU : ${remunerationSharePct}% rémunération / ${100 - remunerationSharePct}% dividendes · Capital : ${formatEuro(shareCapital)}`,
      `---`,
      `Micro-entreprise (${microActivity === 'bnc' ? 'BNC' : 'BIC'}) : ${formatEuro(calc.microNetAnnual)}/an (${formatEuro(calc.microNetMonthly)}/mois) — ${formatFrenchNumber(calc.microConservationPct, 1)}% conservé${calc.microExceedsCap ? ' [HORS PLAFOND 83 600 €]' : ''}`,
      `EURL à l'IS (TNS) : ${formatEuro(calc.eurlNetAnnual)}/an (${formatEuro(calc.eurlNetMonthly)}/mois) — ${formatFrenchNumber(calc.eurlConservationPct, 1)}% conservé`,
      `SASU à l'IS (Assimilé salarié) : ${formatEuro(calc.sasuNetAnnual)}/an (${formatEuro(calc.sasuNetMonthly)}/mois) — ${formatFrenchNumber(calc.sasuConservationPct, 1)}% conservé`,
      `Statut le plus rentable : ${calc.bestLabel} (${formatEuro(calc.bestNetMonthly)}/mois)`,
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
    setAnnualCa(90000);
    setCaInput('90000');
    setCaError(null);
    setAnnualExpenses(12000);
    setExpensesInput('12000');
    setExpensesError(null);
    setMicroActivity('bnc');
    setRemunerationSharePct(70);
    setShareCapital(1000);
    setCapitalInput('1000');
    setCapitalError(null);
    setCopiedSummary(false);
  };

  return (
    <section
      aria-label="Simulateur comparatif EURL, SASU et Micro-entreprise 2026"
      className="space-y-6 pb-24 lg:pb-0"
    >
      {/* Top 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Statut le plus net (éligible)</p>
            <p className="mt-1.5 text-lg sm:text-2xl font-bold text-[#002395]">
              {calc.bestLabel}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatEuro(calc.bestNetMonthly)} / mois
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Micro-entreprise</p>
            <p
              className={`mt-1.5 text-xl sm:text-3xl font-bold font-mono tabular-nums ${
                calc.microExceedsCap ? 'text-slate-400 line-through' : 'text-slate-900'
              }`}
            >
              {formatEuro(calc.microNetMonthly)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {calc.microExceedsCap
                ? 'Plafond 83 600 € dépassé'
                : `${formatFrenchNumber(calc.microConservationPct, 1)}% du CA conservé`}
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">EURL à l&apos;IS (TNS)</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatEuro(calc.eurlNetMonthly)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatFrenchNumber(calc.eurlConservationPct, 1)}% du CA conservé
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">SASU à l&apos;IS (Assimilé)</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(calc.sasuNetMonthly)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatFrenchNumber(calc.sasuConservationPct, 1)}% du CA conservé
            </p>
          </div>
        </div>
      </div>

      {calc.microExceedsCap && (
        <div role="alert" className="rounded-xl bg-amber-50/90 border border-amber-200 px-4 py-3">
          <p className="flex items-start gap-2 text-xs font-medium text-amber-900">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              Votre chiffre d&apos;affaires ({formatEuro(annualCa)}) dépasse le plafond
              micro-entreprise 2026 ({formatEuro(MICRO_CA_CAP_2026)}). Au-delà de 2 années
              consécutives de dépassement, le passage en EURL ou SASU devient obligatoire.
            </span>
          </p>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Parameters (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#002395]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900">
              Hypothèses d&apos;activité 2026
            </h2>
          </div>

          <div className="p-5 space-y-5">
            {/* CA Input + Presets */}
            <div>
              <label htmlFor="eurl-ca" className="block text-xs font-medium text-slate-600 mb-1.5">
                Chiffre d&apos;affaires annuel HT (€)
              </label>
              <div
                className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                  caError
                    ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                    : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                }`}
              >
                <input
                  data-clarity-mask="true"
                  id="eurl-ca"
                  type="text"
                  inputMode="decimal"
                  value={caInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setCaInput(raw);
                    const check = validateDecimalRange(raw, 1000, 1000000, 'Chiffre d’affaires', '90000');
                    if (!check.valid || check.value === undefined) {
                      setCaError(check.error || 'Montant invalide.');
                      return;
                    }
                    setCaError(null);
                    setAnnualCa(check.value);
                  }}
                  aria-invalid={Boolean(caError)}
                  className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                />
                <span className="text-xs text-slate-500 ml-1.5 whitespace-nowrap shrink-0">€ HT</span>
              </div>
              {caError && (
                <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{caError}</span>
                </p>
              )}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {CA_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectCaPreset(preset)}
                    className={`px-2.5 py-1 text-[11px] font-mono rounded-md border transition-colors cursor-pointer ${
                      annualCa === preset
                        ? 'bg-blue-50 border-[#002395] text-[#002395] font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-[#002395]/40'
                    }`}
                  >
                    {formatEuro(preset)}
                  </button>
                ))}
              </div>
            </div>

            {/* Annual Expenses + Share Capital */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="eurl-expenses" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Charges &amp; frais pro annuels (€)
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    expensesError
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    id="eurl-expenses"
                    type="text"
                    inputMode="decimal"
                    value={expensesInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setExpensesInput(raw);
                      const check = validateDecimalRange(raw, 0, 500000, 'Charges annuelles', '12000');
                      if (!check.valid || check.value === undefined) {
                        setExpensesError(check.error || 'Montant invalide.');
                        return;
                      }
                      setExpensesError(null);
                      setAnnualExpenses(check.value);
                    }}
                    aria-invalid={Boolean(expensesError)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1">€</span>
                </div>
                {expensesError && (
                  <p role="alert" className="mt-1 flex items-start gap-1 text-[11px] font-medium text-[#C9191E]">
                    <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{expensesError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="eurl-capital" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Capital social EURL (€)
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    capitalError
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    id="eurl-capital"
                    type="text"
                    inputMode="decimal"
                    value={capitalInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setCapitalInput(raw);
                      const check = validateDecimalRange(raw, 1, 500000, 'Capital social', '1000');
                      if (!check.valid || check.value === undefined) {
                        setCapitalError(check.error || 'Montant invalide.');
                        return;
                      }
                      setCapitalError(null);
                      setShareCapital(check.value);
                    }}
                    aria-invalid={Boolean(capitalError)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1">€</span>
                </div>
                {capitalError && (
                  <p role="alert" className="mt-1 flex items-start gap-1 text-[11px] font-medium text-[#C9191E]">
                    <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{capitalError}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Micro Category */}
            <div>
              <p className="text-xs font-medium text-slate-600 mb-1.5">
                Régime Micro-entreprise comparé (URSSAF 2026)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { key: 'bnc', label: 'Prestations BNC (25,6%)' },
                    { key: 'bic-service', label: 'Services BIC (21,2%)' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setMicroActivity(opt.key)}
                    className={`px-3 py-2 text-xs rounded-lg border transition-all cursor-pointer ${
                      microActivity === opt.key
                        ? 'bg-blue-50/70 border-[#002395] text-[#002395] font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-[#002395]/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Remuneration vs Dividends Slider */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="eurl-rem-share" className="font-medium text-slate-700">
                  Arbitrage EURL / SASU : Rémunération vs Dividendes
                </label>
                <span className="font-mono font-semibold text-[#002395] tabular-nums">
                  {remunerationSharePct}% / {100 - remunerationSharePct}%
                </span>
              </div>
              <input
                data-clarity-mask="true"
                id="eurl-rem-share"
                type="range"
                min={0}
                max={100}
                step={5}
                value={remunerationSharePct}
                onChange={(e) => {
                  const check = validateIntRange(e.target.value, 0, 100, 'Part rémunération');
                  if (check.valid && check.value !== undefined) {
                    setRemunerationSharePct(check.value);
                  }
                }}
                className="w-full accent-[#002395] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>100 % dividendes</span>
                <span>Mixte (70 / 30)</span>
                <span>100 % rémunération</span>
              </div>
            </div>
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Disponible avant cotisations : {formatEuro(calc.disponible)}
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
                    <span>Copier le comparatif</span>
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

        {/* Right: Side-by-side Comparison Table (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Comparatif détaillé 2026 : Micro vs EURL vs SASU
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                IS 15 % jusqu&apos;à 42 500 € puis 25 % · PFU dividendes 30 %.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 pl-5 pr-3">Poste annuel</th>
                  <th className="py-3 px-3">
                    <span className="inline-flex items-center gap-1.5">
                      Micro
                      {calc.bestKey === 'micro' && (
                        <span className="px-1.5 py-0.5 text-[10px] rounded bg-blue-100 text-[#002395]">
                          Top
                        </span>
                      )}
                      {calc.microExceedsCap && (
                        <span className="px-1.5 py-0.5 text-[10px] rounded bg-red-100 text-[#C9191E]">
                          Plafond
                        </span>
                      )}
                    </span>
                  </th>
                  <th className="py-3 px-3">
                    <span className="inline-flex items-center gap-1.5">
                      EURL (IS)
                      {calc.bestKey === 'eurl' && (
                        <span className="px-1.5 py-0.5 text-[10px] rounded bg-blue-100 text-[#002395]">
                          Top
                        </span>
                      )}
                    </span>
                  </th>
                  <th className="py-3 pl-3 pr-5">
                    <span className="inline-flex items-center gap-1.5">
                      SASU (IS)
                      {calc.bestKey === 'sasu' && (
                        <span className="px-1.5 py-0.5 text-[10px] rounded bg-blue-100 text-[#002395]">
                          Top
                        </span>
                      )}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                <tr>
                  <td className="py-2.5 pl-5 pr-3 font-sans text-slate-600">Chiffre d&apos;affaires HT</td>
                  <td className="py-2.5 px-3 text-slate-900 whitespace-nowrap">{formatEuro(annualCa)}</td>
                  <td className="py-2.5 px-3 text-slate-900 whitespace-nowrap">{formatEuro(annualCa)}</td>
                  <td className="py-2.5 pl-3 pr-5 text-slate-900 whitespace-nowrap">{formatEuro(annualCa)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-5 pr-3 font-sans text-slate-600">Frais pro réels</td>
                  <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">− {formatEuro(annualExpenses)}</td>
                  <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">− {formatEuro(annualExpenses)}</td>
                  <td className="py-2.5 pl-3 pr-5 text-slate-500 whitespace-nowrap">− {formatEuro(annualExpenses)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-5 pr-3 font-sans text-slate-600">Cotisations sur rémunération / CA</td>
                  <td className="py-2.5 px-3 text-[#C9191E] whitespace-nowrap">− {formatEuro(calc.microCotisations)}</td>
                  <td className="py-2.5 px-3 text-[#C9191E] whitespace-nowrap">− {formatEuro(calc.eurlCotisationsRem)}</td>
                  <td className="py-2.5 pl-3 pr-5 text-[#C9191E] whitespace-nowrap">− {formatEuro(calc.sasuCotisationsRem)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-5 pr-3 font-sans text-slate-600">Rémunération nette (avant IR)</td>
                  <td className="py-2.5 px-3 text-slate-900 whitespace-nowrap">{formatEuro(calc.microNetAnnual)}</td>
                  <td className="py-2.5 px-3 text-slate-900 whitespace-nowrap">{formatEuro(calc.eurlNetRem)}</td>
                  <td className="py-2.5 pl-3 pr-5 text-slate-900 whitespace-nowrap">{formatEuro(calc.sasuNetRem)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-5 pr-3 font-sans text-slate-600">Impôt sur les sociétés (IS)</td>
                  <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">0,00 €</td>
                  <td className="py-2.5 px-3 text-[#C9191E] whitespace-nowrap">− {formatEuro(calc.eurlIS)}</td>
                  <td className="py-2.5 pl-3 pr-5 text-[#C9191E] whitespace-nowrap">− {formatEuro(calc.sasuIS)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-5 pr-3 font-sans text-slate-600">Dividendes nets (après PFU / TNS)</td>
                  <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">0,00 €</td>
                  <td className="py-2.5 px-3 text-slate-900 whitespace-nowrap">{formatEuro(calc.eurlDivNet)}</td>
                  <td className="py-2.5 pl-3 pr-5 text-slate-900 whitespace-nowrap">{formatEuro(calc.sasuDivNet)}</td>
                </tr>
                <tr className="bg-blue-50/40 font-bold">
                  <td className="py-3 pl-5 pr-3 font-sans text-slate-900">Net total annuel</td>
                  <td
                    className={`py-3 px-3 whitespace-nowrap ${
                      calc.microExceedsCap ? 'text-slate-400 line-through' : 'text-slate-900'
                    }`}
                  >
                    {formatEuro(calc.microNetAnnual)}
                  </td>
                  <td className="py-3 px-3 text-[#002395] whitespace-nowrap">{formatEuro(calc.eurlNetAnnual)}</td>
                  <td className="py-3 pl-3 pr-5 text-slate-900 whitespace-nowrap">{formatEuro(calc.sasuNetAnnual)}</td>
                </tr>
                <tr className="bg-slate-50/70">
                  <td className="py-2.5 pl-5 pr-3 font-sans font-semibold text-slate-700">
                    Net mensuel (÷ 12)
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                    {formatEuro(calc.microNetMonthly)}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-emerald-700 whitespace-nowrap">
                    {formatEuro(calc.eurlNetMonthly)}
                  </td>
                  <td className="py-2.5 pl-3 pr-5 font-semibold text-slate-900 whitespace-nowrap">
                    {formatEuro(calc.sasuNetMonthly)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pl-5 pr-3 font-sans text-slate-600">Taux de conservation du CA</td>
                  <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                    {formatFrenchNumber(calc.microConservationPct, 1)}%
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#002395] whitespace-nowrap">
                    {formatFrenchNumber(calc.eurlConservationPct, 1)}%
                  </td>
                  <td className="py-2.5 pl-3 pr-5 text-slate-700 whitespace-nowrap">
                    {formatFrenchNumber(calc.sasuConservationPct, 1)}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-5 border-t border-slate-200 bg-slate-50/60 text-[11px] text-slate-500 leading-relaxed space-y-1.5">
            <p>
              <strong className="text-slate-700">Impôt sur le revenu &amp; protection sociale :</strong>{' '}
              la part rémunération est affichée avant impôt sur le revenu (barème progressif),
              tandis que les dividendes incluent déjà le PFU (12,8 % d&apos;IR + 17,2 % de
              prélèvements sociaux). En EURL, les dividendes dépassant 10 % du capital social (
              {formatEuro(roundCents(shareCapital * 0.1))}) supportent les cotisations TNS.
            </p>
            <p>
              <strong className="text-slate-700">TNS vs Assimilé salarié :</strong> l&apos;EURL
              offre souvent le meilleur rendement net, alors que la SASU rattache le président au
              régime général (retraite cadre et prévoyance plus protectrices, sans cotisation
              minimale en l&apos;absence de rémunération).
            </p>
          </div>
        </div>
      </div>

      <PartnerCallout enabled={EURL_PARTNER_CALLOUT_ENABLED}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900">
              Créer ou gérer votre EURL / SASU en ligne (Compte pro &amp; comptabilité)
            </p>
            <p className="text-xs text-slate-600">
              Comparez les solutions adaptées aux freelances en société : dépôt de capital et compte
              pro (Qonto), comptabilité automatisée (Indy) ou rédaction de statuts (Legalstart).
            </p>
          </div>
        </div>
      </PartnerCallout>

      <MobileStickyResult
        label={`Meilleur net (${calc.bestLabel})`}
        value={`${formatEuro(calc.bestNetMonthly)} / mois`}
      />
    </section>
  );
}

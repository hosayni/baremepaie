import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Landmark, RotateCcw } from 'lucide-react';
import {
  loadStoredJson,
  readFiniteNumber,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro, formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange } from '../utils/validation';
import { MobileStickyResult } from './MobileStickyResult';
import { PartnerCallout } from './PartnerCallout';

type ActivityCategory = 'bnc' | 'bic-service' | 'bic-vente';
type AcreMode = 'none' | 'acre-25' | 'acre-50';
type CalcDirection = 'tjm-to-net' | 'net-to-tjm';

const STORAGE_KEY = 'chronopaie_tjm_freelance_v1';
const TJM_PARTNER_CALLOUT_ENABLED = false;

// Official 2026 URSSAF micro-entrepreneur rates & revalorised ceilings
const ACTIVITIES: Record<
  ActivityCategory,
  {
    label: string;
    sub: string;
    urssafPct: number;
    cfpPct: number;
    vlPct: number;
    caCap: number;
  }
> = {
  bnc: {
    label: 'Services BNC (Libéral / Tech)',
    sub: 'URSSAF 2026 : 25,6% · Plafond 83 600 €',
    urssafPct: 25.6,
    cfpPct: 0.2,
    vlPct: 2.2,
    caCap: 83600,
  },
  'bic-service': {
    label: 'Services BIC (Commercial)',
    sub: 'URSSAF 2026 : 21,2% · Plafond 83 600 €',
    urssafPct: 21.2,
    cfpPct: 0.1,
    vlPct: 1.7,
    caCap: 83600,
  },
  'bic-vente': {
    label: 'Achat / Revente BIC',
    sub: 'URSSAF 2026 : 12,3% · Plafond 203 100 €',
    urssafPct: 12.3,
    cfpPct: 0.1,
    vlPct: 1.0,
    caCap: 203100,
  },
};

interface StoredTjm {
  direction: CalcDirection;
  category: ActivityCategory;
  acre: AcreMode;
  versementLiberatoire: boolean;
  tjm: number;
  targetMonthlyNet: number;
  daysPerMonth: number;
  monthsPerYear: number;
  monthlyExpenses: number;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

export function TjmFreelanceCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredTjm>(STORAGE_KEY);
    return {
      direction: readOneOf<CalcDirection>(
        saved?.direction,
        ['tjm-to-net', 'net-to-tjm'],
        'tjm-to-net',
      ),
      category: readOneOf<ActivityCategory>(
        saved?.category,
        ['bnc', 'bic-service', 'bic-vente'],
        'bnc',
      ),
      acre: readOneOf<AcreMode>(saved?.acre, ['none', 'acre-25', 'acre-50'], 'none'),
      versementLiberatoire:
        typeof saved?.versementLiberatoire === 'boolean' ? saved.versementLiberatoire : true,
      tjm: readFiniteNumber(saved?.tjm, 450, 50, 5000),
      targetMonthlyNet: readFiniteNumber(saved?.targetMonthlyNet, 4000, 300, 30000),
      daysPerMonth: readFiniteNumber(saved?.daysPerMonth, 18, 1, 25),
      monthsPerYear: readFiniteNumber(saved?.monthsPerYear, 11, 1, 12),
      monthlyExpenses: readFiniteNumber(saved?.monthlyExpenses, 250, 0, 15000),
    };
  }, []);

  const [direction, setDirection] = useState<CalcDirection>(initial.direction);
  const [category, setCategory] = useState<ActivityCategory>(initial.category);
  const [acre, setAcre] = useState<AcreMode>(initial.acre);
  const [versementLiberatoire, setVersementLiberatoire] = useState<boolean>(
    initial.versementLiberatoire,
  );

  const [tjm, setTjm] = useState<number>(initial.tjm);
  const [tjmInput, setTjmInput] = useState<string>(() => formatInputNum(initial.tjm));
  const [tjmError, setTjmError] = useState<string | null>(null);

  const [targetMonthlyNet, setTargetMonthlyNet] = useState<number>(initial.targetMonthlyNet);
  const [targetInput, setTargetInput] = useState<string>(() =>
    formatInputNum(initial.targetMonthlyNet),
  );
  const [targetError, setTargetError] = useState<string | null>(null);

  const [daysPerMonth, setDaysPerMonth] = useState<number>(initial.daysPerMonth);
  const [daysInput, setDaysInput] = useState<string>(() => formatInputNum(initial.daysPerMonth));
  const [daysError, setDaysError] = useState<string | null>(null);

  const [monthsPerYear, setMonthsPerYear] = useState<number>(initial.monthsPerYear);
  const [monthsInput, setMonthsInput] = useState<string>(() =>
    formatInputNum(initial.monthsPerYear),
  );
  const [monthsError, setMonthsError] = useState<string | null>(null);

  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(initial.monthlyExpenses);
  const [expensesInput, setExpensesInput] = useState<string>(() =>
    formatInputNum(initial.monthlyExpenses),
  );
  const [expensesError, setExpensesError] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredTjm>(STORAGE_KEY, {
      direction,
      category,
      acre,
      versementLiberatoire,
      tjm,
      targetMonthlyNet,
      daysPerMonth,
      monthsPerYear,
      monthlyExpenses,
    });
  }, [
    direction,
    category,
    acre,
    versementLiberatoire,
    tjm,
    targetMonthlyNet,
    daysPerMonth,
    monthsPerYear,
    monthlyExpenses,
  ]);

  const act = ACTIVITIES[category];
  const acreMultiplier = acre === 'acre-25' ? 0.75 : acre === 'acre-50' ? 0.5 : 1;
  const effectiveUrssafPct = roundCents(act.urssafPct * acreMultiplier);
  const effectiveVlPct = versementLiberatoire ? act.vlPct : 0;
  const totalRatePct = roundCents(effectiveUrssafPct + act.cfpPct + effectiveVlPct);
  const keepRatio = Math.max(0.05, 1 - totalRatePct / 100);

  // Forward or reverse calculation
  const effectiveTjm =
    direction === 'tjm-to-net'
      ? tjm
      : daysPerMonth > 0
        ? roundCents((targetMonthlyNet + monthlyExpenses) / keepRatio / daysPerMonth)
        : 0;

  const monthlyCa = roundCents(effectiveTjm * daysPerMonth);
  const annualCa = roundCents(monthlyCa * monthsPerYear);
  const annualDays = roundCents(daysPerMonth * monthsPerYear);

  const monthlyUrssaf = roundCents(monthlyCa * ((effectiveUrssafPct + act.cfpPct) / 100));
  const monthlyVl = roundCents(monthlyCa * (effectiveVlPct / 100));
  const monthlyNet = roundCents(
    Math.max(0, monthlyCa - monthlyUrssaf - monthlyVl - monthlyExpenses),
  );
  const annualNet = roundCents(monthlyNet * monthsPerYear);
  const monthlyNetSmoothed12 = roundCents(annualNet / 12);

  const exceedsCap = annualCa > act.caCap;

  const netPctBar = monthlyCa > 0 ? Math.min(100, (monthlyNet / monthlyCa) * 100) : 0;
  const taxPctBar =
    monthlyCa > 0 ? Math.min(100 - netPctBar, ((monthlyUrssaf + monthlyVl) / monthlyCa) * 100) : 0;
  const expensesPctBar = Math.max(0, 100 - netPctBar - taxPctBar);

  const handleCopySummary = async () => {
    const lines = [
      `Simulation TJM Freelance Micro-entreprise (URSSAF 2026 — ${act.label})`,
      `TJM : ${formatEuro(effectiveTjm)}/j · ${formatFrenchNumber(daysPerMonth, 1)} j/mois sur ${formatFrenchNumber(monthsPerYear, 1)} mois (${formatFrenchNumber(annualDays, 0)} j/an)`,
      `Taux global (URSSAF ${formatFrenchNumber(effectiveUrssafPct, 2)}% + CFP ${formatFrenchNumber(act.cfpPct, 1)}%${versementLiberatoire ? ` + VL ${formatFrenchNumber(act.vlPct, 1)}%` : ''}) : ${formatFrenchNumber(totalRatePct, 2)}%`,
      `---`,
      `CA mensuel : ${formatEuro(monthlyCa)} · CA annuel : ${formatEuro(annualCa)} (plafond ${formatEuro(act.caCap)})`,
      `Revenu net mensuel (mois facturé) : ${formatEuro(monthlyNet)} · Lissé sur 12 mois : ${formatEuro(monthlyNetSmoothed12)}/mois`,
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
    setDirection('tjm-to-net');
    setCategory('bnc');
    setAcre('none');
    setVersementLiberatoire(true);
    setTjm(450);
    setTjmInput('450');
    setTjmError(null);
    setTargetMonthlyNet(4000);
    setTargetInput('4000');
    setTargetError(null);
    setDaysPerMonth(18);
    setDaysInput('18');
    setDaysError(null);
    setMonthsPerYear(11);
    setMonthsInput('11');
    setMonthsError(null);
    setMonthlyExpenses(250);
    setExpensesInput('250');
    setExpensesError(null);
    setCopiedSummary(false);
  };

  return (
    <section aria-label="Simulateur TJM Freelance et Micro-entrepreneur URSSAF 2026" className="space-y-6 pb-24 lg:pb-0">
      {/* Top 4-column Summary Strip + Tricolore Bar */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">
              {direction === 'net-to-tjm' ? 'TJM recommandé (HT)' : 'Revenu net mensuel (lissé 12m)'}
            </p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-[#002395] font-mono tabular-nums">
              {direction === 'net-to-tjm'
                ? `${formatEuro(effectiveTjm)} / j`
                : formatEuro(monthlyNetSmoothed12)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {direction === 'net-to-tjm'
                ? `Pour ${formatEuro(targetMonthlyNet)} net / mois facturé`
                : `${formatEuro(monthlyNet)} / mois facturé (${formatFrenchNumber(monthsPerYear, 1)}m)`}
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Chiffre d&apos;affaires annuel</p>
            <p
              className={`mt-1.5 text-xl sm:text-3xl font-bold font-mono tabular-nums ${
                exceedsCap ? 'text-[#C9191E]' : 'text-slate-900'
              }`}
            >
              {formatEuro(annualCa)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Plafond 2026 : {formatEuro(act.caCap)}
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">URSSAF + CFP {versementLiberatoire ? '+ VL' : ''}</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-[#C9191E] font-mono tabular-nums">
              {formatEuro(roundCents(monthlyUrssaf + monthlyVl))}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Par mois · taux total {formatFrenchNumber(totalRatePct, 2)}%
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Revenu net annuel estimé</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatEuro(annualNet)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {versementLiberatoire ? 'Impôt VL inclus' : 'Avant impôt sur le revenu'}
            </p>
          </div>
        </div>

        {/* Tricolore Revenue Breakdown Bar */}
        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden flex">
            <div className="h-full bg-[#002395] transition-all duration-200" style={{ width: `${netPctBar}%` }} />
            <div className="h-full bg-[#ED2939] transition-all duration-200" style={{ width: `${taxPctBar}%` }} />
            <div className="h-full bg-slate-400 transition-all duration-200" style={{ width: `${expensesPctBar}%` }} />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#002395]" aria-hidden="true" />
              Net ({Math.round(netPctBar)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#ED2939]" aria-hidden="true" />
              URSSAF{versementLiberatoire ? '/VL' : ''} ({Math.round(taxPctBar)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-400" aria-hidden="true" />
              Frais ({Math.round(expensesPctBar)}%)
            </span>
          </div>
        </div>
      </div>

      {exceedsCap && (
        <div role="alert" className="rounded-xl bg-red-50/80 border border-red-200 px-4 py-3">
          <p className="flex items-start gap-2 text-xs font-medium text-[#C9191E]">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              Votre chiffre d&apos;affaires annuel estimé ({formatEuro(annualCa)}) dépasse le plafond micro-entreprise 2026 ({formatEuro(act.caCap)}). Au-delà de 2 années consécutives, le passage en EURL/SASU ou régime réel devient obligatoire.
            </span>
          </p>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-[#002395]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Simulateur TJM &amp; Micro-entreprise 2026
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { key: 'tjm-to-net', label: 'TJM → Net' },
                  { key: 'net-to-tjm', label: 'Net cible → TJM' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setDirection(opt.key)}
                  className={`px-3 py-1.5 text-xs rounded-md transition-all whitespace-nowrap cursor-pointer ${
                    direction === opt.key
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
            {/* Activity Category */}
            <div>
              <p className="text-xs font-medium text-slate-600 mb-2">
                Catégorie d&apos;activité URSSAF (Barème 2026)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(Object.keys(ACTIVITIES) as ActivityCategory[]).map((key) => {
                  const item = ACTIVITIES[key];
                  const active = category === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCategory(key)}
                      className={`p-2.5 text-left rounded-lg border transition-all cursor-pointer ${
                        active
                          ? 'bg-blue-50/70 border-[#002395] text-[#002395]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-[#002395]/40'
                      }`}
                    >
                      <p className="text-xs font-semibold">{item.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">{item.sub}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {direction === 'tjm-to-net' ? (
                <div>
                  <label htmlFor="tjm-rate" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Taux Journalier Moyen — TJM HT (€/jour)
                  </label>
                  <div
                    className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                      tjmError
                        ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                        : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                    }`}
                  >
                    <input
                      data-clarity-mask="true"
                      id="tjm-rate"
                      type="text"
                      inputMode="decimal"
                      value={tjmInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setTjmInput(raw);
                        const check = validateDecimalRange(raw, 50, 5000, 'TJM', '450');
                        if (!check.valid || check.value === undefined) {
                          setTjmError(check.error || 'TJM invalide.');
                          return;
                        }
                        setTjmError(null);
                        setTjm(check.value);
                      }}
                      aria-invalid={Boolean(tjmError)}
                      className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                    />
                    <span className="text-xs text-slate-500 ml-1.5">€/j</span>
                  </div>
                  {tjmError && (
                    <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{tjmError}</span>
                    </p>
                  )}
                </div>
              ) : (
                <div>
                  <label htmlFor="tjm-target" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Objectif revenu net mensuel (€/mois facturé)
                  </label>
                  <div
                    className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                      targetError
                        ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                        : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                    }`}
                  >
                    <input
                      data-clarity-mask="true"
                      id="tjm-target"
                      type="text"
                      inputMode="decimal"
                      value={targetInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setTargetInput(raw);
                        const check = validateDecimalRange(raw, 300, 30000, 'Net mensuel cible', '4000');
                        if (!check.valid || check.value === undefined) {
                          setTargetError(check.error || 'Montant invalide.');
                          return;
                        }
                        setTargetError(null);
                        setTargetMonthlyNet(check.value);
                      }}
                      aria-invalid={Boolean(targetError)}
                      className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                    />
                    <span className="text-xs text-slate-500 ml-1.5">€</span>
                  </div>
                  {targetError && (
                    <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{targetError}</span>
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="tjm-expenses" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Frais mensuels (logiciels, mutuelle, coworking)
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
                    id="tjm-expenses"
                    type="text"
                    inputMode="decimal"
                    value={expensesInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setExpensesInput(raw);
                      const check = validateDecimalRange(raw, 0, 15000, 'Frais mensuels', '250');
                      if (!check.valid || check.value === undefined) {
                        setExpensesError(check.error || 'Montant invalide.');
                        return;
                      }
                      setExpensesError(null);
                      setMonthlyExpenses(check.value);
                    }}
                    aria-invalid={Boolean(expensesError)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1.5">€</span>
                </div>
                {expensesError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{expensesError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tjm-days" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Jours facturés / mois (1–25)
                </label>
                <input
                  data-clarity-mask="true"
                  id="tjm-days"
                  type="text"
                  inputMode="decimal"
                  value={daysInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setDaysInput(raw);
                    const check = validateDecimalRange(raw, 1, 25, 'Jours facturés', '18');
                    if (!check.valid || check.value === undefined) {
                      setDaysError(check.error || 'Nombre invalide.');
                      return;
                    }
                    setDaysError(null);
                    setDaysPerMonth(check.value);
                  }}
                  aria-invalid={Boolean(daysError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    daysError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {daysError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{daysError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tjm-months" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Mois facturés / an (hors congés, 1–12)
                </label>
                <input
                  data-clarity-mask="true"
                  id="tjm-months"
                  type="text"
                  inputMode="decimal"
                  value={monthsInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setMonthsInput(raw);
                    const check = validateDecimalRange(raw, 1, 12, 'Mois facturés', '11');
                    if (!check.valid || check.value === undefined) {
                      setMonthsError(check.error || 'Nombre invalide.');
                      return;
                    }
                    setMonthsError(null);
                    setMonthsPerYear(check.value);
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

            {/* ACRE & Versement libératoire */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div>
                <p className="text-xs font-medium text-slate-600 mb-1.5">
                  Exonération ACRE (1re année d&apos;activité)
                </p>
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      { key: 'none', label: 'Sans ACRE (100%)' },
                      { key: 'acre-25', label: 'ACRE 2026 (-25%)' },
                      { key: 'acre-50', label: 'ACRE av. juil. 2026 (-50%)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setAcre(opt.key)}
                      className={`flex-1 px-2.5 py-1.5 text-xs rounded-md transition-all whitespace-nowrap cursor-pointer ${
                        acre === opt.key
                          ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                          : 'text-slate-600 hover:text-[#002395]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  data-clarity-mask="true"
                  type="checkbox"
                  checked={versementLiberatoire}
                  onChange={(e) => setVersementLiberatoire(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 accent-[#002395] focus:ring-[#002395]"
                />
                <span>
                  Inclure le versement libératoire de l&apos;impôt sur le revenu (+{formatFrenchNumber(act.vlPct, 1)}%)
                </span>
              </label>
            </div>
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Base : {formatFrenchNumber(annualDays, 0)} jours facturés / an · taux URSSAF 2026.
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
                    <span>Copier la simulation</span>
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

        {/* Right: Detailed Monthly & Annual Ledger (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Détail mensuel &amp; annuel
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cotisations calculées directement sur le chiffre d&apos;affaires encaissé.
            </p>
          </div>

          <div className="p-5 space-y-2.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">CA mensuel facturé ({formatFrenchNumber(daysPerMonth, 1)} j)</span>
              <span className="font-semibold text-slate-900">{formatEuro(monthlyCa)}</span>
            </div>
            <div className="flex justify-between text-[#C9191E]">
              <span className="font-sans">
                Cotisations URSSAF ({formatFrenchNumber(effectiveUrssafPct, 2)}%) + CFP ({formatFrenchNumber(act.cfpPct, 1)}%)
              </span>
              <span>- {formatEuro(monthlyUrssaf)}</span>
            </div>
            {versementLiberatoire && (
              <div className="flex justify-between text-[#C9191E]">
                <span className="font-sans">Versement libératoire IR ({formatFrenchNumber(act.vlPct, 1)}%)</span>
                <span>- {formatEuro(monthlyVl)}</span>
              </div>
            )}
            {monthlyExpenses > 0 && (
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Frais professionnels mensuels</span>
                <span>- {formatEuro(monthlyExpenses)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-[#002395]">
              <span className="font-sans text-slate-900">Net par mois facturé</span>
              <span>{formatEuro(monthlyNet)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span className="font-sans">Net mensuel lissé sur 12 mois</span>
              <span>{formatEuro(monthlyNetSmoothed12)}</span>
            </div>
          </div>

          <div className="p-5 text-[11px] text-slate-500 leading-relaxed space-y-1.5">
            <p>
              <strong className="text-slate-700">Barème 2026 :</strong> le taux BNC est passé à 25,6 % au 1er janvier 2026 pour la retraite complémentaire des indépendants.
            </p>
            <p>
              <strong className="text-slate-700">ACRE 2026 :</strong> exonération de 25 % pour les créations à partir du 1er juillet 2026 (50 % pour les créations antérieures).
            </p>
          </div>
        </div>
      </div>
      <PartnerCallout enabled={TJM_PARTNER_CALLOUT_ENABLED} />
      <MobileStickyResult
        label={direction === 'net-to-tjm' ? 'TJM recommandé' : 'Net mensuel lissé'}
        value={
          direction === 'net-to-tjm'
            ? `${formatEuro(effectiveTjm)} / j`
            : formatEuro(monthlyNetSmoothed12)
        }
      />
    </section>
  );
}

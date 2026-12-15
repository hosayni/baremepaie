import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import {
  loadStoredJson,
  readFiniteNumber,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro, formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange } from '../utils/validation';
import { MobileStickyResult } from './MobileStickyResult';

const STORAGE_KEY = 'chronopaie_brut_net_v1';

type StatutKey = 'non-cadre' | 'cadre' | 'public' | 'custom';
type SourceField =
  | 'brut-horaire'
  | 'brut-mensuel'
  | 'brut-annuel'
  | 'net-horaire'
  | 'net-mensuel'
  | 'net-annuel';

const MONTHLY_HOURS_100 = (35 * 52) / 12; // 151.6666... h (Code du travail France)

const STATUTS: Array<{ key: StatutKey; label: string; chargesPct: number; note: string }> = [
  { key: 'non-cadre', label: 'Non-cadre (~22%)', chargesPct: 22, note: 'Secteur privé standard' },
  { key: 'cadre', label: 'Cadre (~25%)', chargesPct: 25, note: 'Inclut APEC & retraite cadre' },
  { key: 'public', label: 'Public (~15%)', chargesPct: 15, note: 'Fonction publique' },
  { key: 'custom', label: 'Personnalisé', chargesPct: 22, note: 'Taux libre' },
];

const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

interface StoredBrutNet {
  statut: StatutKey;
  chargesPct: number;
  monthsPerYear: 12 | 13 | 14;
  workTimePct: number;
  pasPct: number;
  annualGross: number;
  partPatronaleMutuelle: number;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');

export function BrutNetCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredBrutNet>(STORAGE_KEY);
    const statut = readOneOf<StatutKey>(
      saved?.statut,
      ['non-cadre', 'cadre', 'public', 'custom'],
      'non-cadre',
    );
    const defaultCharges = STATUTS.find((s) => s.key === statut)?.chargesPct ?? 22;
    const chargesPct =
      statut === 'custom'
        ? readFiniteNumber(saved?.chargesPct, 22, 0, 70)
        : defaultCharges;
    const monthsPerYear = readOneOf<12 | 13 | 14>(saved?.monthsPerYear, [12, 13, 14], 12);
    const workTimePct = readFiniteNumber(saved?.workTimePct, 100, 10, 100);
    const pasPct = readFiniteNumber(saved?.pasPct, 0, 0, 45);
    const annualGross = readFiniteNumber(saved?.annualGross, 22404.24, 0, 2000000);
    const partPatronaleMutuelle = readFiniteNumber(saved?.partPatronaleMutuelle, 0, 0, 500);
    return { statut, chargesPct, monthsPerYear, workTimePct, pasPct, annualGross, partPatronaleMutuelle };
  }, []);

  const [statut, setStatut] = useState<StatutKey>(initial.statut);
  const [chargesPct, setChargesPct] = useState<number>(initial.chargesPct);
  const [chargesInput, setChargesInput] = useState<string>(() => formatInputNum(initial.chargesPct));
  const [chargesError, setChargesError] = useState<string | null>(null);

  const [monthsPerYear, setMonthsPerYear] = useState<12 | 13 | 14>(initial.monthsPerYear);
  const [workTimePct, setWorkTimePct] = useState<number>(initial.workTimePct);
  const [workTimeInput, setWorkTimeInput] = useState<string>(() => formatInputNum(initial.workTimePct));
  const [workTimeError, setWorkTimeError] = useState<string | null>(null);

  const [pasPct, setPasPct] = useState<number>(initial.pasPct);
  const [pasInput, setPasInput] = useState<string>(() => formatInputNum(initial.pasPct));
  const [pasError, setPasError] = useState<string | null>(null);

  const [partPatronaleMutuelle, setPartPatronaleMutuelle] = useState<number>(
    initial.partPatronaleMutuelle,
  );
  const [mutuelleInput, setMutuelleInput] = useState<string>(() =>
    formatInputNum(initial.partPatronaleMutuelle),
  );
  const [mutuelleError, setMutuelleError] = useState<string | null>(null);

  // Core canonical truth: annual gross salary in EUR (default: SMIC June 2026 * 12 = 22 404,24 €)
  const [annualGross, setAnnualGross] = useState<number>(initial.annualGross);
  const [activeField, setActiveField] = useState<SourceField | null>(null);
  const [rawDraft, setRawDraft] = useState<string>('');
  const [amountError, setAmountError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredBrutNet>(STORAGE_KEY, {
      statut,
      chargesPct,
      monthsPerYear,
      workTimePct,
      pasPct,
      annualGross,
      partPatronaleMutuelle,
    });
  }, [statut, chargesPct, monthsPerYear, workTimePct, pasPct, annualGross, partPatronaleMutuelle]);

  const effectiveMonthlyHours = MONTHLY_HOURS_100 * (workTimePct / 100);
  const netFactor = Math.max(0.01, 1 - chargesPct / 100);
  const pasFactor = Math.max(0, 1 - pasPct / 100);

  const monthlyGross = roundCents(annualGross / monthsPerYear);
  const hourlyGross = effectiveMonthlyHours > 0 ? roundCents(monthlyGross / effectiveMonthlyHours) : 0;

  const annualNet = roundCents(annualGross * netFactor);
  const monthlyNet = roundCents(monthlyGross * netFactor);
  const hourlyNet = roundCents(hourlyGross * netFactor);

  const monthlyCotisations = roundCents(monthlyGross - monthlyNet);
  const monthlyImpot = roundCents(monthlyNet * (pasPct / 100));
  const monthlyNetAfterTax = roundCents(monthlyNet * pasFactor);
  const annualNetAfterTax = roundCents(annualNet * pasFactor);

  // Net imposable estimé = Net avant impôt + CSG/CRDS non déductible (2,9% sur 98,25% du brut) + part patronale mutuelle
  const monthlyCsgCrdsNonDeductible = roundCents(monthlyGross * 0.9825 * 0.029);
  const monthlyNetImposable = roundCents(
    monthlyNet + monthlyCsgCrdsNonDeductible + partPatronaleMutuelle,
  );
  const annualNetImposable = roundCents(monthlyNetImposable * monthsPerYear);
  const monthlyPasOnImposable = roundCents(monthlyNetImposable * (pasPct / 100));

  const netPctBar = monthlyGross > 0 ? Math.max(0, Math.min(100, (monthlyNetAfterTax / monthlyGross) * 100)) : 0;
  const taxPctBar = monthlyGross > 0 ? Math.max(0, Math.min(100 - netPctBar, (monthlyImpot / monthlyGross) * 100)) : 0;
  const cotisPctBar = Math.max(0, 100 - netPctBar - taxPctBar);

  const formatFieldVal = (num: number): string => formatFrenchNumber(num);

  const getFieldValue = (field: SourceField): string => {
    if (activeField === field) return rawDraft;
    switch (field) {
      case 'brut-horaire':
        return formatFieldVal(hourlyGross);
      case 'brut-mensuel':
        return formatFieldVal(monthlyGross);
      case 'brut-annuel':
        return formatFieldVal(annualGross);
      case 'net-horaire':
        return formatFieldVal(hourlyNet);
      case 'net-mensuel':
        return formatFieldVal(monthlyNet);
      case 'net-annuel':
        return formatFieldVal(annualNet);
    }
  };

  const handleAmountChange = (field: SourceField, raw: string) => {
    setActiveField(field);
    setRawDraft(raw);

    const maxAllowed = field.includes('annuel') ? 2000000 : field.includes('mensuel') ? 200000 : 2000;
    const labelMap: Record<SourceField, string> = {
      'brut-horaire': 'Brut horaire',
      'brut-mensuel': 'Brut mensuel',
      'brut-annuel': 'Brut annuel',
      'net-horaire': 'Net horaire',
      'net-mensuel': 'Net mensuel',
      'net-annuel': 'Net annuel',
    };
    const example = field.includes('horaire') ? '12,31' : field.includes('mensuel') ? '2500' : '30000';
    const check = validateDecimalRange(raw, 0, maxAllowed, labelMap[field], example);

    if (!check.valid || check.value === undefined) {
      setAmountError(check.error || 'Montant invalide.');
      return;
    }

    setAmountError(null);
    const val = check.value;
    let nextAnnualGross = annualGross;

    switch (field) {
      case 'brut-horaire':
        nextAnnualGross = roundCents(val * effectiveMonthlyHours * monthsPerYear);
        break;
      case 'brut-mensuel':
        nextAnnualGross = roundCents(val * monthsPerYear);
        break;
      case 'brut-annuel':
        nextAnnualGross = roundCents(val);
        break;
      case 'net-horaire':
        nextAnnualGross = roundCents((val / netFactor) * effectiveMonthlyHours * monthsPerYear);
        break;
      case 'net-mensuel':
        nextAnnualGross = roundCents((val / netFactor) * monthsPerYear);
        break;
      case 'net-annuel':
        nextAnnualGross = roundCents(val / netFactor);
        break;
    }

    setAnnualGross(nextAnnualGross);
  };

  const handleApplySmic2026 = () => {
    setActiveField(null);
    setAmountError(null);
    setWorkTimePct(100);
    setWorkTimeInput('100');
    setWorkTimeError(null);
    setMonthsPerYear(12);
    setAnnualGross(roundCents(1867.02 * 12)); // 1 867,02 € × 12 = 22 404,24 €
  };

  const handleSelectStatut = (key: StatutKey) => {
    setStatut(key);
    if (key !== 'custom') {
      const found = STATUTS.find((s) => s.key === key);
      if (found) {
        setChargesPct(found.chargesPct);
        setChargesInput(String(found.chargesPct));
        setChargesError(null);
      }
    }
  };

  const handleCopySummary = async () => {
    const activeStatutLabel = STATUTS.find((s) => s.key === statut)?.label || 'Personnalisé';
    const lines = [
      `Simulation Salaire Brut ↔ Net (France 2026) — ${activeStatutLabel}`,
      `Temps de travail : ${workTimePct}% (${formatFrenchNumber(effectiveMonthlyHours)} h/mois) · Base ${monthsPerYear} mois`,
      `---`,
      `Brut : ${formatEuro(hourlyGross)}/h · ${formatEuro(monthlyGross)}/mois · ${formatEuro(annualGross)}/an`,
      `Net avant impôt (-${formatFrenchNumber(chargesPct, 1)}%) : ${formatEuro(hourlyNet)}/h · ${formatEuro(monthlyNet)}/mois · ${formatEuro(annualNet)}/an`,
      `Net imposable estimé (CSG/CRDS non déductible + mutuelle ${formatEuro(partPatronaleMutuelle)}) : ${formatEuro(monthlyNetImposable)}/mois · ${formatEuro(annualNetImposable)}/an`,
      `Net après impôt (PAS ${formatFrenchNumber(pasPct, 1)}%) : ${formatEuro(monthlyNetAfterTax)}/mois · ${formatEuro(annualNetAfterTax)}/an`,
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
    setStatut('non-cadre');
    setChargesPct(22);
    setChargesInput('22');
    setChargesError(null);
    setMonthsPerYear(12);
    setWorkTimePct(100);
    setWorkTimeInput('100');
    setWorkTimeError(null);
    setPasPct(0);
    setPasInput('0');
    setPasError(null);
    setPartPatronaleMutuelle(0);
    setMutuelleInput('0');
    setMutuelleError(null);
    setAnnualGross(22404.24);
    setActiveField(null);
    setRawDraft('');
    setAmountError(null);
    setCopiedSummary(false);
  };

  return (
    <section aria-label="Convertisseur salaire brut en net France 2026" className="space-y-6 pb-24 lg:pb-0">
      {/* Top 4-column Summary Strip + Tricolore Breakdown Bar */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Salaire brut mensuel</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(monthlyGross)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatEuro(hourlyGross)} / h · {formatEuro(annualGross)} / an
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Net mensuel avant impôt</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-[#002395] font-mono tabular-nums">
              {formatEuro(monthlyNet)}
            </p>
            <p className="mt-1 text-xs text-[#002395] font-mono tabular-nums">
              {formatEuro(hourlyNet)} / h · -{formatFrenchNumber(chargesPct, 1)}% charges
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Net après impôt (PAS)</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatEuro(monthlyNetAfterTax)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Impôt : {formatEuro(monthlyImpot)}/mois ({formatFrenchNumber(pasPct, 1)}%)
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Cotisations salariales</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-[#C9191E] font-mono tabular-nums">
              {formatEuro(monthlyCotisations)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Net imposable : {formatEuro(monthlyNetImposable)}/m
            </p>
          </div>
        </div>

        {/* Tricolore Salary Distribution Bar */}
        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-[#002395] transition-all duration-200"
              style={{ width: `${netPctBar}%` }}
              title="Net perçu après impôt"
            />
            <div
              className="h-full bg-blue-400 transition-all duration-200"
              style={{ width: `${taxPctBar}%` }}
              title="Prélèvement à la source"
            />
            <div
              className="h-full bg-[#ED2939] transition-all duration-200"
              style={{ width: `${cotisPctBar}%` }}
              title="Cotisations salariales"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#002395]" aria-hidden="true" />
              Net perçu ({Math.round(netPctBar)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-400" aria-hidden="true" />
              Impôt PAS ({Math.round(taxPctBar)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#ED2939]" aria-hidden="true" />
              Cotisations ({Math.round(cotisPctBar)}%)
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Bidirectional 6-field Brut <-> Net Matrix */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Conversion bidirectionnelle Brut ↔ Net
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Saisissez n&apos;importe quel montant (horaire, mensuel ou annuel) pour tout convertir.
              </p>
            </div>
            <button
              type="button"
              onClick={handleApplySmic2026}
              className="no-print px-3 py-1.5 text-xs font-medium text-[#002395] bg-blue-50/70 border border-[#002395]/20 hover:bg-blue-100/70 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              SMIC 2026 (1 867,02 €)
            </button>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Brut column */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-800">
                  Salaire brut (€)
                </p>

                {(
                  [
                    { field: 'brut-horaire', label: 'Brut horaire' },
                    { field: 'brut-mensuel', label: 'Brut mensuel' },
                    { field: 'brut-annuel', label: `Brut annuel (${monthsPerYear} mois)` },
                  ] as const
                ).map((item) => {
                  const isInvalid = activeField === item.field && Boolean(amountError);
                  return (
                    <div key={item.field}>
                      <label htmlFor={item.field} className="block text-xs font-medium text-slate-600 mb-1">
                        {item.label}
                      </label>
                      <div
                        className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                          isInvalid
                            ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                            : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                        }`}
                      >
                        <input
                          data-clarity-mask="true"
                          id={item.field}
                          type="text"
                          inputMode="decimal"
                          value={getFieldValue(item.field)}
                          onFocus={() => {
                            setActiveField(item.field);
                            setRawDraft(getFieldValue(item.field));
                          }}
                          onBlur={() => {
                            if (!amountError) setActiveField(null);
                          }}
                          onChange={(e) => handleAmountChange(item.field, e.target.value)}
                          aria-invalid={isInvalid}
                          className="w-full text-base font-semibold font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                        />
                        <span className="text-xs text-slate-500 ml-1.5">€</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Net column */}
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#002395]">
                  Salaire net avant impôt (€)
                </p>

                {(
                  [
                    { field: 'net-horaire', label: 'Net horaire' },
                    { field: 'net-mensuel', label: 'Net mensuel' },
                    { field: 'net-annuel', label: `Net annuel (${monthsPerYear} mois)` },
                  ] as const
                ).map((item) => {
                  const isInvalid = activeField === item.field && Boolean(amountError);
                  return (
                    <div key={item.field}>
                      <label htmlFor={item.field} className="block text-xs font-medium text-slate-600 mb-1">
                        {item.label}
                      </label>
                      <div
                        className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                          isInvalid
                            ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                            : 'border-slate-200 bg-blue-50/25 focus-within:ring-[#002395]'
                        }`}
                      >
                        <input
                          data-clarity-mask="true"
                          id={item.field}
                          type="text"
                          inputMode="decimal"
                          value={getFieldValue(item.field)}
                          onFocus={() => {
                            setActiveField(item.field);
                            setRawDraft(getFieldValue(item.field));
                          }}
                          onBlur={() => {
                            if (!amountError) setActiveField(null);
                          }}
                          onChange={(e) => handleAmountChange(item.field, e.target.value)}
                          aria-invalid={isInvalid}
                          className="w-full text-base font-semibold font-mono tabular-nums text-[#002395] bg-transparent focus:outline-none"
                        />
                        <span className="text-xs text-slate-500 ml-1.5">€</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {amountError && (
              <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{amountError}</span>
              </p>
            )}
          </div>

          {/* Quick Benchmark Chips & Copy */}
          <div className="no-print px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 mr-1">Exemples annuels :</span>
              {[25000, 30000, 38000, 45000, 60000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setActiveField(null);
                    setAmountError(null);
                    setAnnualGross(val);
                  }}
                  className="px-2.5 py-1 text-xs font-mono tabular-nums font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395] hover:text-[#002395] rounded-md transition-colors cursor-pointer"
                >
                  {val / 1000} k€
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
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
                    <span>Copier le calcul</span>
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

        {/* Right: French Payroll Parameters (Statut, Temps de travail, 13e mois, PAS) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Paramètres de paie (France)</h2>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Statut du salarié
              </label>
              <div className="grid grid-cols-2 gap-2">
                {STATUTS.map((s) => {
                  const active = statut === s.key;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => handleSelectStatut(s.key)}
                      className={`px-3 py-2 text-left rounded-lg border transition-all duration-150 cursor-pointer ${
                        active
                          ? 'bg-blue-50/70 border-[#002395] text-[#002395]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-[#002395]/40'
                      }`}
                    >
                      <p className="text-xs font-semibold">{s.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{s.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {statut === 'custom' && (
              <div>
                <label htmlFor="bn-custom-charges" className="block text-xs font-medium text-slate-600 mb-1">
                  Taux de cotisations salariales (%)
                </label>
                <input
                  data-clarity-mask="true"
                  id="bn-custom-charges"
                  type="text"
                  inputMode="decimal"
                  value={chargesInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setChargesInput(raw);
                    const check = validateDecimalRange(raw, 0, 70, 'Taux de charges', '22');
                    if (!check.valid || check.value === undefined) {
                      setChargesError(check.error || 'Taux invalide.');
                      return;
                    }
                    setChargesError(null);
                    setChargesPct(check.value);
                  }}
                  aria-invalid={Boolean(chargesError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    chargesError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {chargesError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{chargesError}</span>
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bn-worktime" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Temps de travail (%)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    data-clarity-mask="true"
                    id="bn-worktime"
                    type="text"
                    inputMode="decimal"
                    value={workTimeInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setWorkTimeInput(raw);
                      const check = validateDecimalRange(raw, 10, 100, 'Temps de travail', '100');
                      if (!check.valid || check.value === undefined) {
                        setWorkTimeError(check.error || 'Pourcentage invalide.');
                        return;
                      }
                      setWorkTimeError(null);
                      setWorkTimePct(check.value);
                    }}
                    aria-invalid={Boolean(workTimeError)}
                    className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                      workTimeError
                        ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                        : 'bg-white border-slate-200 focus:ring-[#002395]'
                    }`}
                  />
                  <span className="text-xs text-slate-500">%</span>
                </div>
                <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-1">
                  Soit {formatFrenchNumber(effectiveMonthlyHours)} h/mois
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Nombre de mois / an
                </label>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {([12, 13, 14] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMonthsPerYear(m)}
                      className={`flex-1 py-1.5 text-xs font-mono rounded-md transition-all cursor-pointer ${
                        monthsPerYear === m
                          ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                          : 'text-slate-600 hover:text-[#002395]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {workTimeError && (
              <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{workTimeError}</span>
              </p>
            )}
          </div>

          {/* Prélèvement à la source (PAS) */}
          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="bn-pas" className="text-xs font-semibold text-slate-900">
                Prélèvement à la source (PAS)
              </label>
              <span className="text-xs font-mono tabular-nums text-[#002395] font-semibold">
                {formatFrenchNumber(pasPct, 1)}%
              </span>
            </div>

            <div className="flex items-center gap-2">
              {[0, 3.5, 7.5, 11].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => {
                    setPasPct(rate);
                    setPasInput(String(rate).replace('.', ','));
                    setPasError(null);
                  }}
                  className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                    pasPct === rate && !pasError
                      ? 'bg-[#002395] text-white border-[#002395]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#002395]/50'
                  }`}
                >
                  {formatFrenchNumber(rate, rate % 1 === 0 ? 0 : 1)}%
                </button>
              ))}
              <input
                data-clarity-mask="true"
                id="bn-pas"
                type="text"
                inputMode="decimal"
                value={pasInput}
                onChange={(e) => {
                  const raw = e.target.value;
                  setPasInput(raw);
                  const check = validateDecimalRange(raw, 0, 45, 'Taux PAS', '7,5');
                  if (!check.valid || check.value === undefined) {
                    setPasError(check.error || 'Taux invalide.');
                    return;
                  }
                  setPasError(null);
                  setPasPct(check.value);
                }}
                aria-invalid={Boolean(pasError)}
                className={`w-20 px-2.5 py-1 text-xs font-mono tabular-nums text-right border rounded-md focus:outline-none focus:ring-2 ${
                  pasError
                    ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                    : 'bg-white border-slate-200 focus:ring-[#002395]'
                }`}
              />
            </div>

            {pasError && (
              <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{pasError}</span>
              </p>
            )}

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Estimation indicative basée sur les taux moyens de cotisations en France (hors exonération heures sup).
            </p>
          </div>

          {/* Net imposable estimé (base impôt + part patronale mutuelle) */}
          <div className="p-5 space-y-3 bg-slate-50/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="bn-mutuelle" className="text-xs font-semibold text-slate-900">
                Net imposable estimé (base impôt)
              </label>
              <span className="text-xs font-mono tabular-nums text-[#002395] font-bold">
                {formatEuro(monthlyNetImposable)} / mois
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-600">
                  Part patronale mutuelle (€/mois)
                </span>
                <div className="flex items-center gap-1.5">
                  {[0, 50, 80].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setPartPatronaleMutuelle(val);
                        setMutuelleInput(String(val));
                        setMutuelleError(null);
                      }}
                      className={`px-2 py-0.5 text-[11px] font-mono rounded border transition-colors cursor-pointer ${
                        partPatronaleMutuelle === val && !mutuelleError
                          ? 'bg-[#002395] text-white border-[#002395]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#002395]/50'
                      }`}
                    >
                      {val} €
                    </button>
                  ))}
                  <input
                    data-clarity-mask="true"
                    id="bn-mutuelle"
                    type="text"
                    inputMode="decimal"
                    value={mutuelleInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setMutuelleInput(raw);
                      const check = validateDecimalRange(raw, 0, 500, 'Part patronale mutuelle', '50');
                      if (!check.valid || check.value === undefined) {
                        setMutuelleError(check.error || 'Montant invalide.');
                        return;
                      }
                      setMutuelleError(null);
                      setPartPatronaleMutuelle(check.value);
                    }}
                    aria-invalid={Boolean(mutuelleError)}
                    className={`w-16 px-2 py-0.5 text-xs font-mono tabular-nums text-right border rounded focus:outline-none focus:ring-2 ${
                      mutuelleError
                        ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                        : 'bg-white border-slate-200 focus:ring-[#002395]'
                    }`}
                  />
                </div>
              </div>
              {mutuelleError && (
                <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{mutuelleError}</span>
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200/80 space-y-1.5 text-[11px] font-mono tabular-nums">
              <div className="flex justify-between gap-2 text-slate-600">
                <span className="font-sans">Net avant impôt</span>
                <span>{formatEuro(monthlyNet)}</span>
              </div>
              <div className="flex justify-between gap-2 text-slate-600">
                <span className="font-sans">+ CSG/CRDS non déductible (2,9% × 98,25% brut)</span>
                <span>+ {formatEuro(monthlyCsgCrdsNonDeductible)}</span>
              </div>
              {partPatronaleMutuelle > 0 && (
                <div className="flex justify-between gap-2 text-slate-600">
                  <span className="font-sans">+ Part patronale mutuelle</span>
                  <span>+ {formatEuro(partPatronaleMutuelle)}</span>
                </div>
              )}
              <div className="pt-1.5 border-t border-slate-200 flex justify-between gap-2 text-xs font-bold text-[#002395]">
                <span className="font-sans text-slate-900">Net imposable estimé</span>
                <span>
                  {formatEuro(monthlyNetImposable)}/m · {formatEuro(annualNetImposable)}/an
                </span>
              </div>
              {pasPct > 0 && (
                <p className="font-sans text-[11px] text-slate-500 pt-0.5">
                  PAS calculé sur net imposable ({formatFrenchNumber(pasPct, 1)}%) :{' '}
                  <strong className="font-mono text-slate-700">{formatEuro(monthlyPasOnImposable)}/mois</strong>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
      <MobileStickyResult label="Net après impôt (PAS)" value={formatEuro(monthlyNetAfterTax)} />
    </section>
  );
}

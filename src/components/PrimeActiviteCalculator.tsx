import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  loadStoredJson,
  readFiniteNumber,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro } from '../utils/timeMath';
import { validateDecimalRange } from '../utils/validation';
import { MobileStickyResult } from './MobileStickyResult';

type FamilySituation = 'seul' | 'couple';
type HousingStatus = 'sans-apl' | 'avec-apl';

const STORAGE_KEY = 'baremepaie_prime_activite_v1';

// Décret n° 2026-222 du 30 mars 2026 (barèmes en vigueur du 1er avril 2026 au 31 mars 2027)
const BASE_FORFAITAIRE = 638.28;
const EXTRA_CHILD_STEP = 255.31;
const SINGLE_PARENT_BASE = 819.63;
const SINGLE_PARENT_CHILD_STEP = 273.21;
const PRO_INCOME_RATE = 0.5985;

// Bonification individuelle (base SMIC horaire juin 2026 = 12,31 €)
const BONIF_MAX = 240.63;
const BONIF_MIN_INCOME = 726.29;
const BONIF_MAX_INCOME = 1698.78;

const MIN_PAYOUT_THRESHOLD = 15;
const STUDENT_THRESHOLD = 1117.26;

interface StoredPrimeActivite {
  situation: FamilySituation;
  isSingleParent: boolean;
  children: number;
  income1: number;
  income2: number;
  otherResources: number;
  housingStatus: HousingStatus;
  isStudentApprentice: boolean;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

function computeForfaitaire(
  situation: FamilySituation,
  isSingleParent: boolean,
  children: number,
): number {
  if (situation === 'seul' && isSingleParent) {
    return roundCents(SINGLE_PARENT_BASE + children * SINGLE_PARENT_CHILD_STEP);
  }

  if (situation === 'seul') {
    if (children === 0) return BASE_FORFAITAIRE;
    if (children === 1) return 957.42;
    if (children === 2) return 1148.9;
    return roundCents(1148.9 + (children - 2) * EXTRA_CHILD_STEP);
  }

  if (children === 0) return 957.42;
  if (children === 1) return 1148.9;
  if (children === 2) return 1340.38;
  return roundCents(1340.38 + (children - 2) * EXTRA_CHILD_STEP);
}

function computeIndividualBonus(income: number): number {
  if (income < BONIF_MIN_INCOME) return 0;
  if (income >= BONIF_MAX_INCOME) return BONIF_MAX;
  return roundCents(
    (BONIF_MAX * (income - BONIF_MIN_INCOME)) / (BONIF_MAX_INCOME - BONIF_MIN_INCOME),
  );
}

function computeForfaitLogement(
  housingStatus: HousingStatus,
  householdSize: number,
): number {
  if (housingStatus === 'sans-apl') return 0;
  if (householdSize <= 1) return 76.59;
  if (householdSize === 2) return 153.19;
  return 189.57;
}

export function PrimeActiviteCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredPrimeActivite>(STORAGE_KEY);
    return {
      situation: readOneOf<FamilySituation>(saved?.situation, ['seul', 'couple'], 'seul'),
      isSingleParent:
        typeof saved?.isSingleParent === 'boolean' ? saved.isSingleParent : false,
      children: Math.round(readFiniteNumber(saved?.children, 0, 0, 10)),
      income1: readFiniteNumber(saved?.income1, 1480, 0, 20000),
      income2: readFiniteNumber(saved?.income2, 0, 0, 20000),
      otherResources: readFiniteNumber(saved?.otherResources, 0, 0, 20000),
      housingStatus: readOneOf<HousingStatus>(
        saved?.housingStatus,
        ['sans-apl', 'avec-apl'],
        'sans-apl',
      ),
      isStudentApprentice:
        typeof saved?.isStudentApprentice === 'boolean' ? saved.isStudentApprentice : false,
    };
  }, []);

  const [situation, setSituation] = useState<FamilySituation>(initial.situation);
  const [isSingleParent, setIsSingleParent] = useState<boolean>(initial.isSingleParent);
  const [children, setChildren] = useState<number>(initial.children);

  const [income1, setIncome1] = useState<number>(initial.income1);
  const [income1Input, setIncome1Input] = useState<string>(() =>
    formatInputNum(initial.income1),
  );
  const [income1Error, setIncome1Error] = useState<string | null>(null);

  const [income2, setIncome2] = useState<number>(initial.income2);
  const [income2Input, setIncome2Input] = useState<string>(() =>
    formatInputNum(initial.income2),
  );
  const [income2Error, setIncome2Error] = useState<string | null>(null);

  const [otherResources, setOtherResources] = useState<number>(initial.otherResources);
  const [otherInput, setOtherInput] = useState<string>(() =>
    formatInputNum(initial.otherResources),
  );
  const [otherError, setOtherError] = useState<string | null>(null);

  const [housingStatus, setHousingStatus] = useState<HousingStatus>(initial.housingStatus);
  const [isStudentApprentice, setIsStudentApprentice] = useState<boolean>(
    initial.isStudentApprentice,
  );
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredPrimeActivite>(STORAGE_KEY, {
      situation,
      isSingleParent,
      children,
      income1,
      income2,
      otherResources,
      housingStatus,
      isStudentApprentice,
    });
  }, [
    situation,
    isSingleParent,
    children,
    income1,
    income2,
    otherResources,
    housingStatus,
    isStudentApprentice,
  ]);

  const calc = useMemo(() => {
    const effectiveSingleParent = situation === 'seul' && isSingleParent;
    const effectiveIncome2 = situation === 'couple' ? income2 : 0;
    const householdSize = (situation === 'couple' ? 2 : 1) + children;

    const montantForfaitaire = computeForfaitaire(situation, effectiveSingleParent, children);
    const revenusProFoyer = roundCents(income1 + effectiveIncome2);
    const partRevenusPro = roundCents(revenusProFoyer * PRO_INCOME_RATE);
    const bonus1 = computeIndividualBonus(income1);
    const bonus2 = situation === 'couple' ? computeIndividualBonus(income2) : 0;
    const totalBonifications = roundCents(bonus1 + bonus2);
    const forfaitLogement = computeForfaitLogement(housingStatus, householdSize);

    const ressourcesDeduites = roundCents(revenusProFoyer + otherResources + forfaitLogement);
    const montantGarantiTotal = roundCents(
      montantForfaitaire + partRevenusPro + totalBonifications,
    );
    const primeTheorique = roundCents(montantGarantiTotal - ressourcesDeduites);

    const studentExempt = effectiveSingleParent;
    const studentIneligible =
      isStudentApprentice &&
      !studentExempt &&
      (situation === 'seul'
        ? income1 <= STUDENT_THRESHOLD
        : income1 <= STUDENT_THRESHOLD && income2 <= STUDENT_THRESHOLD);
    const studentPartialWarning =
      isStudentApprentice &&
      !studentExempt &&
      situation === 'couple' &&
      !studentIneligible &&
      (income1 <= STUDENT_THRESHOLD || income2 <= STUDENT_THRESHOLD);

    const noProIncome = revenusProFoyer <= 0;
    const belowMinThreshold = !noProIncome && !studentIneligible && primeTheorique < MIN_PAYOUT_THRESHOLD;
    const primeMensuelle =
      noProIncome || studentIneligible || primeTheorique < MIN_PAYOUT_THRESHOLD
        ? 0
        : primeTheorique;
    const primeTrimestrielle = roundCents(primeMensuelle * 3);

    return {
      effectiveSingleParent,
      effectiveIncome2,
      householdSize,
      montantForfaitaire,
      revenusProFoyer,
      partRevenusPro,
      bonus1,
      bonus2,
      totalBonifications,
      forfaitLogement,
      ressourcesDeduites,
      montantGarantiTotal,
      primeTheorique,
      studentIneligible,
      studentPartialWarning,
      noProIncome,
      belowMinThreshold,
      primeMensuelle,
      primeTrimestrielle,
    };
  }, [
    situation,
    isSingleParent,
    children,
    income1,
    income2,
    otherResources,
    housingStatus,
    isStudentApprentice,
  ]);

  const handleDecimalInput = (
    raw: string,
    label: string,
    max: number,
    setInput: (val: string) => void,
    setNum: (val: number) => void,
    setError: (val: string | null) => void,
  ) => {
    setInput(raw);
    const res = validateDecimalRange(raw, 0, max, label, '1480');
    if (res.valid && res.value !== undefined) {
      setNum(res.value);
      setError(null);
    } else {
      setError(res.error ?? `${label} invalide.`);
    }
  };

  const handleReset = () => {
    setSituation('seul');
    setIsSingleParent(false);
    setChildren(0);
    setIncome1(1480);
    setIncome1Input(formatInputNum(1480));
    setIncome1Error(null);
    setIncome2(0);
    setIncome2Input('0');
    setIncome2Error(null);
    setOtherResources(0);
    setOtherInput('0');
    setOtherError(null);
    setHousingStatus('sans-apl');
    setIsStudentApprentice(false);
    setCopiedSummary(false);
  };

  const handleCopySummary = async () => {
    const lines = [
      'Simulation Prime d’activité 2026 (Décret n° 2026-222 — Barème CAF avril 2026)',
      `Foyer : ${situation === 'couple' ? 'En couple' : calc.effectiveSingleParent ? 'Parent isolé / grossesse' : 'Personne seule'} · ${children} enfant(s)`,
      `Revenus pro (Montant Net Social) : ${formatEuro(calc.revenusProFoyer)} / mois`,
      `Montant forfaitaire retenu : ${formatEuro(calc.montantForfaitaire)}`,
      `59,85 % des revenus pro : ${formatEuro(calc.partRevenusPro)}`,
      `Bonifications individuelles : ${formatEuro(calc.totalBonifications)}`,
      `Forfait logement déduit : ${formatEuro(calc.forfaitLogement)}`,
      `Autres ressources déduites : ${formatEuro(otherResources)}`,
      `Prime d’activité mensuelle estimée : ${formatEuro(calc.primeMensuelle)} / mois`,
      `Montant trimestriel indicatif (× 3) : ${formatEuro(calc.primeTrimestrielle)} / trimestre`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Ignore clipboard permission denial
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Paramètre / Poste de calcul (Barème CAF avril 2026)', 'Montant ou Valeur'],
      [
        'Situation familiale',
        situation === 'couple'
          ? 'En couple'
          : calc.effectiveSingleParent
            ? 'Personne seule (Parent isolé)'
            : 'Personne seule',
      ],
      ['Enfants ou personnes à charge', String(children)],
      ['Revenu net social actif 1 (€/mois)', income1.toFixed(2).replace('.', ',')],
      [
        'Revenu net social actif 2 (€/mois)',
        (situation === 'couple' ? income2 : 0).toFixed(2).replace('.', ','),
      ],
      ['Autres ressources mensuelles (€/mois)', otherResources.toFixed(2).replace('.', ',')],
      [
        'Statut logement',
        housingStatus === 'avec-apl'
          ? 'Avec APL / Logé gratuitement / Propriétaire sans crédit'
          : 'Locataire sans APL / Propriétaire avec crédit',
      ],
      ['Montant forfaitaire retenu (€)', calc.montantForfaitaire.toFixed(2).replace('.', ',')],
      ['59,85 % des revenus professionnels (€)', calc.partRevenusPro.toFixed(2).replace('.', ',')],
      ['Bonification individuelle actif 1 (€)', calc.bonus1.toFixed(2).replace('.', ',')],
      ['Bonification individuelle actif 2 (€)', calc.bonus2.toFixed(2).replace('.', ',')],
      ['Total montant garanti (€)', calc.montantGarantiTotal.toFixed(2).replace('.', ',')],
      ['Forfait logement déduit (€)', calc.forfaitLogement.toFixed(2).replace('.', ',')],
      ['Total ressources déduites (€)', calc.ressourcesDeduites.toFixed(2).replace('.', ',')],
      ['Prime d’activité mensuelle estimée (€)', calc.primeMensuelle.toFixed(2).replace('.', ',')],
      ['Versement trimestriel indicatif (€)', calc.primeTrimestrielle.toFixed(2).replace('.', ',')],
    ];
    const csv = `\uFEFF${rows.map((r) => r.map((cell) => `"${cell}"`).join(';')).join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'simulation-prime-activite-2026.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Simulateur Prime d’activité 2026 (barème CAF)"
      className="space-y-6 pb-24 lg:pb-0"
    >
      {/* Top 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Prime d’activité mensuelle</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#002395] font-mono tabular-nums">
              {formatEuro(calc.primeMensuelle)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {calc.belowMinThreshold
                ? 'Non versée (< 15 €/mois)'
                : calc.studentIneligible
                  ? 'Seuil étudiant 1 117,26 € requis'
                  : 'Barème avril 2026 (Décret 2026-222)'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Versement trimestriel (× 3)</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(calc.primeTrimestrielle)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Droit figé sur 3 mois après DTR CAF
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Bonification(s) individuelle(s)</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatEuro(calc.totalBonifications)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Max {formatEuro(BONIF_MAX)} / actif (≥ {formatEuro(BONIF_MAX_INCOME)})
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Montant forfaitaire retenu</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(calc.montantForfaitaire)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {calc.effectiveSingleParent
                ? 'Majoré parent isolé'
                : `${calc.householdSize} personne${calc.householdSize > 1 ? 's' : ''} au foyer`}
            </p>
          </div>
        </div>
      </div>

      {/* Prominent Montant Net Social Reminder */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs text-slate-700"
      >
        <Info className="w-4 h-4 text-[#002395] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong className="text-slate-900">
            Utilisez le Montant Net Social de votre fiche de paie
          </strong>{' '}
          (ligne obligatoire depuis 2024 et pré-remplie dans votre déclaration trimestrielle CAF), et
          non votre salaire net à payer ou net imposable.
        </p>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs Card */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Composition du foyer &amp; ressources mensuelles
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Moyenne mensuelle des 3 derniers mois (déclaration trimestrielle CAF)
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="no-print inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#002395] bg-slate-50 hover:bg-blue-50/70 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          </div>

          {/* Situation Familiale */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">
              Situation familiale
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'seul', label: 'Personne seule', desc: 'Célibataire, divorcé(e), veuf(ve)' },
                  { id: 'couple', label: 'En couple', desc: 'Marié(e), pacsé(e) ou concubinage' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSituation(opt.id)}
                  className={`text-left px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer ${
                    situation === opt.id
                      ? 'border-[#002395] bg-blue-50/70 text-[#002395] ring-1 ring-[#002395]/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Parent Isolé (si Personne seule) */}
          {situation === 'seul' && (
            <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50/60 cursor-pointer">
              <input
                data-clarity-mask="true"
                type="checkbox"
                checked={isSingleParent}
                onChange={(e) => setIsSingleParent(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#002395] focus:ring-[#002395]"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Parent isolé / déclaration de grossesse</strong>{' '}
                (majoration forfaitaire CAF : 819,63 € + 273,21 € par enfant à charge)
              </span>
            </label>
          )}

          {/* Nombre d'enfants à charge */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Enfants ou personnes à charge
              </span>
              <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                {children} enfant{children > 1 ? 's' : ''}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {[0, 1, 2, 3, 4].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setChildren(count)}
                  className={`py-2 text-xs font-semibold font-mono rounded-lg border transition-colors cursor-pointer ${
                    children === count
                      ? 'bg-[#002395] text-white border-[#002395]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#002395]/50'
                  }`}
                >
                  {count}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setChildren((prev) => (prev >= 5 ? Math.min(10, prev + 1) : 5))}
                className={`py-2 text-xs font-semibold font-mono rounded-lg border transition-colors cursor-pointer ${
                  children >= 5
                    ? 'bg-[#002395] text-white border-[#002395]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#002395]/50'
                }`}
              >
                {children >= 5 ? `${children} (+)` : '5+'}
              </button>
            </div>
            {children >= 5 && (
              <div className="flex items-center gap-2 pt-1">
                <label htmlFor="pa-children-exact" className="text-xs text-slate-600">
                  Nombre exact d’enfants à charge (5 à 10) :
                </label>
                <input
                  data-clarity-mask="true"
                  id="pa-children-exact"
                  type="number"
                  min={5}
                  max={10}
                  value={children}
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    if (Number.isFinite(parsed)) {
                      setChildren(Math.max(5, Math.min(10, Math.round(parsed))));
                    }
                  }}
                  className="w-20 px-2.5 py-1 text-xs font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#002395]"
                />
              </div>
            )}
          </div>

          {/* Revenus professionnels (Montant Net Social) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={situation === 'seul' ? 'sm:col-span-2 space-y-1.5' : 'space-y-1.5'}>
              <label htmlFor="pa-income1" className="block text-xs font-semibold text-slate-700">
                Revenu mensuel net social — Actif 1 (€)
              </label>
              <input
                data-clarity-mask="true"
                id="pa-income1"
                type="text"
                inputMode="decimal"
                value={income1Input}
                onChange={(e) =>
                  handleDecimalInput(
                    e.target.value,
                    'Revenu mensuel net social (Actif 1)',
                    20000,
                    setIncome1Input,
                    setIncome1,
                    setIncome1Error,
                  )
                }
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002395] focus:bg-white"
              />
              {income1Error && (
                <p className="text-[11px] text-[#C9191E]" role="alert">
                  {income1Error}
                </p>
              )}
            </div>

            {situation === 'couple' && (
              <div className="space-y-1.5">
                <label htmlFor="pa-income2" className="block text-xs font-semibold text-slate-700">
                  Revenu mensuel net social — Conjoint(e) (€)
                </label>
                <input
                  data-clarity-mask="true"
                  id="pa-income2"
                  type="text"
                  inputMode="decimal"
                  value={income2Input}
                  onChange={(e) =>
                    handleDecimalInput(
                      e.target.value,
                      'Revenu mensuel net social (Conjoint)',
                      20000,
                      setIncome2Input,
                      setIncome2,
                      setIncome2Error,
                    )
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002395] focus:bg-white"
                />
                {income2Error && (
                  <p className="text-[11px] text-[#C9191E]" role="alert">
                    {income2Error}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Autres ressources */}
          <div className="space-y-1.5">
            <label htmlFor="pa-other" className="block text-xs font-semibold text-slate-700">
              Autres ressources mensuelles du foyer (€)
            </label>
            <input
              data-clarity-mask="true"
              id="pa-other"
              type="text"
              inputMode="decimal"
              value={otherInput}
              onChange={(e) =>
                handleDecimalInput(
                  e.target.value,
                  'Autres ressources mensuelles',
                  20000,
                  setOtherInput,
                  setOtherResources,
                  setOtherError,
                )
              }
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002395] focus:bg-white"
            />
            <p className="text-[11px] text-slate-500">
              Chômage ARE, pensions alimentaires, IJSS maladie, revenus fonciers, prestations CAF
              prises en compte (hors AEEH, ARS et APL).
            </p>
            {otherError && (
              <p className="text-[11px] text-[#C9191E]" role="alert">
                {otherError}
              </p>
            )}
          </div>

          {/* Statut Logement */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">
              Statut logement (Forfait logement CAF)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setHousingStatus('sans-apl')}
                className={`text-left px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer ${
                  housingStatus === 'sans-apl'
                    ? 'border-[#002395] bg-blue-50/70 text-[#002395] ring-1 ring-[#002395]/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-semibold">
                  Locataire sans APL / Propriétaire avec crédit
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Aucun forfait logement déduit (0 €)
                </div>
              </button>

              <button
                type="button"
                onClick={() => setHousingStatus('avec-apl')}
                className={`text-left px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer ${
                  housingStatus === 'avec-apl'
                    ? 'border-[#002395] bg-blue-50/70 text-[#002395] ring-1 ring-[#002395]/20'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-semibold">
                  Avec APL / Logé gratuitement / Proprio sans prêt
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Forfait déduit : 76,59 € / 153,19 € / 189,57 €
                </div>
              </button>
            </div>
          </div>

          {/* Toggle Étudiant / Apprenti */}
          <div className="space-y-2">
            <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 bg-slate-50/60 cursor-pointer">
              <input
                data-clarity-mask="true"
                type="checkbox"
                checked={isStudentApprentice}
                onChange={(e) => setIsStudentApprentice(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#002395] focus:ring-[#002395]"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Étudiant / Apprenti / Stagiaire</strong> —
                éligible uniquement si revenu mensuel net social &gt; 1 117,26 € sur chacun des 3
                derniers mois (ou si parent isolé)
              </span>
            </label>

            {calc.studentIneligible && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs text-[#C9191E]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Condition étudiant / apprenti non remplie : votre Montant Net Social est inférieur
                  ou égal au seuil légal de <strong>1 117,26 €/mois</strong> (et vous n’êtes pas
                  parent isolé). Prime versée : 0 €.
                </span>
              </div>
            )}

            {calc.studentPartialWarning && (
              <div
                role="note"
                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  En couple, un membre étudiant/apprenti dont le revenu ne dépasse pas{' '}
                  <strong>1 117,26 €/mois</strong> n’est pas éligible à titre individuel (vérifiez
                  la prise en compte de votre foyer auprès de la CAF).
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Step-by-Step Breakdown & Actions */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6 space-y-5">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              Détail du calcul CAF (étape par étape)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Formule : Forfaitaire + 59,85 % revenus pro + Bonifications − Ressources
            </p>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">
                + Montant forfaitaire ({calc.effectiveSingleParent ? 'parent isolé' : `${calc.householdSize} pers.`})
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {formatEuro(calc.montantForfaitaire)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">+ 59,85 % des revenus professionnels</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {formatEuro(calc.partRevenusPro)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">+ Bonification individuelle (Actif 1)</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700">
                {formatEuro(calc.bonus1)}
              </dd>
            </div>

            {situation === 'couple' && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-600">+ Bonification individuelle (Conjoint)</dt>
                <dd className="font-mono tabular-nums font-semibold text-emerald-700">
                  {formatEuro(calc.bonus2)}
                </dd>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <dt className="font-medium text-slate-700">= Montant garanti total</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {formatEuro(calc.montantGarantiTotal)}
              </dd>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <dt className="text-slate-600">− Revenus professionnels du foyer</dt>
              <dd className="font-mono tabular-nums font-semibold text-[#C9191E]">
                − {formatEuro(calc.revenusProFoyer)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">− Autres ressources prises en compte</dt>
              <dd className="font-mono tabular-nums font-semibold text-[#C9191E]">
                − {formatEuro(otherResources)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">− Forfait logement ({housingStatus === 'avec-apl' ? `${calc.householdSize} pers.` : 'non applicable'})</dt>
              <dd className="font-mono tabular-nums font-semibold text-[#C9191E]">
                − {formatEuro(calc.forfaitLogement)}
              </dd>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <dt className="font-medium text-slate-700">= Total ressources déduites</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {formatEuro(calc.ressourcesDeduites)}
              </dd>
            </div>

            <div className="pt-3 border-t-2 border-slate-200 flex items-center justify-between gap-2">
              <dt className="text-sm font-bold text-slate-900">Prime mensuelle estimée</dt>
              <dd className="text-lg font-bold font-mono tabular-nums text-[#002395]">
                {formatEuro(calc.primeMensuelle)} / mois
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-xs font-medium text-slate-600">Total sur 1 trimestre (× 3)</dt>
              <dd className="text-xs font-mono tabular-nums font-semibold text-slate-900">
                {formatEuro(calc.primeTrimestrielle)} / trimestre
              </dd>
            </div>
          </dl>

          {calc.noProIncome && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
              La Prime d’activité exige l’exercice d’une activité professionnelle (revenus
              d’activité &gt; 0 €). Sans revenu d’activité, vérifiez votre éligibilité au RSA.
            </div>
          )}

          {calc.belowMinThreshold && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
              Montant calculé : <strong>{formatEuro(Math.max(0, calc.primeTheorique))}</strong>.
              Conformément à la règle CAF, la Prime d’activité n’est pas versée en dessous de{' '}
              <strong>15 €/mois</strong>.
            </div>
          )}

          {/* Action Buttons */}
          <div className="no-print pt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Fiche copiée</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copier la fiche</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#002395] bg-blue-50/80 hover:bg-blue-100/80 border border-[#002395]/20 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exporter Excel (.csv)</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#002395] hover:bg-[#001a70] rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Imprimer / PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sources officielles & références légales (2026) */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
          Sources officielles &amp; références légales (2026)
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Calculs établis selon le <strong>Décret n° 2026-222 du 30 mars 2026</strong> (barèmes en
          vigueur du 1er avril 2026 au 31 mars 2027) et les{' '}
          <strong>articles L842-3 et D843-1 du Code de la sécurité sociale</strong> :
        </p>
        <ul className="space-y-1.5 text-xs">
          <li>
            <a
              href="https://www.caf.fr/professionnels/offres-et-services/accompagnement-des-allocataires/bareme-prime-d-activite"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#002395] hover:underline"
            >
              <span>CAF — Barème officiel Prime d&apos;activité (1er avril 2026)</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
            </a>
          </li>
          <li>
            <a
              href="https://www.service-public.gouv.fr/particuliers/vosdroits/F2882"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#002395] hover:underline"
            >
              <span>Service-Public.gouv.fr — Fiche Prime d&apos;activité (F2882)</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
            </a>
          </li>
          <li>
            <a
              href="https://www.economie.gouv.fr/particuliers/vie-en-entreprise/prime-dactivite-pouvez-vous-en-beneficier"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#002395] hover:underline"
            >
              <span>Economie.gouv.fr — Conditions et calcul 2026</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </div>

      <MobileStickyResult
        label="Prime d’activité estimée"
        value={`${formatEuro(calc.primeMensuelle)} / mois`}
      />
    </section>
  );
}

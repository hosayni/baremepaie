import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Printer,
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

type CalcMode = 'calcul-marge' | 'fixer-prix';
type PriceBasis = 'ht' | 'ttc';
type TargetMetric = 'taux-marge' | 'taux-marque' | 'coefficient';

const STORAGE_KEY = 'baremepaie_marge_commerciale_v1';
const MARGE_PARTNER_CALLOUT_ENABLED = false;

const VAT_OPTIONS = [
  { rate: 20, label: '20 %', desc: 'Taux normal' },
  { rate: 10, label: '10 %', desc: 'Intermédiaire' },
  { rate: 5.5, label: '5,5 %', desc: 'Réduit' },
  { rate: 2.1, label: '2,1 %', desc: 'Particulier' },
  { rate: 0, label: '0 %', desc: 'Franchise / Micro' },
] as const;

interface StoredMarge {
  mode: CalcMode;
  costHt: number;
  salePrice: number;
  priceBasis: PriceBasis;
  vatRate: number;
  quantity: number;
  targetMetric: TargetMetric;
  targetValue: number;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;
const round3 = (val: number): number => Math.round((val + Number.EPSILON) * 1000) / 1000;

export function MargeCommercialeCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredMarge>(STORAGE_KEY);
    return {
      mode: readOneOf<CalcMode>(saved?.mode, ['calcul-marge', 'fixer-prix'], 'calcul-marge'),
      costHt: readFiniteNumber(saved?.costHt, 40, 0, 1000000),
      salePrice: readFiniteNumber(saved?.salePrice, 70, 0, 2000000),
      priceBasis: readOneOf<PriceBasis>(saved?.priceBasis, ['ht', 'ttc'], 'ht'),
      vatRate: readOneOf<number>(saved?.vatRate, [20, 10, 5.5, 2.1, 0], 20),
      quantity: readIntInRange(saved?.quantity, 1, 1, 100000),
      targetMetric: readOneOf<TargetMetric>(
        saved?.targetMetric,
        ['taux-marge', 'taux-marque', 'coefficient'],
        'taux-marge',
      ),
      targetValue: readFiniteNumber(saved?.targetValue, 75, 0, 10000),
    };
  }, []);

  const [mode, setMode] = useState<CalcMode>(initial.mode);

  const [costHt, setCostHt] = useState<number>(initial.costHt);
  const [costInput, setCostInput] = useState<string>(() => formatInputNum(initial.costHt));
  const [costError, setCostError] = useState<string | null>(null);

  const [salePrice, setSalePrice] = useState<number>(initial.salePrice);
  const [saleInput, setSaleInput] = useState<string>(() => formatInputNum(initial.salePrice));
  const [saleError, setSaleError] = useState<string | null>(null);
  const [priceBasis, setPriceBasis] = useState<PriceBasis>(initial.priceBasis);

  const [vatRate, setVatRate] = useState<number>(initial.vatRate);

  const [quantity, setQuantity] = useState<number>(initial.quantity);
  const [qtyInput, setQtyInput] = useState<string>(() => String(initial.quantity));
  const [qtyError, setQtyError] = useState<string | null>(null);

  const [targetMetric, setTargetMetric] = useState<TargetMetric>(initial.targetMetric);
  const [targetValue, setTargetValue] = useState<number>(initial.targetValue);
  const [targetInput, setTargetInput] = useState<string>(() =>
    formatInputNum(initial.targetValue),
  );
  const [targetError, setTargetError] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredMarge>(STORAGE_KEY, {
      mode,
      costHt,
      salePrice,
      priceBasis,
      vatRate,
      quantity,
      targetMetric,
      targetValue,
    });
  }, [mode, costHt, salePrice, priceBasis, vatRate, quantity, targetMetric, targetValue]);

  const calc = useMemo(() => {
    const vatFactor = 1 + vatRate / 100;

    let prixVenteHt = 0;
    let prixVenteTtc = 0;

    if (mode === 'calcul-marge') {
      if (priceBasis === 'ht') {
        prixVenteHt = roundCents(salePrice);
        prixVenteTtc = roundCents(prixVenteHt * vatFactor);
      } else {
        prixVenteTtc = roundCents(salePrice);
        prixVenteHt = roundCents(prixVenteTtc / vatFactor);
      }
    } else {
      if (targetMetric === 'taux-marge') {
        prixVenteHt = roundCents(costHt * (1 + targetValue / 100));
      } else if (targetMetric === 'taux-marque') {
        prixVenteHt =
          targetValue < 100 ? roundCents(costHt / (1 - targetValue / 100)) : 0;
      } else {
        prixVenteHt = roundCents(costHt * targetValue);
      }
      prixVenteTtc = roundCents(prixVenteHt * vatFactor);
    }

    const montantTva = roundCents(prixVenteTtc - prixVenteHt);
    const margeUnitaireHt = roundCents(prixVenteHt - costHt);
    const tauxMargePct = costHt > 0 ? roundCents((margeUnitaireHt / costHt) * 100) : 0;
    const tauxMarquePct =
      prixVenteHt > 0 ? roundCents((margeUnitaireHt / prixVenteHt) * 100) : 0;
    const coefHt = costHt > 0 ? round3(prixVenteHt / costHt) : 0;
    const coefTtc = costHt > 0 ? round3(prixVenteTtc / costHt) : 0;
    const margeTotaleHt = roundCents(margeUnitaireHt * quantity);
    const caTotalHt = roundCents(prixVenteHt * quantity);
    const isLossResale = margeUnitaireHt < 0;

    return {
      prixVenteHt,
      prixVenteTtc,
      montantTva,
      margeUnitaireHt,
      tauxMargePct,
      tauxMarquePct,
      coefHt,
      coefTtc,
      margeTotaleHt,
      caTotalHt,
      isLossResale,
    };
  }, [mode, costHt, salePrice, priceBasis, vatRate, quantity, targetMetric, targetValue]);

  const handleDecimalChange = (
    raw: string,
    label: string,
    max: number,
    example: string,
    setInput: (v: string) => void,
    setVal: (v: number) => void,
    setErr: (v: string | null) => void,
  ) => {
    setInput(raw);
    const res = validateDecimalRange(raw, 0, max, label, example);
    if (res.valid && res.value !== undefined) {
      setVal(res.value);
      setErr(null);
    } else {
      setErr(res.error ?? `${label} invalide.`);
    }
  };

  const handleTargetChange = (raw: string, metric: TargetMetric) => {
    setTargetInput(raw);
    const max = metric === 'taux-marque' ? 99.99 : metric === 'coefficient' ? 100 : 10000;
    const label =
      metric === 'taux-marge'
        ? 'Taux de marge (%)'
        : metric === 'taux-marque'
          ? 'Taux de marque (%)'
          : 'Coefficient multiplicateur HT';
    const example = metric === 'coefficient' ? '1,75' : '50';
    const res = validateDecimalRange(raw, 0, max, label, example);
    if (res.valid && res.value !== undefined) {
      setTargetValue(res.value);
      setTargetError(null);
    } else {
      setTargetError(
        res.error ??
          (metric === 'taux-marque'
            ? 'Le taux de marque doit être strictement inférieur à 100 %.'
            : `${label} invalide.`),
      );
    }
  };

  const handleSelectTargetMetric = (nextMetric: TargetMetric) => {
    setTargetMetric(nextMetric);
    const defaultVal =
      nextMetric === 'taux-marge' ? 75 : nextMetric === 'taux-marque' ? 42.86 : 1.75;
    setTargetValue(defaultVal);
    setTargetInput(formatInputNum(defaultVal));
    setTargetError(null);
  };

  const handleQuantityChange = (raw: string) => {
    setQtyInput(raw);
    const res = validateIntRange(raw, 1, 100000, 'Quantité mensuelle');
    if (res.valid && res.value !== undefined) {
      setQuantity(res.value);
      setQtyError(null);
    } else {
      setQtyError(res.error ?? 'Quantité invalide.');
    }
  };

  const handleReset = () => {
    setMode('calcul-marge');
    setCostHt(40);
    setCostInput('40');
    setCostError(null);
    setSalePrice(70);
    setSaleInput('70');
    setSaleError(null);
    setPriceBasis('ht');
    setVatRate(20);
    setQuantity(1);
    setQtyInput('1');
    setQtyError(null);
    setTargetMetric('taux-marge');
    setTargetValue(75);
    setTargetInput('75');
    setTargetError(null);
    setCopiedSummary(false);
  };

  const handleCopySummary = async () => {
    const lines = [
      'Simulation Marge Commerciale 2027 (BarèmePaie)',
      `Mode : ${mode === 'calcul-marge' ? 'Calcul de marge & taux' : 'Fixation du prix depuis un objectif'}`,
      `Coût d’achat HT : ${formatEuro(costHt)}`,
      `Prix de vente HT : ${formatEuro(calc.prixVenteHt)} · Prix TTC (TVA ${formatFrenchNumber(vatRate, vatRate % 1 === 0 ? 0 : 1)} %) : ${formatEuro(calc.prixVenteTtc)}`,
      `Montant TVA : ${formatEuro(calc.montantTva)}`,
      `Marge commerciale unitaire HT : ${formatEuro(calc.margeUnitaireHt)}`,
      `Taux de marge : ${formatFrenchNumber(calc.tauxMargePct)} %`,
      `Taux de marque : ${formatFrenchNumber(calc.tauxMarquePct)} %`,
      `Coefficient multiplicateur HT : ${formatFrenchNumber(calc.coefHt, 3)} · TTC : ${formatFrenchNumber(calc.coefTtc, 3)}`,
      `Marge brute totale (${quantity} unité${quantity > 1 ? 's' : ''}) : ${formatEuro(calc.margeTotaleHt)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      // Ignore clipboard denial
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Indicateur Marge Commerciale 2027', 'Valeur'],
      [
        'Mode de calcul',
        mode === 'calcul-marge' ? 'Calculer marge & taux' : 'Fixer prix depuis objectif',
      ],
      ['Coût d’achat HT (€)', costHt.toFixed(2).replace('.', ',')],
      ['Prix de vente HT (€)', calc.prixVenteHt.toFixed(2).replace('.', ',')],
      ['Taux de TVA (%)', String(vatRate).replace('.', ',')],
      ['Montant TVA (€)', calc.montantTva.toFixed(2).replace('.', ',')],
      ['Prix de vente TTC (€)', calc.prixVenteTtc.toFixed(2).replace('.', ',')],
      ['Marge commerciale unitaire HT (€)', calc.margeUnitaireHt.toFixed(2).replace('.', ',')],
      ['Taux de marge (%)', calc.tauxMargePct.toFixed(2).replace('.', ',')],
      ['Taux de marque (%)', calc.tauxMarquePct.toFixed(2).replace('.', ',')],
      ['Coefficient multiplicateur HT', calc.coefHt.toFixed(3).replace('.', ',')],
      ['Coefficient multiplicateur TTC', calc.coefTtc.toFixed(3).replace('.', ',')],
      ['Quantité mensuelle estimée', String(quantity)],
      ['Chiffre d’affaires total HT (€)', calc.caTotalHt.toFixed(2).replace('.', ',')],
      ['Marge brute totale HT (€)', calc.margeTotaleHt.toFixed(2).replace('.', ',')],
    ];
    const csv = `\uFEFF${rows.map((r) => r.map((cell) => `"${cell}"`).join(';')).join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'simulation-marge-commerciale-2027.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Calculateur marge commerciale, taux de marque et coefficient multiplicateur 2027"
      className="space-y-6 pb-24 lg:pb-0"
    >
      {/* Top 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">
              {mode === 'fixer-prix' ? 'Prix de vente HT conseillé' : 'Marge commerciale HT'}
            </p>
            <p
              className={`mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                calc.isLossResale ? 'text-[#C9191E]' : 'text-[#002395]'
              }`}
            >
              {mode === 'fixer-prix'
                ? formatEuro(calc.prixVenteHt)
                : formatEuro(calc.margeUnitaireHt)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {mode === 'fixer-prix'
                ? `Soit ${formatEuro(calc.prixVenteTtc)} TTC`
                : quantity > 1
                  ? `${formatEuro(calc.margeTotaleHt)} sur ${quantity} unités`
                  : `Soit ${formatEuro(calc.prixVenteTtc)} TTC`}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Taux de marque</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatFrenchNumber(calc.tauxMarquePct)} %
            </p>
            <p className="mt-1 text-xs text-slate-500">Marge ÷ Prix de vente HT</p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Taux de marge</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatFrenchNumber(calc.tauxMargePct)} %
            </p>
            <p className="mt-1 text-xs text-slate-500">Marge ÷ Coût d’achat HT</p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Coefficient multiplicateur</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              × {formatFrenchNumber(calc.coefHt, 3)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              HT · × {formatFrenchNumber(calc.coefTtc, 3)} TTC
            </p>
          </div>
        </div>
      </div>

      {calc.isLossResale && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 px-4 py-3 text-xs text-[#C9191E]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Alerte revente à perte :</strong> votre prix de vente HT (
            {formatEuro(calc.prixVenteHt)}) est inférieur au coût d’achat HT (
            {formatEuro(costHt)}). La revente à perte est interdite en France par{' '}
            <strong>l’article L442-5 du Code de commerce</strong> (sauf exceptions légales).
          </p>
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Mode Tabs & Inputs */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div
              role="tablist"
              aria-label="Mode de calcul de marge"
              className="inline-flex p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'calcul-marge'}
                onClick={() => setMode('calcul-marge')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  mode === 'calcul-marge'
                    ? 'bg-white text-[#002395] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. Calculer ma marge &amp; taux
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'fixer-prix'}
                onClick={() => setMode('fixer-prix')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  mode === 'fixer-prix'
                    ? 'bg-white text-[#002395] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. Fixer mon prix de vente
              </button>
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

          {/* Coût d'achat HT */}
          <div className="space-y-1.5">
            <label htmlFor="marge-cost-ht" className="block text-xs font-semibold text-slate-700">
              Coût d’achat ou coût de revient unitaire HT (€)
            </label>
            <input
              data-clarity-mask="true"
              id="marge-cost-ht"
              type="text"
              inputMode="decimal"
              value={costInput}
              onChange={(e) =>
                handleDecimalChange(
                  e.target.value,
                  'Coût d’achat HT',
                  1000000,
                  '40',
                  setCostInput,
                  setCostHt,
                  setCostError,
                )
              }
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002395] focus:bg-white"
            />
            {costError && (
              <p className="text-[11px] text-[#C9191E]" role="alert">
                {costError}
              </p>
            )}
          </div>

          {mode === 'calcul-marge' ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="marge-sale-price"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Prix de vente unitaire (€)
                  </label>
                  <div className="inline-flex p-0.5 bg-slate-100 rounded-md text-[11px]">
                    {(['ht', 'ttc'] as const).map((basis) => (
                      <button
                        key={basis}
                        type="button"
                        onClick={() => setPriceBasis(basis)}
                        className={`px-2.5 py-1 rounded font-semibold uppercase cursor-pointer transition-colors ${
                          priceBasis === basis
                            ? 'bg-white text-[#002395] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {basis}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  data-clarity-mask="true"
                  id="marge-sale-price"
                  type="text"
                  inputMode="decimal"
                  value={saleInput}
                  onChange={(e) =>
                    handleDecimalChange(
                      e.target.value,
                      `Prix de vente ${priceBasis.toUpperCase()}`,
                      2000000,
                      '70',
                      setSaleInput,
                      setSalePrice,
                      setSaleError,
                    )
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002395] focus:bg-white"
                />
                {saleError && (
                  <p className="text-[11px] text-[#C9191E]" role="alert">
                    {saleError}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-700">
                  Objectif de rentabilité souhaité
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'taux-marge', label: 'Taux de marge (%)' },
                      { id: 'taux-marque', label: 'Taux de marque (%)' },
                      { id: 'coefficient', label: 'Coefficient HT' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTargetMetric(item.id)}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                        targetMetric === item.id
                          ? 'border-[#002395] bg-blue-50/70 text-[#002395] ring-1 ring-[#002395]/20'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="marge-target-val"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {targetMetric === 'taux-marge'
                    ? 'Taux de marge cible (%)'
                    : targetMetric === 'taux-marque'
                      ? 'Taux de marque cible (% — inférieur à 100 %)'
                      : 'Coefficient multiplicateur HT cible'}
                </label>
                <input
                  data-clarity-mask="true"
                  id="marge-target-val"
                  type="text"
                  inputMode="decimal"
                  value={targetInput}
                  onChange={(e) => handleTargetChange(e.target.value, targetMetric)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002395] focus:bg-white"
                />
                {targetError && (
                  <p className="text-[11px] text-[#C9191E]" role="alert">
                    {targetError}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Taux de TVA */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">
              Taux de TVA applicable (France)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {VAT_OPTIONS.map((opt) => (
                <button
                  key={opt.rate}
                  type="button"
                  onClick={() => setVatRate(opt.rate)}
                  className={`px-2.5 py-2 text-left rounded-lg border transition-all cursor-pointer ${
                    vatRate === opt.rate
                      ? 'border-[#002395] bg-blue-50/70 text-[#002395] ring-1 ring-[#002395]/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold font-mono">{opt.label}</div>
                  <div className="text-[10px] text-slate-500 leading-tight mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Quantité mensuelle estimée */}
          <div className="space-y-1.5">
            <label htmlFor="marge-quantity" className="block text-xs font-semibold text-slate-700">
              Quantité mensuelle estimée (optionnel)
            </label>
            <input
              data-clarity-mask="true"
              id="marge-quantity"
              type="text"
              inputMode="numeric"
              value={qtyInput}
              onChange={(e) => handleQuantityChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002395] focus:bg-white"
            />
            {qtyError && (
              <p className="text-[11px] text-[#C9191E]" role="alert">
                {qtyError}
              </p>
            )}
          </div>
        </div>

        {/* Right: Detailed Breakdown & Actions */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6 space-y-5">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              Synthèse commerciale &amp; fiscale HT / TTC
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Raisonnement comptable hors taxes (TVA collectée neutre)
            </p>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">Coût d’achat unitaire HT</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {formatEuro(costHt)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">
                Prix de vente unitaire HT {mode === 'fixer-prix' ? '(conseillé)' : ''}
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-[#002395]">
                {formatEuro(calc.prixVenteHt)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">
                TVA ({formatFrenchNumber(vatRate, vatRate % 1 === 0 ? 0 : 1)} %)
              </dt>
              <dd className="font-mono tabular-nums text-slate-700">
                + {formatEuro(calc.montantTva)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <dt className="font-medium text-slate-700">Prix de vente unitaire TTC</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {formatEuro(calc.prixVenteTtc)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="font-medium text-slate-700">Marge commerciale unitaire HT</dt>
              <dd
                className={`font-mono tabular-nums font-bold ${
                  calc.isLossResale ? 'text-[#C9191E]' : 'text-emerald-700'
                }`}
              >
                {formatEuro(calc.margeUnitaireHt)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">Taux de marge (Marge ÷ Coût HT)</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {formatFrenchNumber(calc.tauxMargePct)} %
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">Taux de marque (Marge ÷ Vente HT)</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                {formatFrenchNumber(calc.tauxMarquePct)} %
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">Coefficient multiplicateur HT / TTC</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900">
                × {formatFrenchNumber(calc.coefHt, 3)} / × {formatFrenchNumber(calc.coefTtc, 3)}
              </dd>
            </div>

            <div className="pt-3 border-t-2 border-slate-200 flex items-center justify-between gap-2">
              <dt className="text-sm font-bold text-slate-900">
                Marge brute totale ({quantity} unité{quantity > 1 ? 's' : ''})
              </dt>
              <dd
                className={`text-lg font-bold font-mono tabular-nums ${
                  calc.isLossResale ? 'text-[#C9191E]' : 'text-[#002395]'
                }`}
              >
                {formatEuro(calc.margeTotaleHt)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="text-xs text-slate-500">Chiffre d’affaires total HT</dt>
              <dd className="text-xs font-mono tabular-nums font-medium text-slate-700">
                {formatEuro(calc.caTotalHt)}
              </dd>
            </div>
          </dl>

          {vatRate === 0 && (
            <div className="rounded-lg border border-blue-200/80 bg-blue-50/70 px-3.5 py-2.5 text-xs text-slate-700">
              <strong>Mode Franchise / Micro-entreprise (0 % TVA) :</strong> pensez à déduire vos
              cotisations URSSAF (12,3 % en achat-revente BIC ou 21,2 % / 25,6 % en prestations) de
              votre chiffre d’affaires pour obtenir votre marge nette réelle.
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

      <PartnerCallout enabled={MARGE_PARTNER_CALLOUT_ENABLED}>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-slate-900">
            Facturation &amp; comptabilité pour indépendants et dirigeants
          </p>
          <p className="text-xs text-slate-600">
            Suivez vos marges, devis, factures électroniques 2026–2027 et déclarations CA3 de TVA
            dans un outil adapté à votre statut.
          </p>
        </div>
      </PartnerCallout>

      {/* Sources officielles */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
          Sources officielles &amp; références comptables (2027)
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Définitions comptables du taux de marque et de marge, seuil d’interdiction de revente à
          perte (art. L442-5 du Code de commerce) et réforme TVA au 1er janvier 2027 :
        </p>
        <ul className="space-y-1.5 text-xs">
          <li>
            <a
              href="https://bpifrance-creation.fr/taux-marque"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#002395] hover:underline"
            >
              <span>Bpifrance Création — Définition taux de marque &amp; marge</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
            </a>
          </li>
          <li>
            <a
              href="https://entreprendre.service-public.gouv.fr/actualites/A19171"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#002395] hover:underline"
            >
              <span>Service-Public Entreprendre — TVA au 1er janvier 2027</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </div>

      <MobileStickyResult
        label="Marge & taux de marque"
        value={`${formatEuro(calc.margeUnitaireHt)} · ${formatFrenchNumber(calc.tauxMarquePct, 1)} %`}
      />
    </section>
  );
}

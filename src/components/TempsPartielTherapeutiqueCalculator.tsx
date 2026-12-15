import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  HeartPulse,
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

type TptStatut = 'non-cadre' | 'cadre' | 'public';
type MonthDaysOption = 28 | 30 | 31;

const STORAGE_KEY = 'baremepaie_tpt_v1';
const SMIC_2026 = 1867.02;
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;
const PLAFOND_14_SMIC_2026 = roundCents(SMIC_2026 * 1.4); // 2 613,83 €
const CSG_CRDS_RATE = 0.067;

const STATUT_CONFIG: Record<TptStatut, { label: string; chargesPct: number }> = {
  'non-cadre': { label: 'Non-cadre (~22%)', chargesPct: 22 },
  cadre: { label: 'Cadre (~25%)', chargesPct: 25 },
  public: { label: 'Public (~15%)', chargesPct: 15 },
};

const GROSS_PRESETS = [
  { label: 'SMIC (1 867,02 €)', value: SMIC_2026 },
  { label: 'Plafond 1,4 SMIC (2 613,83 €)', value: PLAFOND_14_SMIC_2026 },
  { label: '3 200 €', value: 3200 },
  { label: '4 000 €', value: 4000 },
] as const;

const TPT_PCT_PRESETS = [50, 60, 70, 80] as const;

interface StoredTpt {
  fullTimeGross: number;
  statut: TptStatut;
  tptPct: number;
  daysInMonth: MonthDaysOption;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');

export function TempsPartielTherapeutiqueCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredTpt>(STORAGE_KEY);
    return {
      fullTimeGross: readFiniteNumber(saved?.fullTimeGross, 2600, 500, 20000),
      statut: readOneOf<TptStatut>(saved?.statut, ['non-cadre', 'cadre', 'public'], 'non-cadre'),
      tptPct: readIntInRange(saved?.tptPct, 50, 20, 90),
      daysInMonth: readOneOf<MonthDaysOption>(saved?.daysInMonth, [28, 30, 31], 30),
    };
  }, []);

  const [fullTimeGross, setFullTimeGross] = useState<number>(initial.fullTimeGross);
  const [grossInput, setGrossInput] = useState<string>(() => formatInputNum(initial.fullTimeGross));
  const [grossError, setGrossError] = useState<string | null>(null);

  const [statut, setStatut] = useState<TptStatut>(initial.statut);
  const [tptPct, setTptPct] = useState<number>(initial.tptPct);
  const [daysInMonth, setDaysInMonth] = useState<MonthDaysOption>(initial.daysInMonth);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredTpt>(STORAGE_KEY, {
      fullTimeGross,
      statut,
      tptPct,
      daysInMonth,
    });
  }, [fullTimeGross, statut, tptPct, daysInMonth]);

  const calc = useMemo(() => {
    const chargesPct = STATUT_CONFIG[statut].chargesPct;
    const netRatio = Math.max(0.05, 1 - chargesPct / 100);

    const normalNet = roundCents(fullTimeGross * netRatio);
    const tptBrut = roundCents(fullTimeGross * (tptPct / 100));
    const tptNet = roundCents(tptBrut * netRatio);

    const perteBrute = roundCents(Math.max(0, fullTimeGross - tptBrut));
    const cappedGross = Math.min(fullTimeGross, PLAFOND_14_SMIC_2026);
    const isSmicCapped = fullTimeGross > PLAFOND_14_SMIC_2026;

    const ijssBrutJourMax = roundCents(((cappedGross * 3) / 91.25) * 0.5);
    const ijssBrutMensuelleMax = roundCents(ijssBrutJourMax * daysInMonth);
    const isEcrete = perteBrute < ijssBrutMensuelleMax;

    const ijssBrutVersee = roundCents(Math.min(perteBrute, ijssBrutMensuelleMax));
    const ijssNetVersee = roundCents(ijssBrutVersee * (1 - CSG_CRDS_RATE));

    const totalNetTpt = roundCents(tptNet + ijssNetVersee);
    const diffVsNormalNet = roundCents(totalNetTpt - normalNet);
    const maintientPct = normalNet > 0 ? roundCents((totalNetTpt / normalNet) * 100) : 0;

    const employerBarPct = totalNetTpt > 0 ? (tptNet / totalNetTpt) * 100 : 0;
    const ijssBarPct = Math.max(0, 100 - employerBarPct);

    return {
      chargesPct,
      normalNet,
      tptBrut,
      tptNet,
      perteBrute,
      cappedGross,
      isSmicCapped,
      ijssBrutJourMax,
      ijssBrutMensuelleMax,
      isEcrete,
      ijssBrutVersee,
      ijssNetVersee,
      totalNetTpt,
      diffVsNormalNet,
      maintientPct,
      employerBarPct,
      ijssBarPct,
    };
  }, [fullTimeGross, statut, tptPct, daysInMonth]);

  const handleCopySummary = async () => {
    const lines = [
      `Simulation Temps Partiel Thérapeutique (BarèmePaie 2026 — ${STATUT_CONFIG[statut].label})`,
      `Salaire habituel temps plein : ${formatEuro(fullTimeGross)} brut (${formatEuro(calc.normalNet)} net)`,
      `Quotité TPT travaillée : ${tptPct}% · Mois de ${daysInMonth} jours calendaires`,
      `---`,
      `Salaire employeur (${tptPct}%) : ${formatEuro(calc.tptBrut)} brut → ${formatEuro(calc.tptNet)} net`,
      `IJSS CPAM (plafond 1,4 SMIC = ${formatEuro(PLAFOND_14_SMIC_2026)}) : ${formatEuro(calc.ijssBrutVersee)} brut → ${formatEuro(calc.ijssNetVersee)} net`,
      `=> Revenu net total estimé (TPT + IJSS) : ${formatEuro(calc.totalNetTpt)} / mois (${formatFrenchNumber(calc.maintientPct, 1)}% du net habituel)`,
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
    setFullTimeGross(2600);
    setGrossInput('2600');
    setGrossError(null);
    setStatut('non-cadre');
    setTptPct(50);
    setDaysInMonth(30);
    setCopiedSummary(false);
  };

  return (
    <section
      aria-label="Simulateur Temps Partiel Thérapeutique et IJSS 2026"
      className="space-y-6 pb-24 lg:pb-0"
    >
      {/* Top 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Revenu net total (TPT + IJSS)</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-[#002395] font-mono tabular-nums">
              {formatEuro(calc.totalNetTpt)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatFrenchNumber(calc.maintientPct, 1)}% du net habituel (avant PAS)
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Salaire net employeur ({tptPct}%)</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(calc.tptNet)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatEuro(calc.tptBrut)} brut (-{calc.chargesPct}%)
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">IJSS nettes CPAM ({daysInMonth} j)</p>
            <p className="mt-1.5 text-xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatEuro(calc.ijssNetVersee)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatEuro(calc.ijssBrutJourMax)} brut/j max
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs font-medium text-slate-500">Écart vs net temps plein</p>
            <p
              className={`mt-1.5 text-xl sm:text-3xl font-bold font-mono tabular-nums ${
                calc.diffVsNormalNet < 0 ? 'text-[#C9191E]' : 'text-emerald-700'
              }`}
            >
              {calc.diffVsNormalNet >= 0 ? '+' : ''}
              {formatEuro(calc.diffVsNormalNet)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Net temps plein : {formatEuro(calc.normalNet)}
            </p>
          </div>
        </div>

        {/* Employer vs CPAM Bar */}
        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-[#002395] transition-all duration-200"
              style={{ width: `${calc.employerBarPct}%` }}
            />
            <div
              className="h-full bg-emerald-600 transition-all duration-200"
              style={{ width: `${calc.ijssBarPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#002395]" aria-hidden="true" />
              Employeur ({Math.round(calc.employerBarPct)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
              CPAM IJSS ({Math.round(calc.ijssBarPct)}%)
            </span>
          </div>
        </div>
      </div>

      {(calc.isSmicCapped || calc.isEcrete) && (
        <div
          role="status"
          className="rounded-xl bg-amber-50/90 border border-amber-200 px-4 py-3 space-y-1 text-xs font-medium text-amber-900"
        >
          {calc.isSmicCapped && (
            <p className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                Votre salaire dépasse le plafond CPAM de 1,4 SMIC 2026 ({formatEuro(PLAFOND_14_SMIC_2026)}
                /mois) : l&apos;IJSS maladie maximale est plafonnée à 42,97 € brut/jour (hors
                complément de prévoyance d&apos;entreprise).
              </span>
            </p>
          )}
          {calc.isEcrete && (
            <p className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                Règle de non-cumul (Art. L323-3 CSS) : la perte de salaire brute ({formatEuro(calc.perteBrute)}
                ) étant inférieure au plafond mensuel d&apos;IJSS ({formatEuro(calc.ijssBrutMensuelleMax)}
                ), la CPAM écrête l&apos;IJSS brute à {formatEuro(calc.ijssBrutVersee)} pour ne pas
                dépasser votre salaire initial.
              </span>
            </p>
          )}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Inputs (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-[#002395]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Paramètres du temps partiel thérapeutique
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500">Art. L323-3 CSS</span>
          </div>

          <div className="p-5 space-y-5">
            {/* Full-Time Gross Salary */}
            <div>
              <label htmlFor="tpt-gross" className="block text-xs font-medium text-slate-600 mb-1.5">
                Salaire brut mensuel habituel (temps plein, avant TPT)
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
                  id="tpt-gross"
                  type="text"
                  inputMode="decimal"
                  value={grossInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setGrossInput(raw);
                    const check = validateDecimalRange(raw, 500, 20000, 'Salaire brut habituel', '2600');
                    if (!check.valid || check.value === undefined) {
                      setGrossError(check.error || 'Montant invalide.');
                      return;
                    }
                    setGrossError(null);
                    setFullTimeGross(check.value);
                  }}
                  aria-invalid={Boolean(grossError)}
                  className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                />
                <span className="text-xs text-slate-500 ml-1.5 whitespace-nowrap shrink-0">€ brut</span>
              </div>
              {grossError && (
                <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{grossError}</span>
                </p>
              )}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {GROSS_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setFullTimeGross(preset.value);
                      setGrossInput(formatInputNum(preset.value));
                      setGrossError(null);
                    }}
                    className={`px-2.5 py-1 text-[11px] font-mono rounded-md border transition-colors cursor-pointer ${
                      Math.abs(fullTimeGross - preset.value) < 0.01
                        ? 'bg-blue-50 border-[#002395] text-[#002395] font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-[#002395]/40'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Statut + Month Days */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-slate-600 mb-1.5">
                  Statut (cotisations salariales)
                </p>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(Object.keys(STATUT_CONFIG) as TptStatut[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStatut(key)}
                      className={`px-2 py-1.5 text-[11px] rounded-md transition-all cursor-pointer ${
                        statut === key
                          ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                          : 'text-slate-600 hover:text-[#002395]'
                      }`}
                    >
                      {STATUT_CONFIG[key].label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-600 mb-1.5">
                  Jours calendaires du mois (CPAM)
                </p>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {([28, 30, 31] as const).map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setDaysInMonth(days)}
                      className={`px-2 py-1.5 text-xs font-mono rounded-md transition-all cursor-pointer ${
                        daysInMonth === days
                          ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                          : 'text-slate-600 hover:text-[#002395]'
                      }`}
                    >
                      {days} j
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quotité TPT */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="tpt-pct" className="font-medium text-slate-700">
                  Quotité travaillée en temps partiel thérapeutique
                </label>
                <span className="font-mono font-bold text-[#002395] tabular-nums">
                  {tptPct}% travaillé ({100 - tptPct}% arrêté)
                </span>
              </div>
              <input
                data-clarity-mask="true"
                id="tpt-pct"
                type="range"
                min={20}
                max={90}
                step={5}
                value={tptPct}
                onChange={(e) => {
                  const check = validateIntRange(e.target.value, 20, 90, 'Quotité TPT');
                  if (check.valid && check.value !== undefined) {
                    setTptPct(check.value);
                  }
                }}
                className="w-full accent-[#002395] cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {TPT_PCT_PRESETS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setTptPct(pct)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                      tptPct === pct
                        ? 'bg-blue-50 border-[#002395] text-[#002395] font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-[#002395]/40'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Plafond IJSS maladie 2026 : 1,4 SMIC ({formatEuro(PLAFOND_14_SMIC_2026)}/mois).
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
                    <span>Copier la simulation</span>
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

        {/* Right: Detailed Breakdown Ledger (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Détail Employeur + CPAM (2026)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cumul limité au salaire brut initial (sans complément prévoyance).
            </p>
          </div>

          <div className="p-5 space-y-2.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between gap-2 text-slate-600">
              <span className="font-sans">Salaire employeur brut ({tptPct}%)</span>
              <span className="font-semibold text-slate-900">{formatEuro(calc.tptBrut)}</span>
            </div>
            <div className="flex justify-between gap-2 text-slate-600">
              <span className="font-sans">Salaire net employeur (-{calc.chargesPct}%)</span>
              <span className="font-semibold text-slate-900">{formatEuro(calc.tptNet)}</span>
            </div>
            <div className="flex justify-between gap-2 text-slate-600">
              <span className="font-sans">Perte de salaire brute à compenser</span>
              <span>{formatEuro(calc.perteBrute)}</span>
            </div>
            <div className="flex justify-between gap-2 text-slate-600">
              <span className="font-sans">IJSS brute plafonnée (50% SJB)</span>
              <span>{formatEuro(calc.ijssBrutJourMax)} / j</span>
            </div>
            <div className="flex justify-between gap-2 text-slate-600">
              <span className="font-sans">IJSS brute versée ({daysInMonth} j)</span>
              <span>{formatEuro(calc.ijssBrutVersee)}</span>
            </div>
            <div className="flex justify-between gap-2 text-[#C9191E]">
              <span className="font-sans">CSG / CRDS sur IJSS (6,7%)</span>
              <span>- {formatEuro(roundCents(calc.ijssBrutVersee - calc.ijssNetVersee))}</span>
            </div>
            <div className="flex justify-between gap-2 text-emerald-700 font-semibold">
              <span className="font-sans">IJSS nettes CPAM</span>
              <span>+ {formatEuro(calc.ijssNetVersee)}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between gap-2 text-sm font-bold text-[#002395]">
              <span className="font-sans text-slate-900">Net total perçu / mois</span>
              <span>{formatEuro(calc.totalNetTpt)}</span>
            </div>
          </div>

          <div className="p-5 text-[11px] text-slate-500 leading-relaxed space-y-1.5">
            <p>
              <strong className="text-slate-700">Prévoyance &amp; subrogation :</strong> si votre
              entreprise dispose d&apos;un contrat de prévoyance ou d&apos;un maintien conventionnel,
              celui-ci complète souvent la différence entre les IJSS plafonnées à 1,4 SMIC et votre
              salaire habituel.
            </p>
            <p>
              <strong className="text-slate-700">Congés payés &amp; ancienneté :</strong> pendant un
              TPT, vous conservez l&apos;acquisition intégrale de vos congés payés et de votre
              ancienneté.
            </p>
          </div>
        </div>
      </div>

      <MobileStickyResult
        label={`Net total TPT (${tptPct}%)`}
        value={`${formatEuro(calc.totalNetTpt)} / mois`}
      />
    </section>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Briefcase, Check, Copy } from 'lucide-react';
import {
  loadStoredJson,
  readFiniteNumber,
  saveStoredJson,
} from '../utils/storage';
import { formatEuro, formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange } from '../utils/validation';

const STORAGE_KEY = 'chronopaie_interim_v1';

interface StoredInterim {
  hourlyRate: number;
  normalHours: number;
  hours25: number;
  hours50: number;
  primes: number;
  includeIfm: boolean;
  chargesPct: number;
  pasPct: number;
}

const formatInputNum = (val: number): string => String(val).replace('.', ',');
const roundCents = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

export function InterimSalaryCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredInterim>(STORAGE_KEY);
    return {
      hourlyRate: readFiniteNumber(saved?.hourlyRate, 12.31, 1, 500),
      normalHours: readFiniteNumber(saved?.normalHours, 151.67, 0, 2000),
      hours25: readFiniteNumber(saved?.hours25, 0, 0, 500),
      hours50: readFiniteNumber(saved?.hours50, 0, 0, 500),
      primes: readFiniteNumber(saved?.primes, 0, 0, 50000),
      includeIfm: typeof saved?.includeIfm === 'boolean' ? saved.includeIfm : true,
      chargesPct: readFiniteNumber(saved?.chargesPct, 22, 0, 60),
      pasPct: readFiniteNumber(saved?.pasPct, 0, 0, 45),
    };
  }, []);

  const [hourlyRate, setHourlyRate] = useState<number>(initial.hourlyRate);
  const [rateInput, setRateInput] = useState<string>(() => formatInputNum(initial.hourlyRate));
  const [rateError, setRateError] = useState<string | null>(null);

  const [normalHours, setNormalHours] = useState<number>(initial.normalHours);
  const [normalInput, setNormalInput] = useState<string>(() => formatInputNum(initial.normalHours));
  const [normalError, setNormalError] = useState<string | null>(null);

  const [hours25, setHours25] = useState<number>(initial.hours25);
  const [h25Input, setH25Input] = useState<string>(() => formatInputNum(initial.hours25));
  const [h25Error, setH25Error] = useState<string | null>(null);

  const [hours50, setHours50] = useState<number>(initial.hours50);
  const [h50Input, setH50Input] = useState<string>(() => formatInputNum(initial.hours50));
  const [h50Error, setH50Error] = useState<string | null>(null);

  const [primes, setPrimes] = useState<number>(initial.primes);
  const [primesInput, setPrimesInput] = useState<string>(() => formatInputNum(initial.primes));
  const [primesError, setPrimesError] = useState<string | null>(null);

  const [includeIfm, setIncludeIfm] = useState<boolean>(initial.includeIfm);

  const [chargesPct, setChargesPct] = useState<number>(initial.chargesPct);
  const [chargesInput, setChargesInput] = useState<string>(() => formatInputNum(initial.chargesPct));
  const [chargesError, setChargesError] = useState<string | null>(null);

  const [pasPct, setPasPct] = useState<number>(initial.pasPct);
  const [pasInput, setPasInput] = useState<string>(() => formatInputNum(initial.pasPct));
  const [pasError, setPasError] = useState<string | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveStoredJson<StoredInterim>(STORAGE_KEY, {
      hourlyRate,
      normalHours,
      hours25,
      hours50,
      primes,
      includeIfm,
      chargesPct,
      pasPct,
    });
  }, [hourlyRate, normalHours, hours25, hours50, primes, includeIfm, chargesPct, pasPct]);

  // Exact French intérim cascade math (Art. L1251-32 & L1251-19):
  // IFM = 10% of base gross
  // ICP = 10% of (base gross + IFM) = 11% of base gross when IFM applies -> exact +21%!
  const normalPay = roundCents(normalHours * hourlyRate);
  const hs25Pay = roundCents(hours25 * hourlyRate * 1.25);
  const hs50Pay = roundCents(hours50 * hourlyRate * 1.5);
  const baseBrut = roundCents(normalPay + hs25Pay + hs50Pay + primes);

  const ifmAmount = includeIfm ? roundCents(baseBrut * 0.1) : 0;
  const icpAmount = roundCents((baseBrut + ifmAmount) * 0.1);
  const totalIndemnites = roundCents(ifmAmount + icpAmount);
  const totalBrut = roundCents(baseBrut + totalIndemnites);

  const netBeforePas = roundCents(totalBrut * Math.max(0, 1 - chargesPct / 100));
  const netAfterPas = roundCents(netBeforePas * Math.max(0, 1 - pasPct / 100));

  const totalHours = roundCents(normalHours + hours25 + hours50);
  const allInHourlyBrut = totalHours > 0 ? roundCents(totalBrut / totalHours) : 0;
  const allInHourlyNet = totalHours > 0 ? roundCents(netAfterPas / totalHours) : 0;

  const basePctBar = totalBrut > 0 ? (baseBrut / totalBrut) * 100 : 0;
  const ifmPctBar = totalBrut > 0 ? (ifmAmount / totalBrut) * 100 : 0;
  const icpPctBar = Math.max(0, 100 - basePctBar - ifmPctBar);

  const handleCopySummary = async () => {
    const lines = [
      `Simulation Salaire Intérim (France — IFM + ICP en cascade)`,
      `Heures : ${formatFrenchNumber(totalHours)} h · Taux horaire : ${formatEuro(hourlyRate)}/h`,
      `Salaire brut de base : ${formatEuro(baseBrut)}`,
      `IFM (10%) : ${formatEuro(ifmAmount)}${includeIfm ? '' : ' (exclue)'}`,
      `ICP (10% sur brut + IFM) : ${formatEuro(icpAmount)}`,
      `=> Total Brut Intérim : ${formatEuro(totalBrut)} (${formatEuro(allInHourlyBrut)}/h tout compris)`,
      `=> Net estimé (-${formatFrenchNumber(chargesPct, 1)}% charges) : ${formatEuro(netAfterPas)}`,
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
    <section aria-label="Calculateur salaire intérim avec IFM 10% et ICP 10%" className="space-y-6">
      {/* Top 4-column Summary Strip */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Salaire net intérimaire estimé</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#002395] font-mono tabular-nums">
              {formatEuro(netAfterPas)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Soit {formatEuro(allInHourlyNet)} net / h tout compris
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Brut total (avec primes fin mission)</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
              {formatEuro(totalBrut)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              {formatEuro(allInHourlyBrut)} brut / h · {includeIfm ? '+21%' : '+10%'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">IFM (Prime de précarité 10%)</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-emerald-700 font-mono tabular-nums">
              {formatEuro(ifmAmount)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {includeIfm ? '10% du brut de base (Art. L1251-32)' : 'Désactivée (ex: embauche CDI)'}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">ICP (Congés payés 10% cascade)</p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#C9191E] font-mono tabular-nums">
              {formatEuro(icpAmount)}
            </p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              10% de (brut + IFM) = {includeIfm ? '11%' : '10%'} base
            </p>
          </div>
        </div>

        {/* Tricolore Cascade Bar */}
        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden flex">
            <div className="h-full bg-[#002395] transition-all duration-200" style={{ width: `${basePctBar}%` }} />
            <div className="h-full bg-blue-400 transition-all duration-200" style={{ width: `${ifmPctBar}%` }} />
            <div className="h-full bg-[#ED2939] transition-all duration-200" style={{ width: `${icpPctBar}%` }} />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#002395]" aria-hidden="true" />
              Brut base ({Math.round(basePctBar)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-400" aria-hidden="true" />
              IFM ({Math.round(ifmPctBar)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#ED2939]" aria-hidden="true" />
              ICP ({Math.round(icpPctBar)}%)
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Mission Hours & Rate (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#002395]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Heures de mission &amp; taux horaire brut
              </h2>
            </div>

            <div className="no-print flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setHourlyRate(12.31);
                  setRateInput('12,31');
                  setRateError(null);
                  setNormalHours(151.67);
                  setNormalInput('151,67');
                  setNormalError(null);
                }}
                className="px-2.5 py-1 text-xs font-medium text-[#002395] bg-blue-50/70 border border-[#002395]/20 hover:bg-blue-100/70 rounded-md transition-colors cursor-pointer"
              >
                1 mois (151,67h SMIC)
              </button>
              <button
                type="button"
                onClick={() => {
                  setNormalHours(35);
                  setNormalInput('35');
                  setNormalError(null);
                }}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395]/40 hover:text-[#002395] rounded-md transition-colors cursor-pointer"
              >
                1 sem. (35h)
              </button>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="int-rate" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Taux horaire brut (€/h — SMIC 2026 : 12,31 €)
                </label>
                <div
                  className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                    rateError
                      ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                      : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                  }`}
                >
                  <input
                    id="int-rate"
                    type="text"
                    inputMode="decimal"
                    value={rateInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setRateInput(raw);
                      const check = validateDecimalRange(raw, 1, 500, 'Taux horaire', '12,31');
                      if (!check.valid || check.value === undefined) {
                        setRateError(check.error || 'Taux invalide.');
                        return;
                      }
                      setRateError(null);
                      setHourlyRate(check.value);
                    }}
                    aria-invalid={Boolean(rateError)}
                    className="w-full text-sm font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-1.5">€/h</span>
                </div>
                {rateError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{rateError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="int-normal" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Heures normales travaillées (base 100)
                </label>
                <input
                  id="int-normal"
                  type="text"
                  inputMode="decimal"
                  value={normalInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setNormalInput(raw);
                    const check = validateDecimalRange(raw, 0, 2000, 'Heures normales', '151,67');
                    if (!check.valid || check.value === undefined) {
                      setNormalError(check.error || 'Durée invalide.');
                      return;
                    }
                    setNormalError(null);
                    setNormalHours(check.value);
                  }}
                  aria-invalid={Boolean(normalError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    normalError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {normalError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{normalError}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="int-h25" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Heures supplémentaires +25%
                </label>
                <input
                  id="int-h25"
                  type="text"
                  inputMode="decimal"
                  value={h25Input}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setH25Input(raw);
                    const check = validateDecimalRange(raw, 0, 500, 'Heures sup +25%', '4');
                    if (!check.valid || check.value === undefined) {
                      setH25Error(check.error || 'Durée invalide.');
                      return;
                    }
                    setH25Error(null);
                    setHours25(check.value);
                  }}
                  aria-invalid={Boolean(h25Error)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    h25Error
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {h25Error && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{h25Error}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="int-h50" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Heures supplémentaires +50%
                </label>
                <input
                  id="int-h50"
                  type="text"
                  inputMode="decimal"
                  value={h50Input}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setH50Input(raw);
                    const check = validateDecimalRange(raw, 0, 500, 'Heures sup +50%', '0');
                    if (!check.valid || check.value === undefined) {
                      setH50Error(check.error || 'Durée invalide.');
                      return;
                    }
                    setH50Error(null);
                    setHours50(check.value);
                  }}
                  aria-invalid={Boolean(h50Error)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    h50Error
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {h50Error && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{h50Error}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="int-primes" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Primes soumises à IFM/ICP (€ brut)
                </label>
                <input
                  id="int-primes"
                  type="text"
                  inputMode="decimal"
                  value={primesInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setPrimesInput(raw);
                    const check = validateDecimalRange(raw, 0, 50000, 'Primes', '0');
                    if (!check.valid || check.value === undefined) {
                      setPrimesError(check.error || 'Montant invalide.');
                      return;
                    }
                    setPrimesError(null);
                    setPrimes(check.value);
                  }}
                  aria-invalid={Boolean(primesError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg focus:outline-none focus:ring-2 ${
                    primesError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
                {primesError && (
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{primesError}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="int-charges" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Charges (%)
                  </label>
                  <input
                    id="int-charges"
                    type="text"
                    inputMode="decimal"
                    value={chargesInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setChargesInput(raw);
                      const check = validateDecimalRange(raw, 0, 60, 'Taux de charges', '22');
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
                </div>
                <div>
                  <label htmlFor="int-pas" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Impôt PAS (%)
                  </label>
                  <input
                    id="int-pas"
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
                </div>
              </div>
            </div>

            {(chargesError || pasError) && (
              <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{chargesError || pasError}</span>
              </p>
            )}

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={includeIfm}
                onChange={(e) => setIncludeIfm(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-[#002395] focus:ring-[#002395]"
              />
              <span>Inclure l&apos;IFM (+10% — décocher si embauche immédiate en CDI ou rupture salarié)</span>
            </label>
          </div>

          <div className="px-5 py-3.5 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Règle légale en cascade : l&apos;ICP s&apos;applique sur <span className="font-mono text-slate-900">Brut + IFM</span> (+21%).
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
                  <span>Copier la fiche</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Detailed Payslip Simulation (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Détail bulletin de paie intérim
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Décomposition exacte avant et après cotisations salariales.
            </p>
          </div>

          <div className="p-5 space-y-2.5 text-xs font-mono tabular-nums">
            <div className="flex justify-between text-slate-600">
              <span className="font-sans">Heures normales ({formatFrenchNumber(normalHours)} h)</span>
              <span>{formatEuro(normalPay)}</span>
            </div>
            {hours25 > 0 && (
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Heures sup +25% ({formatFrenchNumber(hours25)} h)</span>
                <span>{formatEuro(hs25Pay)}</span>
              </div>
            )}
            {hours50 > 0 && (
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Heures sup +50% ({formatFrenchNumber(hours50)} h)</span>
                <span>{formatEuro(hs50Pay)}</span>
              </div>
            )}
            {primes > 0 && (
              <div className="flex justify-between text-slate-600">
                <span className="font-sans">Primes soumises</span>
                <span>{formatEuro(primes)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-100 flex justify-between font-semibold text-slate-900">
              <span className="font-sans">Salaire brut de base</span>
              <span>{formatEuro(baseBrut)}</span>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span className="font-sans">+ IFM (10% du brut de base)</span>
              <span>+ {formatEuro(ifmAmount)}</span>
            </div>
            <div className="flex justify-between text-[#002395]">
              <span className="font-sans">+ ICP (10% sur brut + IFM)</span>
              <span>+ {formatEuro(icpAmount)}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-900">
              <span className="font-sans">Total brut intérimaire</span>
              <span>{formatEuro(totalBrut)}</span>
            </div>
            <div className="flex justify-between text-[#C9191E]">
              <span className="font-sans">Cotisations salariales (~{formatFrenchNumber(chargesPct, 1)}%)</span>
              <span>- {formatEuro(roundCents(totalBrut - netBeforePas))}</span>
            </div>
            {pasPct > 0 && (
              <div className="flex justify-between text-[#C9191E]">
                <span className="font-sans">Prélèvement à la source ({formatFrenchNumber(pasPct, 1)}%)</span>
                <span>- {formatEuro(roundCents(netBeforePas - netAfterPas))}</span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-[#002395]">
              <span className="font-sans text-slate-900">Net estimé à percevoir</span>
              <span>{formatEuro(netAfterPas)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

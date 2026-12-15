import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRightLeft, Check, Copy } from 'lucide-react';
import { loadStoredJson, readIntInRange, saveStoredJson } from '../utils/storage';
import { formatFrenchNumber } from '../utils/timeMath';
import { validateDecimalRange, validateIntRange } from '../utils/validation';

const STORAGE_KEY = 'chronopaie_centiemes_v1';

interface StoredCentiemes {
  hours: number;
  minutes: number;
}

const QUICK_TABLE_MINUTES = [
  5, 10, 12, 15, 18, 20, 24, 25, 30, 35, 36, 40, 42, 45, 48, 50, 54, 55, 60,
];

export function CentiemesConverter() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredCentiemes>(STORAGE_KEY);
    const hours = readIntInRange(saved?.hours, 7, 0, 999);
    const minutes = readIntInRange(saved?.minutes, 45, 0, 59);
    const dec = Math.round(((hours * 60 + minutes) / 60) * 100) / 100;
    return { hours, minutes, decimalStr: formatFrenchNumber(dec) };
  }, []);

  const [hours, setHours] = useState<number>(initial.hours);
  const [minutes, setMinutes] = useState<number>(initial.minutes);
  const [hoursInput, setHoursInput] = useState<string>(() => String(initial.hours));
  const [minutesInput, setMinutesInput] = useState<string>(() => String(initial.minutes));
  const [decimalInput, setDecimalInput] = useState<string>(initial.decimalStr);

  const [hoursError, setHoursError] = useState<string | null>(null);
  const [minutesError, setMinutesError] = useState<string | null>(null);
  const [decimalError, setDecimalError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'dec' | 'hhmm' | null>(null);

  useEffect(() => {
    saveStoredJson<StoredCentiemes>(STORAGE_KEY, { hours, minutes });
  }, [hours, minutes]);

  const totalMinutes = Math.max(0, hours) * 60 + Math.max(0, minutes);
  const computedDecimal = Math.round((totalMinutes / 60) * 100) / 100;

  const parsedDecimal = Number(decimalInput.replace(',', '.'));
  const validDecimal = !decimalError && Number.isFinite(parsedDecimal) && parsedDecimal >= 0
    ? parsedDecimal
    : computedDecimal;
  const reverseExactMinutes = validDecimal * 60;
  const reverseTotalMinutes = Math.round(reverseExactMinutes);
  const reverseIsExact = Math.abs(reverseExactMinutes - reverseTotalMinutes) < 1e-6;
  const reverseHours = Math.floor(reverseTotalMinutes / 60);
  const reverseMins = reverseTotalMinutes % 60;

  const applyHoursMinutes = (newH: number, newM: number) => {
    const combinedMinutes = Math.min(999 * 60 + 59, Math.max(0, newH * 60 + newM));
    const safeH = Math.floor(combinedMinutes / 60);
    const safeM = combinedMinutes % 60;
    setHours(safeH);
    setMinutes(safeM);
    setHoursInput(String(safeH));
    setMinutesInput(String(safeM));
    setHoursError(null);
    setMinutesError(null);
    setDecimalError(null);
    const dec = Math.round((combinedMinutes / 60) * 100) / 100;
    setDecimalInput(formatFrenchNumber(dec));
  };

  const handleHoursInputChange = (raw: string) => {
    setHoursInput(raw);
    const hCheck = validateIntRange(raw, 0, 999, 'Heures');
    if (!hCheck.valid || hCheck.value === undefined) {
      setHoursError(hCheck.error || 'Heures invalides.');
      return;
    }
    setHoursError(null);
    const mCheck = validateIntRange(minutesInput, 0, 999, 'Minutes');
    if (!mCheck.valid || mCheck.value === undefined) {
      return;
    }
    const combinedMinutes = Math.min(999 * 60 + 59, hCheck.value * 60 + mCheck.value);
    setHours(Math.floor(combinedMinutes / 60));
    setMinutes(combinedMinutes % 60);
    setDecimalError(null);
    setDecimalInput(formatFrenchNumber(Math.round((combinedMinutes / 60) * 100) / 100));
  };

  const handleMinutesInputChange = (raw: string) => {
    setMinutesInput(raw);
    const mCheck = validateIntRange(raw, 0, 999, 'Minutes');
    if (!mCheck.valid || mCheck.value === undefined) {
      setMinutesError(mCheck.error || 'Minutes invalides.');
      return;
    }
    setMinutesError(null);
    const hCheck = validateIntRange(hoursInput, 0, 999, 'Heures');
    if (!hCheck.valid || hCheck.value === undefined) {
      return;
    }
    const combinedMinutes = Math.min(999 * 60 + 59, hCheck.value * 60 + mCheck.value);
    const safeH = Math.floor(combinedMinutes / 60);
    const safeM = combinedMinutes % 60;
    setHours(safeH);
    setMinutes(safeM);
    if (mCheck.value >= 60) {
      setHoursInput(String(safeH));
      setMinutesInput(String(safeM));
    }
    setDecimalError(null);
    setDecimalInput(formatFrenchNumber(Math.round((combinedMinutes / 60) * 100) / 100));
  };

  const handleDecimalInputChange = (val: string) => {
    setDecimalInput(val);
    const check = validateDecimalRange(val, 0, 999.99, 'Format centièmes', '7,75');
    if (!check.valid || check.value === undefined) {
      setDecimalError(check.error || 'Format centièmes invalide.');
      return;
    }
    setDecimalError(null);
    setHoursError(null);
    setMinutesError(null);
    const mins = Math.round(check.value * 60);
    const safeH = Math.floor(mins / 60);
    const safeM = mins % 60;
    setHours(safeH);
    setMinutes(safeM);
    setHoursInput(String(safeH));
    setMinutesInput(String(safeM));
  };

  const copyText = async (text: string, key: 'dec' | 'hhmm') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  const base60Error = hoursError || minutesError;

  return (
    <section aria-label="Convertisseur heures et minutes en centièmes" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Bidirectional Converter */}
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Convertisseur Heures ↔ Centièmes d&apos;heure
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Sur un bulletin de paie en France, les durées sont exprimées en base 100 (ex :{' '}
              <span className="font-mono tabular-nums text-slate-900">7h45 = 7,75 h</span>). Modifiez l&apos;un des deux champs pour convertir instantanément.
            </p>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-11 gap-4 items-start">
            {/* Base 60 Input */}
            <div className="md:col-span-5 space-y-2">
              <label className="block text-xs font-semibold text-slate-600">
                Format horaire (Base 60)
              </label>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <div
                    className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                      hoursError
                        ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                        : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                    }`}
                  >
                    <input
                      data-clarity-mask="true"
                      type="text"
                      inputMode="numeric"
                      value={hoursInput}
                      onChange={(e) => handleHoursInputChange(e.target.value)}
                      aria-label="Heures"
                      aria-invalid={Boolean(hoursError)}
                      className="w-full text-xl font-semibold font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                    />
                    <span className="text-xs font-medium text-slate-500 ml-1">h</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div
                    className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                      minutesError
                        ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                        : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                    }`}
                  >
                    <input
                      data-clarity-mask="true"
                      type="text"
                      inputMode="numeric"
                      value={minutesInput}
                      onChange={(e) => handleMinutesInputChange(e.target.value)}
                      aria-label="Minutes"
                      aria-invalid={Boolean(minutesError)}
                      className="w-full text-xl font-semibold font-mono tabular-nums text-slate-900 bg-transparent focus:outline-none"
                    />
                    <span className="text-xs font-medium text-slate-500 ml-1">min</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono tabular-nums">Soit {totalMinutes} minutes au total</span>
                <button
                  type="button"
                  disabled={Boolean(base60Error)}
                  onClick={() =>
                    copyText(
                      `${String(hours).padStart(2, '0')}h${String(minutes).padStart(2, '0')}`,
                      'hhmm',
                    )
                  }
                  className="no-print inline-flex items-center gap-1 text-slate-600 hover:text-[#002395] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {copiedKey === 'hhmm' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
              {base60Error && (
                <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{base60Error}</span>
                </p>
              )}
            </div>

            <div className="md:col-span-1 flex justify-center md:pt-8 py-1">
              <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                <ArrowRightLeft className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>

            {/* Base 100 Input */}
            <div className="md:col-span-5 space-y-2">
              <label htmlFor="centiemes-input" className="block text-xs font-semibold text-slate-600">
                Format centièmes (Base 100)
              </label>
              <div
                className={`flex items-center border rounded-lg px-3 py-2 focus-within:ring-2 ${
                  decimalError
                    ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                    : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                }`}
              >
                <input
                  data-clarity-mask="true"
                  id="centiemes-input"
                  type="text"
                  inputMode="decimal"
                  value={decimalInput}
                  onChange={(e) => handleDecimalInputChange(e.target.value)}
                  aria-invalid={Boolean(decimalError)}
                  className={`w-full text-xl font-semibold font-mono tabular-nums bg-transparent focus:outline-none ${
                    decimalError ? 'text-[#C9191E]' : 'text-[#002395]'
                  }`}
                />
                <span className="text-xs font-medium text-slate-500 ml-1.5 whitespace-nowrap">
                  h déc.
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-mono tabular-nums">
                  {reverseIsExact ? '=' : '≈'} {String(reverseHours).padStart(2, '0')}h{String(reverseMins).padStart(2, '0')}{' '}
                  {reverseIsExact ? 'exact' : '(arrondi min)'}
                </span>
                <button
                  type="button"
                  disabled={Boolean(decimalError)}
                  onClick={() => copyText(formatFrenchNumber(validDecimal), 'dec')}
                  className="no-print inline-flex items-center gap-1 text-slate-600 hover:text-[#002395] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  {copiedKey === 'dec' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
              {decimalError && (
                <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{decimalError}</span>
                </p>
              )}
            </div>
          </div>

          {/* Common Presets */}
          <div className="no-print px-6 py-4 bg-slate-50/70 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1">Durées fréquentes :</span>
            {[
              { label: '7h00', h: 7, m: 0 },
              { label: '7h30', h: 7, m: 30 },
              { label: '7h45', h: 7, m: 45 },
              { label: '8h15', h: 8, m: 15 },
              { label: '35h00', h: 35, m: 0 },
              { label: '39h00', h: 39, m: 0 },
              { label: '151h40 (mensuel)', h: 151, m: 40 },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => applyHoursMinutes(item.h, item.m)}
                className="px-2.5 py-1 text-xs font-mono tabular-nums font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395] hover:text-[#002395] hover:bg-blue-50/40 rounded-md transition-all duration-150 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Quick Lookup Table for Payroll */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              Barème de conversion minutes → centièmes
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cliquez sur une ligne pour la charger dans le convertisseur.
            </p>
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="py-2.5 pl-5 pr-3">Minutes</th>
                  <th className="py-2.5 px-3 text-right">Centièmes</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">Calcul exact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                {QUICK_TABLE_MINUTES.map((min) => {
                  const val = Math.round((min / 60) * 100) / 100;
                  const active = min === 60 ? hours === 1 && minutes === 0 : minutes === min && hours === 0;
                  return (
                    <tr
                      key={min}
                      onClick={() => applyHoursMinutes(0, min)}
                      className={`cursor-pointer transition-colors duration-150 ${
                        active
                          ? 'bg-blue-50/70 text-[#002395] font-semibold shadow-[inset_3px_0_0_#002395]'
                          : 'hover:bg-blue-50/35 text-slate-700'
                      }`}
                    >
                      <td className="py-2 pl-5 pr-3">{String(min).padStart(2, '0')} min</td>
                      <td className={`py-2 px-3 text-right font-semibold ${active ? 'text-[#002395]' : 'text-slate-900'}`}>
                        {formatFrenchNumber(val)} h
                      </td>
                      <td className="py-2 pl-3 pr-5 text-right text-slate-500">{min} / 60</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

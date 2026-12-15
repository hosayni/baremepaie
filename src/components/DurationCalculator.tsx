import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  loadStoredJson,
  readIntInRange,
  readOneOf,
  saveStoredJson,
} from '../utils/storage';
import {
  formatFrenchNumber,
  formatMinutesToHHMM,
  minutesToCentiemes,
  parseTimeToMinutes,
} from '../utils/timeMath';
import { validateIntRange, validateSafeLabel, validateTime24h } from '../utils/validation';

const STORAGE_KEY = 'chronopaie_durations_v1';

interface DurationRow {
  id: string;
  op: '+' | '-';
  hours: number;
  minutes: number;
  hoursRaw: string;
  minutesRaw: string;
  label: string;
  hoursError?: string;
  minutesError?: string;
  labelError?: string;
}

const INITIAL_ROWS: DurationRow[] = [
  { id: '1', op: '+', hours: 3, minutes: 45, hoursRaw: '3', minutesRaw: '45', label: 'Matin' },
  { id: '2', op: '+', hours: 4, minutes: 15, hoursRaw: '4', minutesRaw: '15', label: 'Après-midi' },
  { id: '3', op: '-', hours: 0, minutes: 30, hoursRaw: '0', minutesRaw: '30', label: 'Pause non payée' },
];

interface StoredDurationRow {
  id: string;
  op: '+' | '-';
  hours: number;
  minutes: number;
  label: string;
}

interface StoredDurations {
  startTime: string;
  endTime: string;
  breakMins: number;
  rows: StoredDurationRow[];
}

export function DurationCalculator() {
  const initial = useMemo(() => {
    const saved = loadStoredJson<StoredDurations>(STORAGE_KEY);
    const startTime =
      typeof saved?.startTime === 'string' && validateTime24h(saved.startTime, 'Début').valid
        ? saved.startTime
        : '08:45';
    const endTime =
      typeof saved?.endTime === 'string' && validateTime24h(saved.endTime, 'Fin').valid
        ? saved.endTime
        : '17:15';
    const breakMins = readIntInRange(saved?.breakMins, 45, 0, 480);

    let rows: DurationRow[] = INITIAL_ROWS;
    if (Array.isArray(saved?.rows) && saved.rows.length > 0) {
      const sanitized = saved.rows
        .slice(0, 50)
        .map((r, idx): DurationRow | null => {
          if (!r || typeof r !== 'object') return null;
          const op = readOneOf<'+' | '-'>(r.op, ['+', '-'], '+');
          const hours = readIntInRange(r.hours, 0, 0, 999);
          const minutes = readIntInRange(r.minutes, 0, 0, 59);
          const rawLabel = typeof r.label === 'string' ? r.label.slice(0, 60) : '';
          const label = validateSafeLabel(rawLabel, 'Libellé', 60).valid ? rawLabel : '';
          return {
            id: typeof r.id === 'string' && r.id ? r.id : String(idx + 1),
            op,
            hours,
            minutes,
            hoursRaw: String(hours),
            minutesRaw: String(minutes),
            label,
          };
        })
        .filter((r): r is DurationRow => r !== null);
      if (sanitized.length > 0) rows = sanitized;
    }

    return { startTime, endTime, breakMins, rows };
  }, []);

  // Part A: Span between two clock times
  const [startTime, setStartTime] = useState(initial.startTime);
  const [endTime, setEndTime] = useState(initial.endTime);
  const [breakInput, setBreakInput] = useState(() => String(initial.breakMins));
  const [breakMins, setBreakMins] = useState(initial.breakMins);

  const startValidation = validateTime24h(startTime, 'Heure de début');
  const endValidation = validateTime24h(endTime, 'Heure de fin');
  const breakValidation = validateIntRange(breakInput, 0, 480, 'Pause', 'min');

  const startMin = startValidation.valid ? parseTimeToMinutes(startTime) : null;
  const endMin = endValidation.valid ? parseTimeToMinutes(endTime) : null;

  let spanMinutes = 0;
  let grossDiff = 0;
  let crossedMidnight = false;
  const spanHasError = !startValidation.valid || !endValidation.valid || !breakValidation.valid;

  if (!spanHasError && startMin !== null && endMin !== null) {
    let diff = endMin - startMin;
    if (diff < 0) {
      diff += 24 * 60;
      crossedMidnight = true;
    }
    grossDiff = diff;
    spanMinutes = Math.max(0, diff - breakMins);
  }

  const spanErrors = [
    startValidation.error,
    endValidation.error,
    breakValidation.error,
    !spanHasError && breakMins > grossDiff
      ? `La pause (${breakMins} min) dépasse l'amplitude horaire (${formatMinutesToHHMM(grossDiff)}).`
      : undefined,
  ].filter(Boolean) as string[];

  // Part B: Add/subtract list of durations
  const [rows, setRows] = useState<DurationRow[]>(initial.rows);
  const [copiedTotal, setCopiedTotal] = useState(false);

  useEffect(() => {
    const safeStart = startValidation.valid ? startTime : '08:45';
    const safeEnd = endValidation.valid ? endTime : '17:15';
    saveStoredJson<StoredDurations>(STORAGE_KEY, {
      startTime: safeStart,
      endTime: safeEnd,
      breakMins,
      rows: rows.map((r) => ({
        id: r.id,
        op: r.op,
        hours: r.hours,
        minutes: r.minutes,
        label: r.labelError ? '' : r.label,
      })),
    });
  }, [startTime, endTime, breakMins, rows, startValidation.valid, endValidation.valid]);

  const totalStackedMinutes = rows.reduce((acc, row) => {
    const rowMins = Math.max(0, row.hours || 0) * 60 + Math.max(0, row.minutes || 0);
    return row.op === '+' ? acc + rowMins : acc - rowMins;
  }, 0);

  const rowErrors = rows.flatMap((r, idx) => {
    const msgs: string[] = [];
    if (r.hoursError) msgs.push(`Ligne ${idx + 1} : ${r.hoursError}`);
    if (r.minutesError) msgs.push(`Ligne ${idx + 1} : ${r.minutesError}`);
    if (r.labelError) msgs.push(`Ligne ${idx + 1} : ${r.labelError}`);
    return msgs;
  });

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: String(Date.now()), op: '+', hours: 1, minutes: 0, hoursRaw: '1', minutesRaw: '0', label: '' },
    ]);
  };

  const handleRowHoursChange = (id: string, raw: string) => {
    const check = validateIntRange(raw, 0, 999, 'Heures');
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              hoursRaw: raw,
              hours: check.valid && check.value !== undefined ? check.value : r.hours,
              hoursError: check.valid ? undefined : check.error,
            }
          : r,
      ),
    );
  };

  const handleRowMinutesChange = (id: string, raw: string) => {
    const check = validateIntRange(raw, 0, 59, 'Minutes');
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              minutesRaw: raw,
              minutes: check.valid && check.value !== undefined ? check.value : r.minutes,
              minutesError: check.valid ? undefined : check.error,
            }
          : r,
      ),
    );
  };

  const handleRowLabelChange = (id: string, raw: string) => {
    const check = validateSafeLabel(raw, 'Libellé', 60);
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              label: raw,
              labelError: check.valid ? undefined : check.error,
            }
          : r,
      ),
    );
  };

  const toggleRowOp = (id: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, op: r.op === '+' ? '-' : '+' } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const resetRows = () => {
    setRows(INITIAL_ROWS);
  };

  const handleCopyCumulative = async () => {
    const lines = [
      'Cumul de durées BarèmePaie',
      ...rows.map(
        (r) =>
          `${r.op} ${String(r.hours).padStart(2, '0')}h${String(r.minutes).padStart(2, '0')}${r.label ? ` (${r.label})` : ''}`,
      ),
      '---',
      `Total : ${formatMinutesToHHMM(totalStackedMinutes)} (${formatFrenchNumber(minutesToCentiemes(totalStackedMinutes))} h en centièmes · ${totalStackedMinutes} min)`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedTotal(true);
      window.setTimeout(() => setCopiedTotal(false), 1800);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <section aria-label="Calculatrice de durées entre deux heures et additions" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Interval between two clock times */}
      <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
        <div className="p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Durée entre deux heures
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Gère automatiquement le passage après minuit (postes de nuit).
          </p>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="span-start" className="block text-xs font-medium text-slate-600 mb-1.5">
                Début
              </label>
              <input
                data-clarity-mask="true"
                id="span-start"
                type="text"
                inputMode="numeric"
                placeholder="08:45"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                aria-invalid={!startValidation.valid}
                className={`w-full px-2.5 py-2 text-sm font-mono tabular-nums border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                  !startValidation.valid
                    ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                    : 'bg-white border-slate-200 focus:ring-[#002395]'
                }`}
              />
            </div>

            <div>
              <label htmlFor="span-end" className="block text-xs font-medium text-slate-600 mb-1.5">
                Fin
              </label>
              <input
                data-clarity-mask="true"
                id="span-end"
                type="text"
                inputMode="numeric"
                placeholder="17:15"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                aria-invalid={!endValidation.valid}
                className={`w-full px-2.5 py-2 text-sm font-mono tabular-nums border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                  !endValidation.valid
                    ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                    : 'bg-white border-slate-200 focus:ring-[#002395]'
                }`}
              />
            </div>

            <div>
              <label htmlFor="span-break" className="block text-xs font-medium text-slate-600 mb-1.5">
                Pause (min)
              </label>
              <input
                data-clarity-mask="true"
                id="span-break"
                type="text"
                inputMode="numeric"
                value={breakInput}
                onChange={(e) => {
                  const raw = e.target.value;
                  setBreakInput(raw);
                  const check = validateIntRange(raw, 0, 480, 'Pause', 'min');
                  if (check.valid && check.value !== undefined) {
                    setBreakMins(check.value);
                  }
                }}
                aria-invalid={!breakValidation.valid}
                className={`w-full px-2.5 py-2 text-sm font-mono tabular-nums text-right border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                  !breakValidation.valid
                    ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                    : 'bg-white border-slate-200 focus:ring-[#002395]'
                }`}
              />
            </div>
          </div>

          {spanErrors.length > 0 && (
            <div role="alert" className="space-y-1 rounded-lg bg-red-50/70 border border-red-200 px-3 py-2">
              {spanErrors.map((err) => (
                <p key={err} className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{err}</span>
                </p>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex items-baseline justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Durée nette{' '}
                {crossedMidnight ? (
                  <span className="text-[#C9191E] font-semibold">· Passage minuit (+1j)</span>
                ) : null}
              </p>
              <p className="mt-1 text-3xl font-semibold text-slate-900 font-mono tabular-nums">
                {spanHasError ? '—' : formatMinutesToHHMM(spanMinutes)}
              </p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <p className="text-sm font-semibold text-[#002395]">
                {spanHasError ? '—' : `${formatFrenchNumber(minutesToCentiemes(spanMinutes))} h`}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {spanHasError ? 'Saisie invalide' : `${spanMinutes} minutes`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Add & Subtract Multiple Durations */}
      <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
        <div className="p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Additionner ou soustraire des heures
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Cumulez plusieurs plages horaires ou déduisez des pauses.
            </p>
          </div>
          <button
            type="button"
            onClick={resetRows}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#C9191E] hover:bg-red-50 rounded-md transition-colors duration-150 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Réinitialiser
          </button>
        </div>

        <div className="p-5 space-y-2.5">
          {rows.map((row) => (
            <div key={row.id} className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleRowOp(row.id)}
                aria-label="Basculer addition ou soustraction"
                className={`w-9 h-9 rounded-lg font-mono font-semibold text-sm shrink-0 border transition-colors cursor-pointer ${
                  row.op === '+'
                    ? 'bg-blue-50 text-[#002395] border-blue-200 hover:bg-blue-100'
                    : 'bg-red-50 text-[#C9191E] border-red-200 hover:bg-red-100'
                }`}
              >
                {row.op}
              </button>

              <div
                className={`flex items-center border rounded-lg px-2.5 py-1.5 w-24 focus-within:ring-2 ${
                  row.hoursError
                    ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                    : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                }`}
              >
                <input
                  data-clarity-mask="true"
                  type="text"
                  inputMode="numeric"
                  value={row.hoursRaw}
                  onChange={(e) => handleRowHoursChange(row.id, e.target.value)}
                  aria-label="Heures"
                  aria-invalid={Boolean(row.hoursError)}
                  className="w-full text-sm font-mono tabular-nums text-right text-slate-900 bg-transparent focus:outline-none"
                />
                <span className="text-xs text-slate-500 ml-1">h</span>
              </div>

              <div
                className={`flex items-center border rounded-lg px-2.5 py-1.5 w-24 focus-within:ring-2 ${
                  row.minutesError
                    ? 'border-[#C9191E] bg-red-50/30 focus-within:ring-[#C9191E]'
                    : 'border-slate-200 bg-white focus-within:ring-[#002395]'
                }`}
              >
                <input
                  data-clarity-mask="true"
                  type="text"
                  inputMode="numeric"
                  value={row.minutesRaw}
                  onChange={(e) => handleRowMinutesChange(row.id, e.target.value)}
                  aria-label="Minutes"
                  aria-invalid={Boolean(row.minutesError)}
                  className="w-full text-sm font-mono tabular-nums text-right text-slate-900 bg-transparent focus:outline-none"
                />
                <span className="text-xs text-slate-500 ml-1">m</span>
              </div>

              <input
                data-clarity-mask="true"
                type="text"
                value={row.label}
                onChange={(e) => handleRowLabelChange(row.id, e.target.value)}
                placeholder="Libellé (ex: Intervention)"
                aria-invalid={Boolean(row.labelError)}
                className={`flex-1 min-w-[140px] px-3 py-1.5 text-sm border rounded-lg text-slate-800 focus:outline-none focus:ring-2 ${
                  row.labelError
                    ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                    : 'bg-white border-slate-200 focus:ring-[#002395]'
                }`}
              />

              <button
                type="button"
                onClick={() => removeRow(row.id)}
                disabled={rows.length <= 1}
                aria-label="Supprimer cette ligne"
                className="no-print p-2 text-slate-400 hover:text-[#C9191E] disabled:opacity-30 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}

          {rowErrors.length > 0 && (
            <div role="alert" className="space-y-1 rounded-lg bg-red-50/70 border border-red-200 px-3 py-2">
              {rowErrors.map((err) => (
                <p key={err} className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{err}</span>
                </p>
              ))}
            </div>
          )}

          <div className="no-print pt-2">
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#002395] hover:bg-blue-50/80 rounded-md transition-colors duration-150 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Ajouter une durée
            </button>
          </div>
        </div>

        <div className="px-5 py-4 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">Résultat cumulé</p>
            <p className="mt-0.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {formatMinutesToHHMM(totalStackedMinutes)}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right font-mono tabular-nums">
              <p className="text-sm font-semibold text-[#002395]">
                {formatFrenchNumber(minutesToCentiemes(totalStackedMinutes))} h en centièmes
              </p>
              <p className="text-xs text-slate-500">{totalStackedMinutes} minutes</p>
            </div>
            <button
              type="button"
              onClick={handleCopyCumulative}
              className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395]/40 hover:text-[#002395] rounded-md transition-colors cursor-pointer"
            >
              {copiedTotal ? (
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
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  CopyCheck,
  Download,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  DayEntry,
  WeekSettings,
  WeekTotals,
  computeDayMinutes,
  formatEuro,
  formatFrenchNumber,
  formatMinutesToHHMM,
  minutesToCentiemes,
} from '../utils/timeMath';
import {
  validateDecimalRange,
  validateIntRange,
  validateSafeLabel,
  validateTime24h,
} from '../utils/validation';

interface WorkWeekCalculatorProps {
  days: DayEntry[];
  settings: WeekSettings;
  totals: WeekTotals;
  lastSavedAt: string | null;
  onUpdateDay: (id: string, patch: Partial<DayEntry>) => void;
  onApplyDayToWorkweek: (sourceDay: DayEntry) => void;
  onUpdateSettings: (patch: Partial<WeekSettings>) => void;
  onApplyPreset: (preset: '35h' | '39h' | 'clear') => void;
  onExportCsv: () => void;
}

export function WorkWeekCalculator({
  days,
  settings,
  totals,
  lastSavedAt,
  onUpdateDay,
  onApplyDayToWorkweek,
  onUpdateSettings,
  onApplyPreset,
  onExportCsv,
}: WorkWeekCalculatorProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Raw draft strings + regex validation errors for day inputs
  const [dayTimeDrafts, setDayTimeDrafts] = useState<Record<string, { start: string; end: string }>>(() =>
    Object.fromEntries(days.map((d) => [d.id, { start: d.start, end: d.end }])),
  );
  const [breakDrafts, setBreakDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(days.map((d) => [d.id, String(d.breakMinutes)])),
  );
  const [dayErrors, setDayErrors] = useState<Record<string, { start?: string; end?: string; break?: string }>>({});

  // Raw draft strings + regex validation errors for Paramètres France
  const [baseHoursDraft, setBaseHoursDraft] = useState<string>(() =>
    String(settings.baseWeeklyHours).replace('.', ','),
  );
  const [baseHoursError, setBaseHoursError] = useState<string | null>(null);

  const [hourlyRateDraft, setHourlyRateDraft] = useState<string>(() =>
    formatFrenchNumber(settings.hourlyRate),
  );
  const [hourlyRateError, setHourlyRateError] = useState<string | null>(null);

  const [periodError, setPeriodError] = useState<string | null>(null);
  const [employeeError, setEmployeeError] = useState<string | null>(null);

  const [syncVersion, setSyncVersion] = useState(0);

  // Sync raw drafts cleanly after presets or Lun-Ven bulk updates
  useEffect(() => {
    if (syncVersion === 0) return;
    setDayTimeDrafts(Object.fromEntries(days.map((d) => [d.id, { start: d.start, end: d.end }])));
    setBreakDrafts(Object.fromEntries(days.map((d) => [d.id, String(d.breakMinutes)])));
    setDayErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncVersion]);

  const handleDayStartChange = (day: DayEntry, raw: string) => {
    setDayTimeDrafts((prev) => ({
      ...prev,
      [day.id]: { start: raw, end: prev[day.id]?.end ?? day.end },
    }));
    const check = validateTime24h(raw, `${day.dayName} (Début)`);
    setDayErrors((prev) => ({
      ...prev,
      [day.id]: { ...prev[day.id], start: check.valid ? undefined : check.error },
    }));
    if (check.valid && check.value) {
      onUpdateDay(day.id, { start: check.value });
    }
  };

  const handleDayEndChange = (day: DayEntry, raw: string) => {
    setDayTimeDrafts((prev) => ({
      ...prev,
      [day.id]: { start: prev[day.id]?.start ?? day.start, end: raw },
    }));
    const check = validateTime24h(raw, `${day.dayName} (Fin)`);
    setDayErrors((prev) => ({
      ...prev,
      [day.id]: { ...prev[day.id], end: check.valid ? undefined : check.error },
    }));
    if (check.valid && check.value) {
      onUpdateDay(day.id, { end: check.value });
    }
  };

  const handleDayBreakChange = (day: DayEntry, raw: string) => {
    setBreakDrafts((prev) => ({ ...prev, [day.id]: raw }));
    const check = validateIntRange(raw, 0, 480, `${day.dayName} (Pause)`, 'min');
    setDayErrors((prev) => ({
      ...prev,
      [day.id]: { ...prev[day.id], break: check.valid ? undefined : check.error },
    }));
    if (check.valid && check.value !== undefined) {
      onUpdateDay(day.id, { breakMinutes: check.value });
    }
  };

  const activeDayErrorMessages = days.flatMap((d) => {
    if (!d.enabled) return [];
    const err = dayErrors[d.id];
    if (!err) return [];
    return [err.start, err.end, err.break].filter(Boolean) as string[];
  });

  const totalBarDenominator = Math.max(totals.totalMinutes, settings.baseWeeklyHours * 60, 1);
  const normalPct = Math.min(100, (totals.normalMinutes / totalBarDenominator) * 100);
  const ot25Pct = Math.min(100 - normalPct, (totals.overtime25Minutes / totalBarDenominator) * 100);
  const ot50Pct = Math.min(100 - normalPct - ot25Pct, (totals.overtime50Minutes / totalBarDenominator) * 100);

  const handleCopySummary = async () => {
    const lines = [
      settings.employeeName ? `Feuille d'heures — ${settings.employeeName}` : "Feuille d'heures hebdomadaire",
      `Période : ${settings.periodLabel || 'Semaine en cours'}`,
      '---',
      ...days.map((d) => {
        const { netMinutes } = computeDayMinutes(d);
        return d.enabled
          ? `${d.dayName} : ${d.start} - ${d.end} (pause ${d.breakMinutes} min) = ${formatMinutesToHHMM(netMinutes)} (${formatFrenchNumber(minutesToCentiemes(netMinutes))} h)`
          : `${d.dayName} : Repos`;
      }),
      '---',
      `Total semaine : ${formatMinutesToHHMM(totals.totalMinutes)} (${formatFrenchNumber(totals.decimalHours)} centièmes)`,
      `Heures normales (base ${settings.baseWeeklyHours}h) : ${formatMinutesToHHMM(totals.normalMinutes)}`,
      `Heures sup +25% : ${formatMinutesToHHMM(totals.overtime25Minutes)}`,
      `Heures sup +50% : ${formatMinutesToHHMM(totals.overtime50Minutes)}`,
    ];

    if (settings.showPayEstimate && settings.hourlyRate > 0) {
      lines.push(`Estimation Brut (${formatFrenchNumber(settings.hourlyRate)} €/h) : ${formatEuro(totals.totalGrossPay)}`);
      lines.push(`Estimation Net (~78%) : ${formatEuro(totals.estimatedNetPay)}`);
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard blocked fallback
    }
  };

  return (
    <section aria-label="Calculateur hebdomadaire des heures de travail" className="space-y-6">
      {/* Top 4-column KPI Strip + Weekly Threshold Progress Bar */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-slate-200/80 [&>*:nth-child(odd)]:border-r lg:[&>*:not(:last-child)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:border-b-0">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Total heures semaine</p>
            <div className="mt-1.5">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                {formatMinutesToHHMM(totals.totalMinutes)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#002395] font-medium font-mono tabular-nums">
              {formatFrenchNumber(totals.decimalHours)} h en centièmes
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Heures normales</p>
            <div className="mt-1.5">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                {formatMinutesToHHMM(totals.normalMinutes)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Base {settings.baseWeeklyHours}h · {formatFrenchNumber(minutesToCentiemes(totals.normalMinutes))} h
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Heures sup (+25% / +50%)</p>
            <div className="mt-1.5">
              <span
                className={`text-2xl sm:text-3xl font-bold tracking-tight font-mono tabular-nums ${
                  totals.overtime50Minutes > 0
                    ? 'text-[#C9191E]'
                    : totals.overtime25Minutes > 0
                      ? 'text-[#002395]'
                      : 'text-slate-900'
                }`}
              >
                {formatMinutesToHHMM(totals.overtime25Minutes + totals.overtime50Minutes)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
              +25% : {formatMinutesToHHMM(totals.overtime25Minutes)} · +50% : {formatMinutesToHHMM(totals.overtime50Minutes)}
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Estimation rémunération</p>
            {settings.showPayEstimate && settings.hourlyRate > 0 ? (
              <>
                <div className="mt-1.5">
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight text-emerald-700 font-mono tabular-nums">
                    {formatEuro(totals.totalGrossPay)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                  Net estimé (~78%) : {formatEuro(totals.estimatedNetPay)}
                </p>
              </>
            ) : (
              <>
                <div className="mt-1.5">
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-400 font-mono tabular-nums">
                    —
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">Renseignez un taux horaire</p>
              </>
            )}
          </div>
        </div>

        {/* Visual Threshold Distribution Bar (Bleu France / Indigo / Rouge Marianne) */}
        <div className="no-print px-5 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden flex">
            <div
              className="h-full bg-[#002395] transition-all duration-200"
              style={{ width: `${normalPct}%` }}
              title="Heures normales"
            />
            <div
              className="h-full bg-blue-500 transition-all duration-200"
              style={{ width: `${ot25Pct}%` }}
              title="Heures sup +25%"
            />
            <div
              className="h-full bg-[#ED2939] transition-all duration-200"
              style={{ width: `${ot50Pct}%` }}
              title="Heures sup +50%"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#002395]" aria-hidden="true" />
              Normales (≤ {settings.baseWeeklyHours}h)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-500" aria-hidden="true" />
              Sup +25%
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#ED2939]" aria-hidden="true" />
              Sup +50%
            </span>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Weekly Timesheet Table */}
        <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          {/* Toolbar */}
          <div className="no-print px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">Modèles :</span>
              <button
                type="button"
                onClick={() => {
                  setBaseHoursError(null);
                  setBaseHoursDraft('35');
                  onApplyPreset('35h');
                  setSyncVersion((v) => v + 1);
                }}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 border border-transparent hover:bg-blue-50/80 hover:text-[#002395] hover:border-[#002395]/20 rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Semaine 35h
              </button>
              <button
                type="button"
                onClick={() => {
                  setBaseHoursError(null);
                  setBaseHoursDraft('35');
                  onApplyPreset('39h');
                  setSyncVersion((v) => v + 1);
                }}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 border border-transparent hover:bg-blue-50/80 hover:text-[#002395] hover:border-[#002395]/20 rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Semaine 39h
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyPreset('clear');
                  setSyncVersion((v) => v + 1);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-transparent hover:text-[#C9191E] hover:bg-red-50 hover:border-red-200/70 rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Tout effacer
              </button>
            </div>

            {lastSavedAt && (
              <p className="text-xs text-slate-500">
                Sauvegardé localement · {lastSavedAt}
              </p>
            )}
          </div>

          {/* Print Header */}
          <div className="hidden print-only px-6 pt-6 pb-4 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">
              Feuille d&apos;heures hebdomadaire {settings.employeeName ? `— ${settings.employeeName}` : ''}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Période : {settings.periodLabel || 'Semaine en cours'} · Base légale : {settings.baseWeeklyHours}h
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-3">Jour</th>
                  <th className="py-3 px-2.5">Début</th>
                  <th className="py-3 px-2.5">Fin</th>
                  <th className="py-3 px-2.5">Pause (min)</th>
                  <th className="py-3 px-2.5 text-right">Durée</th>
                  <th className="py-3 px-2.5 text-right">Centièmes</th>
                  <th className="no-print py-3 pl-2.5 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {days.map((day) => {
                  const { netMinutes, crossedMidnight } = computeDayMinutes(day);
                  const centiemes = minutesToCentiemes(netMinutes);

                  return (
                    <tr
                      key={day.id}
                      className={`transition-colors duration-150 ${
                        day.enabled ? 'hover:bg-blue-50/25' : 'bg-slate-50/50 text-slate-400'
                      }`}
                    >
                      <td className="py-2.5 pl-5 pr-3 whitespace-nowrap">
                        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                          <input
                            data-clarity-mask="true"
                            type="checkbox"
                            checked={day.enabled}
                            onChange={(e) => onUpdateDay(day.id, { enabled: e.target.checked })}
                            className="w-4 h-4 rounded border-slate-300 accent-[#002395] focus:ring-[#002395] cursor-pointer"
                            aria-label={`Activer ${day.dayName}`}
                          />
                          <span className={`font-medium ${day.enabled ? 'text-slate-900' : 'text-slate-400'}`}>
                            {day.dayName}
                          </span>
                        </label>
                      </td>

                      <td className="py-2.5 px-2.5">
                        <input
                          data-clarity-mask="true"
                          type="text"
                          inputMode="numeric"
                          placeholder="08:30"
                          value={dayTimeDrafts[day.id]?.start ?? day.start}
                          disabled={!day.enabled}
                          onChange={(e) => handleDayStartChange(day, e.target.value)}
                          aria-label={`Heure de début ${day.dayName}`}
                          aria-invalid={day.enabled && Boolean(dayErrors[day.id]?.start)}
                          className={`w-[92px] px-2.5 py-1.5 text-sm font-mono tabular-nums border rounded-md text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-400 ${
                            day.enabled && dayErrors[day.id]?.start
                              ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                              : 'bg-white border-slate-200 focus:ring-[#002395] focus:border-[#002395]'
                          }`}
                        />
                      </td>

                      <td className="py-2.5 px-2.5">
                        <div className="flex items-center gap-1.5">
                          <input
                            data-clarity-mask="true"
                            type="text"
                            inputMode="numeric"
                            placeholder="17:00"
                            value={dayTimeDrafts[day.id]?.end ?? day.end}
                            disabled={!day.enabled}
                            onChange={(e) => handleDayEndChange(day, e.target.value)}
                            aria-label={`Heure de fin ${day.dayName}`}
                            aria-invalid={day.enabled && Boolean(dayErrors[day.id]?.end)}
                            className={`w-[92px] px-2.5 py-1.5 text-sm font-mono tabular-nums border rounded-md text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-400 ${
                              day.enabled && dayErrors[day.id]?.end
                                ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                                : 'bg-white border-slate-200 focus:ring-[#002395] focus:border-[#002395]'
                            }`}
                          />
                          {crossedMidnight && day.enabled && (
                            <span className="text-[11px] font-mono text-[#C9191E] whitespace-nowrap" title="Poste de nuit">
                              +1j
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-2.5">
                        <input
                          data-clarity-mask="true"
                          type="text"
                          inputMode="numeric"
                          value={breakDrafts[day.id] ?? String(day.breakMinutes)}
                          disabled={!day.enabled}
                          onChange={(e) => handleDayBreakChange(day, e.target.value)}
                          aria-label={`Pause en minutes ${day.dayName}`}
                          aria-invalid={day.enabled && Boolean(dayErrors[day.id]?.break)}
                          className={`w-20 px-2.5 py-1.5 text-sm font-mono tabular-nums text-right border rounded-md text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-100 disabled:text-slate-400 ${
                            day.enabled && dayErrors[day.id]?.break
                              ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                              : 'bg-white border-slate-200 focus:ring-[#002395] focus:border-[#002395]'
                          }`}
                        />
                      </td>

                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums font-medium whitespace-nowrap">
                        {day.enabled ? (
                          <span className="text-slate-900">{formatMinutesToHHMM(netMinutes)}</span>
                        ) : (
                          <span className="text-slate-400">Repos</span>
                        )}
                      </td>

                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                        {day.enabled ? (
                          <span className="text-slate-600">{formatFrenchNumber(centiemes)}</span>
                        ) : (
                          <span className="text-slate-400">0,00</span>
                        )}
                      </td>

                      <td className="no-print py-2.5 pl-2.5 pr-5 text-right whitespace-nowrap">
                        {day.enabled && (
                          <button
                            type="button"
                            onClick={() => {
                              onApplyDayToWorkweek(day);
                              setSyncVersion((v) => v + 1);
                            }}
                            title="Appliquer cet horaire du Lundi au Vendredi"
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-500 hover:text-[#002395] hover:bg-blue-50 rounded transition-colors cursor-pointer"
                          >
                            <CopyCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Lun–Ven</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50 font-semibold text-sm text-slate-900">
                  <td colSpan={4} className="py-3.5 pl-5 pr-3">
                    Total hebdomadaire net (pauses déduites)
                  </td>
                  <td className="py-3.5 px-2.5 text-right font-mono tabular-nums">
                    {formatMinutesToHHMM(totals.totalMinutes)}
                  </td>
                  <td className="py-3.5 px-2.5 text-right font-mono tabular-nums text-[#002395]">
                    {formatFrenchNumber(totals.decimalHours)} h
                  </td>
                  <td className="no-print py-3.5 pr-5" />
                </tr>
              </tfoot>
            </table>
          </div>

          {activeDayErrorMessages.length > 0 && (
            <div
              role="alert"
              className="no-print mx-5 my-3 space-y-1 rounded-lg bg-red-50/70 border border-red-200 px-3.5 py-2.5"
            >
              {activeDayErrorMessages.map((err) => (
                <p key={err} className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{err}</span>
                </p>
              ))}
            </div>
          )}

          {/* Export Action Bar */}
          <div className="no-print px-5 py-4 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Vos horaires restent enregistrés localement sur votre appareil.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395]/40 hover:text-[#002395] hover:bg-blue-50/30 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">Résumé copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copier le résumé</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-[#002395]/40 hover:text-[#002395] hover:bg-blue-50/30 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Imprimer / PDF</span>
              </button>

              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#002395] hover:bg-[#001a70] active:bg-[#001458] rounded-lg shadow-xs transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#002395] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exporter Excel (.csv)</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Payroll Parameters & Breakdown */}
        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-200">
          <div className="p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Paramètres France</h2>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-600">
                  Seuil heures normales
                </label>
                <span className="text-[11px] text-slate-400">Légal : 35h</span>
              </div>
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
                {[
                  { hours: 35, label: '35h (légal)' },
                  { hours: 39, label: '39h (RTT)' },
                ].map((opt) => (
                  <button
                    key={opt.hours}
                    type="button"
                    onClick={() => {
                      setBaseHoursDraft(String(opt.hours));
                      setBaseHoursError(null);
                      onUpdateSettings({ baseWeeklyHours: opt.hours });
                    }}
                    className={`flex-1 px-2.5 py-1.5 text-xs rounded-md transition-all duration-150 whitespace-nowrap cursor-pointer ${
                      settings.baseWeeklyHours === opt.hours && !baseHoursError
                        ? 'bg-white text-[#002395] font-semibold shadow-xs border-b-2 border-[#002395]'
                        : 'font-medium text-slate-600 hover:text-[#002395] hover:bg-white/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                <div
                  className={`flex items-center border rounded-md px-2 py-1 ${
                    baseHoursError ? 'bg-red-50/40 border-[#C9191E]' : 'bg-white border-slate-200'
                  }`}
                >
                  <input
                    data-clarity-mask="true"
                    type="text"
                    inputMode="decimal"
                    value={baseHoursDraft}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setBaseHoursDraft(raw);
                      const check = validateDecimalRange(raw, 1, 60, 'Seuil hebdomadaire', '35');
                      if (!check.valid || check.value === undefined) {
                        setBaseHoursError(check.error || 'Seuil invalide.');
                        return;
                      }
                      setBaseHoursError(null);
                      onUpdateSettings({ baseWeeklyHours: check.value });
                    }}
                    aria-label="Base hebdomadaire personnalisée"
                    aria-invalid={Boolean(baseHoursError)}
                    className="w-11 text-xs font-mono tabular-nums text-right text-slate-900 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs text-slate-500 ml-0.5">h</span>
                </div>
              </div>
              {baseHoursError && (
                <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{baseHoursError}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="hourly-rate" className="text-xs font-medium text-slate-600">
                    Taux brut (€ / h)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setHourlyRateDraft('12,31');
                      setHourlyRateError(null);
                      onUpdateSettings({ hourlyRate: 12.31, showPayEstimate: true });
                    }}
                    title="SMIC horaire brut France (juin 2026) : 12,31 €/h"
                    className="text-[11px] font-medium text-[#002395] hover:underline cursor-pointer"
                  >
                    SMIC (12,31€)
                  </button>
                </div>
                <input
                  data-clarity-mask="true"
                  id="hourly-rate"
                  type="text"
                  inputMode="decimal"
                  value={hourlyRateDraft}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setHourlyRateDraft(raw);
                    const check = validateDecimalRange(raw, 0, 500, 'Taux horaire', '12,31');
                    if (!check.valid || check.value === undefined) {
                      setHourlyRateError(check.error || 'Taux invalide.');
                      return;
                    }
                    setHourlyRateError(null);
                    onUpdateSettings({ hourlyRate: check.value, showPayEstimate: true });
                  }}
                  aria-invalid={Boolean(hourlyRateError)}
                  className={`w-full px-3 py-2 text-sm font-mono tabular-nums border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                    hourlyRateError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
              </div>

              <div>
                <label htmlFor="period-label" className="block text-xs font-medium text-slate-600 mb-1.5">
                  Période (export)
                </label>
                <input
                  data-clarity-mask="true"
                  id="period-label"
                  type="text"
                  value={settings.periodLabel}
                  onChange={(e) => {
                    const raw = e.target.value;
                    onUpdateSettings({ periodLabel: raw });
                    const check = validateSafeLabel(raw, 'Période', 60);
                    setPeriodError(check.valid ? null : check.error || 'Format invalide.');
                  }}
                  placeholder="Ex: Semaine 47"
                  aria-invalid={Boolean(periodError)}
                  className={`w-full px-3 py-2 text-sm border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                    periodError
                      ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                      : 'bg-white border-slate-200 focus:ring-[#002395]'
                  }`}
                />
              </div>
            </div>

            {(hourlyRateError || periodError) && (
              <div role="alert" className="space-y-1">
                {hourlyRateError && (
                  <p className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{hourlyRateError}</span>
                  </p>
                )}
                {periodError && (
                  <p className="flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{periodError}</span>
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="employee-name" className="block text-xs font-medium text-slate-600 mb-1.5">
                Salarié / Projet (optionnel, pour PDF &amp; Excel)
              </label>
              <input
                data-clarity-mask="true"
                id="employee-name"
                type="text"
                value={settings.employeeName}
                onChange={(e) => {
                  const raw = e.target.value;
                  onUpdateSettings({ employeeName: raw });
                  const check = validateSafeLabel(raw, 'Salarié / Projet', 80);
                  setEmployeeError(check.valid ? null : check.error || 'Format invalide.');
                }}
                placeholder="Ex: Camille Martin — Chantier Lyon"
                aria-invalid={Boolean(employeeError)}
                className={`w-full px-3 py-2 text-sm border rounded-lg text-slate-900 focus:outline-none focus:ring-2 ${
                  employeeError
                    ? 'border-[#C9191E] bg-red-50/30 focus:ring-[#C9191E]'
                    : 'bg-white border-slate-200 focus:ring-[#002395]'
                }`}
              />
              {employeeError && (
                <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-[#C9191E]">
                  <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{employeeError}</span>
                </p>
              )}
            </div>
          </div>

          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Ventilation paie (France)</h3>
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                <input
                  data-clarity-mask="true"
                  type="checkbox"
                  checked={settings.showPayEstimate}
                  onChange={(e) => onUpdateSettings({ showPayEstimate: e.target.checked })}
                  className="rounded border-slate-300 accent-[#002395] focus:ring-[#002395]"
                />
                <span>Afficher €</span>
              </label>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600">
                  Heures normales (≤ {settings.baseWeeklyHours}h)
                </span>
                <div className="text-right font-mono tabular-nums">
                  <span className="font-medium text-slate-900">
                    {formatFrenchNumber(minutesToCentiemes(totals.normalMinutes))} h
                  </span>
                  {settings.showPayEstimate && settings.hourlyRate > 0 && (
                    <span className="text-slate-500 ml-2">({formatEuro(totals.normalPay)})</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600">
                  Heures sup +25% (8 premières h)
                </span>
                <div className="text-right font-mono tabular-nums">
                  <span className="font-medium text-[#002395]">
                    {formatFrenchNumber(minutesToCentiemes(totals.overtime25Minutes))} h
                  </span>
                  {settings.showPayEstimate && settings.hourlyRate > 0 && (
                    <span className="text-slate-500 ml-2">({formatEuro(totals.overtime25Pay)})</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600">
                  Heures sup +50% (au-delà de +8h)
                </span>
                <div className="text-right font-mono tabular-nums">
                  <span className="font-medium text-[#C9191E]">
                    {formatFrenchNumber(minutesToCentiemes(totals.overtime50Minutes))} h
                  </span>
                  {settings.showPayEstimate && settings.hourlyRate > 0 && (
                    <span className="text-slate-500 ml-2">({formatEuro(totals.overtime50Pay)})</span>
                  )}
                </div>
              </div>

              {settings.showPayEstimate && settings.hourlyRate > 0 && (
                <div className="pt-3 border-t border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between text-sm font-semibold text-slate-900">
                    <span>Total Brut estimé</span>
                    <span className="font-mono tabular-nums text-emerald-700">
                      {formatEuro(totals.totalGrossPay)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Net avant impôt (~78% indicatif)</span>
                    <span className="font-mono tabular-nums">{formatEuro(totals.estimatedNetPay)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import type { ReactNode } from 'react';

export function PartnerCallout({
  enabled = false,
  children,
}: {
  enabled?: boolean;
  children?: ReactNode;
}) {
  if (!enabled) return null;

  return (
    <aside className="min-h-[96px] rounded-xl border border-slate-200 bg-white p-5 space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Partenaire</p>
      {children}
    </aside>
  );
}

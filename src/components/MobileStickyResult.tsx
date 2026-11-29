import { useEffect, useState } from 'react';

export function MobileStickyResult({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setIsVisible(window.scrollY > 180);
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

  if (!isVisible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 shadow-[0_-4px_18px_rgba(15,23,42,0.08)] backdrop-blur-md pb-[calc(env(safe-area-inset-bottom)+0.75rem)]"
    >
      <div className="max-w-6xl mx-auto px-4 pt-2.5 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-600">{label}</span>
        <span className="text-base font-bold font-mono tabular-nums text-[#002395] whitespace-nowrap">
          {value}
        </span>
      </div>
    </div>
  );
}

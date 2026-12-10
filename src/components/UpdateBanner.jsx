import { RefreshCw, X } from 'lucide-react';

export default function UpdateBanner({
  visible,
  hasCartBar,
  isUpdating,
  onRefresh,
  onDismiss,
}) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-slide-up fixed inset-x-0 z-50 px-3 transition-all ${
        hasCartBar ? 'bottom-20' : 'bottom-3'
      }`}
    >
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2.5 rounded-2xl border border-[#D4A537] bg-[#521412] px-3.5 py-2.5 text-white shadow-2xl">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-white sm:text-sm">
            नवीन अपडेट उपलब्ध आहे! • Update
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={isUpdating}
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9A036] px-3 py-1.5 text-xs font-bold text-[#1A120B] shadow-xs transition hover:bg-[#C28923] active:scale-95 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isUpdating ? 'animate-spin' : ''}`}
            />
            <span>Refresh / अपडेट करा</span>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss update notification"
            className="flex h-7 w-7 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

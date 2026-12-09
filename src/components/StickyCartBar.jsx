import { ShoppingBag, ChevronRight } from 'lucide-react';
import { formatTotalsDisplay } from '../utils/orderUtils';

export default function StickyCartBar({ summary, onReviewOrder }) {
  if (!summary || summary.itemCount === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E0D8CA] bg-white/95 px-3 py-2.5 shadow-[0_-6px_20px_rgba(0,0,0,0.08)] backdrop-blur-md">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-neutral-500">
            <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-[#5D1916]" />
            <span>
              {summary.itemCount} {summary.itemCount === 1 ? 'Item' : 'Items'}
            </span>
            <span>|</span>
            <span className="font-bold text-[#5D1916]">
              {formatTotalsDisplay(summary)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onReviewOrder}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#D32F2F] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#B71C1C] active:scale-95"
        >
          <span>Review Order (ऑर्डर पहा)</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

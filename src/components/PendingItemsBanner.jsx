import { Check, CheckCircle2, PlusCircle, X } from 'lucide-react';

export default function PendingItemsBanner({
  pendingItems,
  includePendingInNextOrder,
  isDismissed,
  onToggleIncludePending,
  onResolvePendingItem,
  onClearAllPending,
  onDismissBanner,
}) {
  if (!pendingItems || pendingItems.length === 0 || isDismissed) return null;

  return (
    <section
      aria-label="मागील ऑर्डरमधील बाकी माल"
      className="mb-3 rounded-2xl border border-[#E5C97B] bg-gradient-to-b from-[#FFFDF5] to-[#FFF3CD] p-3.5 shadow-sm"
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[#521412]">
          <h2 className="text-xs font-bold sm:text-sm">
            मागील ऑर्डरमधील बाकी माल ({pendingItems.length} आयटम्स)
          </h2>
        </div>

        <button
          type="button"
          onClick={onDismissBanner}
          aria-label="Hide pending items reminder"
          title="लपवा"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#7A7065] transition hover:bg-[#F5E4B3] hover:text-[#1A120B]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Pending Items List */}
      <ul className="mt-2.5 space-y-2">
        {pendingItems.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-[#EFE2B8] bg-[#FFFDF7] px-3 py-2.5 text-xs shadow-2xs"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-[#1A120B]">
                {item.nameMr}
                {item.size && item.size !== 'Standard' ? ` (${item.size})` : ''}
              </p>
              <p className="truncate text-[11px] text-[#7A7065]">
                {item.note ? (
                  <span className="font-semibold text-[#8C621C]">{item.note}</span>
                ) : (
                  <span>बाकी माल</span>
                )}
                {item.orderDate ? ` • ${item.orderDate}` : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onResolvePendingItem(item.id)}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#6CC08A] bg-[#E6F4EA] px-3 py-1 text-[11px] font-bold text-[#1E6B3A] transition hover:bg-[#D4ECD9] active:scale-95"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>मिळाले / Clear</span>
            </button>
          </li>
        ))}
      </ul>

      {/* Banner Action Row */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleIncludePending}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold shadow-2xs transition active:scale-95 ${
            includePendingInNextOrder
              ? 'border border-[#C28923] bg-[#F2C94C] text-[#1A120B]'
              : 'border border-[#D4A537]/75 bg-[#FFFDF9] text-[#3D3126] hover:bg-[#FFF8E1]'
          }`}
        >
          {includePendingInNextOrder ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>पुढच्या ऑर्डरमध्ये जोडले (Included)</span>
            </>
          ) : (
            <>
              <PlusCircle className="h-3.5 w-3.5 text-[#521412]" />
              <span>नवीन ऑर्डरमध्ये जोडा (Include in Next Order)</span>
            </>
          )}
        </button>

        {pendingItems.length > 1 && (
          <button
            type="button"
            onClick={onClearAllPending}
            className="rounded-full border border-[#DCD3C1] bg-white px-3.5 py-2 text-[11px] font-bold text-[#5D1916] transition hover:bg-[#FAF6EE] hover:text-[#1A120B] active:scale-95"
          >
            सर्व मिळाले
          </button>
        )}
      </div>
    </section>
  );
}

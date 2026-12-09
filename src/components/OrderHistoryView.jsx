import { useState } from 'react';
import {
  X,
  RotateCcw,
  Trash2,
  Calendar,
  Store,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  formatDateTimeReadable,
  formatNumber,
  formatTotalsDisplay,
  getUnitDisplay,
} from '../utils/orderUtils';

function HistoryOrderCard({ order, onRepeatOrder, onDeleteOrder }) {
  const [expanded, setExpanded] = useState(false);

  const items = Array.isArray(order.items) ? order.items : [];
  const itemCount = order.summary?.itemCount ?? items.length;
  const totalsText = formatTotalsDisplay({
    totalKg: order.totalWeightKg ?? order.summary?.totalKg ?? 0,
    totalPkts: order.totalPackets ?? order.summary?.totalPkts ?? 0,
    totalBoxes: order.totalBoxes ?? order.summary?.totalBoxes ?? 0,
  });
  const displayDate =
    order.date || (order.createdAt ? formatDateTimeReadable(order.createdAt) : '');

  return (
    <article className="rounded-2xl border border-[#E6DFD3] bg-white p-3.5 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#5D1916]">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>{displayDate}</span>
          </div>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-neutral-600">
            <Store className="h-3 w-3 shrink-0" />
            <span className="truncate">{order.outletName}</span>
          </p>
        </div>

        <span className="shrink-0 rounded-lg bg-[#F2C94C]/40 px-2.5 py-1 text-xs font-bold text-[#5D1916]">
          {itemCount} {itemCount === 1 ? 'Item' : 'Items'} • {totalsText}
        </span>
      </div>

      {/* Expandable Item List Toggle */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="mt-2.5 flex w-full items-center justify-between rounded-xl bg-[#F8F6F2] px-3 py-2 text-xs font-semibold text-[#5D1916] transition hover:bg-[#F2EDE4]"
      >
        <span>ऑर्डर मधील उत्पादने पहा ({items.length})</span>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="mt-2 rounded-xl border border-[#F2EDE4] bg-[#FDFBF7] p-2.5">
          <ul className="space-y-1.5 text-xs text-[#222222]">
            {items.map((item, idx) => {
              const qty = item.quantity ?? item.qty ?? 0;
              return (
                <li
                  key={`${order.id}-${idx}`}
                  className="flex items-baseline justify-between gap-2"
                >
                  <span className="truncate">
                    <span className="font-semibold text-[#5D1916]">{idx + 1}.</span>{' '}
                    {item.nameMr}{' '}
                    {item.size && item.size !== 'Standard' && (
                      <span className="text-neutral-500">({item.size})</span>
                    )}
                  </span>
                  <span className="shrink-0 font-bold text-[#5D1916]">
                    {formatNumber(qty)} {getUnitDisplay(item.unit)}
                    {item.unit === 'kg' && item.packetCount != null
                      ? ` (${formatNumber(item.packetCount)} pkt)`
                      : ''}
                    {item.unit === 'packets' && item.weightKg != null
                      ? ` (${formatNumber(item.weightKg)} kg)`
                      : ''}
                  </span>
                </li>
              );
            })}
          </ul>

          {order.note && (
            <p className="mt-2 border-t border-[#EAE2D6] pt-1.5 text-xs text-neutral-600">
              <span className="font-bold text-[#5D1916]">टिप:</span> {order.note}
            </p>
          )}
        </div>
      )}

      {/* Action Buttons: Repeat Order & Delete */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onDeleteOrder(order.id)}
          className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-[#D32F2F] transition hover:bg-red-100 active:scale-95"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete</span>
        </button>

        <button
          type="button"
          onClick={() => onRepeatOrder(order)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#D32F2F] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#B71C1C] active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>पुन्हा ऑर्डर करा (Repeat Order)</span>
        </button>
      </div>
    </article>
  );
}

export default function OrderHistoryView({
  isOpen,
  onClose,
  history,
  onRepeatOrder,
  onDeleteOrder,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-slide-up flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#F8F6F2] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between bg-[#5D1916] px-4 py-3.5 text-white">
          <div>
            <h2 className="text-base font-bold">मागील ऑर्डर (Order History)</h2>
            <p className="text-xs text-[#F2C94C]">
              {history.length} सेव्ह ऑर्डर • Repeat दाबून पुन्हा ऑर्डर करा
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order history"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable History List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
          {history.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D7CFC1] bg-white p-8 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#5D1916]/30" />
              <p className="mt-2 text-sm font-bold text-[#222222]">
                अद्याप कोणतीही मागील ऑर्डर सेव्ह नाही
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                WhatsApp वर ऑर्डर पाठवल्यानंतर ती येथे आपोआप सेव्ह होईल.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 rounded-xl bg-[#D32F2F] px-4 py-2.5 text-xs font-bold text-white shadow-sm active:scale-95"
              >
                नवीन ऑर्डर बनवा
              </button>
            </div>
          ) : (
            history.map((order) => (
              <HistoryOrderCard
                key={order.id}
                order={order}
                onRepeatOrder={onRepeatOrder}
                onDeleteOrder={onDeleteOrder}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

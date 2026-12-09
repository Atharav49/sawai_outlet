import { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Send,
  Copy,
  Check,
  Store,
  Calendar,
  MessageSquareText,
} from 'lucide-react';
import {
  buildWhatsAppOrderMessage,
  formatDateDDMMYYYY,
  formatNumber,
  formatTotalsDisplay,
  getUnitDisplay,
} from '../utils/orderUtils';

export default function OrderReviewDrawer({
  isOpen,
  onClose,
  summary,
  defaultOutletName,
  onAdjustItem,
  onRemoveItem,
  onClearCart,
  onSendWhatsApp,
}) {
  const [outletName, setOutletName] = useState(defaultOutletName);
  const [orderDate, setOrderDate] = useState(() => formatDateDDMMYYYY());
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setOutletName(defaultOutletName || 'सवाई मसाले आउटलेट');
      setOrderDate(formatDateDDMMYYYY());
    }
  }, [isOpen, defaultOutletName]);

  if (!isOpen) return null;

  const messagePreview = buildWhatsAppOrderMessage({
    outletName,
    orderDate,
    summary,
    note,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messagePreview);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  const handleSubmit = () => {
    onSendWhatsApp({
      outletName: outletName.trim() || defaultOutletName || 'सवाई मसाले आउटलेट',
      orderDate: orderDate.trim() || formatDateDDMMYYYY(),
      note: note.trim(),
      message: messagePreview,
    });
    setNote('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-slide-up flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#F8F6F2] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between bg-[#5D1916] px-4 py-3.5 text-white">
          <div>
            <h2 className="text-base font-bold">ऑर्डर तपासा (Review Order)</h2>
            <p className="text-xs text-[#F2C94C]">
              {summary.itemCount} आयटम्स | एकूण: {formatTotalsDisplay(summary)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {summary.itemCount > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white/90 hover:bg-white/20 active:scale-95"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close review drawer"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
          {/* Outlet Name & Date */}
          <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E5DDD0] bg-white p-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#5D1916]">
                <Store className="h-3.5 w-3.5" />
                <span>दुकान नाव (Outlet Name)</span>
              </label>
              <input
                type="text"
                value={outletName}
                onChange={(e) => setOutletName(e.target.value)}
                placeholder="सवाई मसाले आउटलेट"
                className="w-full rounded-xl border border-[#D7CFC1] bg-[#F8F6F2] px-3 py-2 text-sm font-semibold text-[#222222] focus:border-[#5D1916] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#5D1916]">
                <Calendar className="h-3.5 w-3.5" />
                <span>तारीख (Order Date)</span>
              </label>
              <input
                type="text"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                placeholder="DD/MM/YYYY"
                className="w-full rounded-xl border border-[#D7CFC1] bg-[#F8F6F2] px-3 py-2 text-sm font-semibold text-[#222222] focus:border-[#5D1916] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Itemized List */}
          {summary.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D7CFC1] bg-white p-8 text-center">
              <p className="text-sm font-semibold text-neutral-600">
                ऑर्डरमध्ये सध्या कोणतेही उत्पादन नाही.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {summary.items.map((item, idx) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#E5DDD0] bg-white p-3 shadow-2xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-1.5">
                      <span className="mt-0.5 text-xs font-bold text-[#5D1916]">
                        {idx + 1}.
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold leading-snug text-[#222222]">
                          {item.nameMr}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                          {item.size && item.size !== 'Standard' && (
                            <span className="rounded bg-[#5D1916]/10 px-1.5 py-0.5 font-bold text-[#5D1916]">
                              {item.size}
                            </span>
                          )}
                          <span className="font-bold text-[#D32F2F]">
                            {formatNumber(item.qty)} {getUnitDisplay(item.unit)}
                          </span>
                          {item.unit === 'kg' && item.packetCount !== null && (
                            <span className="rounded bg-[#F2C94C]/35 px-1.5 py-0.5 font-semibold text-[#5D1916]">
                              {formatNumber(item.packetCount)} pkt
                            </span>
                          )}
                          {item.unit === 'packets' && item.weightKg !== null && (
                            <span className="rounded bg-[#F2C94C]/35 px-1.5 py-0.5 font-semibold text-[#5D1916]">
                              {formatNumber(item.weightKg)} kg
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick + / - and Delete */}
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onAdjustItem(item.productId, item.size, -1, item.unit)}
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D7CFC1] bg-[#F8F6F2] text-[#222222] active:scale-95"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustItem(item.productId, item.size, 1, item.unit)}
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#5D1916]/25 bg-[#F8F6F2] text-[#5D1916] active:scale-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      aria-label="Remove item"
                      className="ml-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#D32F2F] hover:bg-red-100 active:scale-95"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Special Note */}
          <div className="rounded-2xl border border-[#E5DDD0] bg-white p-3">
            <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#5D1916]">
              <MessageSquareText className="h-3.5 w-3.5" />
              <span>Special Note / विशेष सूचना (ऐच्छिक)</span>
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="उदा. सकाळी लवकर माल पाठवा / गाडी सोबत बिल पाठवा..."
              className="w-full resize-none rounded-xl border border-[#D7CFC1] bg-[#F8F6F2] px-3 py-2 text-sm text-[#222222] placeholder:text-neutral-400 focus:border-[#5D1916] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Compact Preview */}
          {summary.items.length > 0 && (
            <details className="rounded-2xl border border-[#E5DDD0] bg-white p-3">
              <summary className="cursor-pointer text-xs font-bold text-[#5D1916]">
                WhatsApp मेसेज प्रिव्ह्यू पहा (Message Preview)
              </summary>
              <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-[#F8F6F2] p-2.5 text-xs leading-relaxed text-[#222222] font-sans">
                {messagePreview}
              </pre>
            </details>
          )}
        </div>

        {/* Sticky Drawer Footer */}
        <div className="border-t border-[#E0D8CA] bg-white p-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={summary.items.length === 0}
              onClick={handleCopy}
              className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D7CFC1] bg-[#F8F6F2] px-3.5 py-3 text-xs font-bold text-[#5D1916] transition active:scale-95 disabled:opacity-40"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-700" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={summary.items.length === 0}
              onClick={handleSubmit}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D32F2F] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#B71C1C] active:scale-95 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
              <span>Send Order on WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

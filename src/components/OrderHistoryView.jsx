import { useState, useEffect, useRef } from 'react';
import {
  X,
  RotateCcw,
  Trash2,
  Calendar,
  Store,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Images,
  Download,
  Send,
  Loader2,
  AlertTriangle,
  Check,
} from 'lucide-react';
import {
  buildWhatsAppOrderMessage,
  calculatePacketCount,
  calculateWeightKgFromPackets,
  formatDateDDMMYYYY,
  formatDateTimeReadable,
  formatNumber,
  formatTotalsDisplay,
  getUnitDisplay,
  sanitizePhoneNumber,
} from '../utils/orderUtils';
import {
  downloadImageFiles,
  generateOrderSlipPngFiles,
} from '../utils/slipImageGenerator';
import OrderSlipPages, { paginateSlipItems } from './OrderSlipImage';

function extractOrderDateDDMMYYYY(order) {
  if (typeof order?.orderDate === 'string' && order.orderDate.trim()) {
    return order.orderDate.trim();
  }
  if (typeof order?.date === 'string') {
    const match = order.date.match(/(\d{1,2}\/\d{1,2}\/\d{4})/);
    if (match) return match[1];
  }
  if (order?.createdAt) {
    return formatDateDDMMYYYY(new Date(order.createdAt));
  }
  return formatDateDDMMYYYY();
}

function normalizeHistoryItems(items = []) {
  return (Array.isArray(items) ? items : []).map((item) => {
    const qty = item.qty ?? item.quantity ?? 0;
    const packetCount =
      item.packetCount !== undefined
        ? item.packetCount
        : item.unit === 'kg'
        ? calculatePacketCount(qty, item.size)
        : null;
    const weightKg =
      item.weightKg !== undefined
        ? item.weightKg
        : item.unit === 'packets'
        ? calculateWeightKgFromPackets(qty, item.size)
        : null;
    return {
      ...item,
      qty,
      packetCount,
      weightKg,
    };
  });
}

function HistoryOrderCard({
  order,
  pendingItemsMap,
  onTogglePendingItem,
  onUpdatePendingNote,
  onRepeatOrder,
  onDeleteOrder,
  onPreviewSlips,
}) {
  const [expanded, setExpanded] = useState(false);

  const items = normalizeHistoryItems(order.items);
  const itemCount = order.summary?.itemCount ?? items.length;
  const orderDate = extractOrderDateDDMMYYYY(order);
  const totalsText = formatTotalsDisplay({
    totalKg: order.totalWeightKg ?? order.summary?.totalKg ?? 0,
    totalPkts: order.totalPackets ?? order.summary?.totalPkts ?? 0,
    totalBoxes: order.totalBoxes ?? order.summary?.totalBoxes ?? 0,
  });
  const displayDate =
    order.date || (order.createdAt ? formatDateTimeReadable(order.createdAt) : '');

  const orderPendingCount = items.reduce((count, item) => {
    const key = `${order.id}__${item.productId}__${item.size}`;
    return pendingItemsMap.has(key) ? count + 1 : count;
  }, 0);

  return (
    <article className="rounded-2xl border border-[#E6DFD3] bg-white p-3.5 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#5D1916]">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>{displayDate}</span>
            <span className="rounded bg-[#7A1D20] px-1.5 py-0.5 text-[10px] font-bold text-white">
              {order.brandMr || order.brand || 'सवाई मसाले'}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-neutral-600">
            <Store className="h-3 w-3 shrink-0" />
            <span className="truncate">{order.outletName}</span>
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <span className="rounded bg-[#F5EAD4] px-2 py-0.5 text-xs font-medium text-[#8C621C]">
            {itemCount} {itemCount === 1 ? 'Item' : 'Items'} • {totalsText}
          </span>
          {orderPendingCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-[#7A1D20] border border-[#D9A036]/60">
              <AlertTriangle className="h-3 w-3 text-[#D9A036]" />
              <span>{orderPendingCount} बाकी</span>
            </span>
          )}
        </div>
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
          <ul className="space-y-2 text-xs text-[#222222]">
            {items.map((item, idx) => {
              const pendingId = `${order.id}__${item.productId}__${item.size}`;
              const pendingEntry = pendingItemsMap.get(pendingId);
              const isPending = Boolean(pendingEntry);

              return (
                <li
                  key={`${order.id}-${idx}`}
                  className={`rounded-lg p-2 transition ${
                    isPending
                      ? 'border border-[#D9A036] bg-[#FAF6EE]'
                      : 'border border-transparent'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 flex-1">
                      <span className="font-semibold text-[#5D1916]">{idx + 1}.</span>{' '}
                      <span className="font-medium">{item.nameMr}</span>{' '}
                      {item.size && item.size !== 'Standard' && (
                        <span className="text-neutral-500">({item.size})</span>
                      )}
                    </span>
                    <span className="shrink-0 font-bold text-[#5D1916]">
                      {formatNumber(item.qty)} {getUnitDisplay(item.unit)}
                      {item.unit === 'kg' && item.packetCount != null
                        ? ` (${formatNumber(item.packetCount)} pkt)`
                        : ''}
                      {item.unit === 'packets' && item.weightKg != null
                        ? ` (${formatNumber(item.weightKg)} kg)`
                        : ''}
                    </span>
                  </div>

                  {/* Mark Missing / Not Received Toggle */}
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onTogglePendingItem({
                          id: pendingId,
                          orderId: order.id,
                          orderDate,
                          brand: order.brand || item.brand || '',
                          productId: item.productId,
                          nameMr: item.nameMr,
                          size: item.size,
                          orderedQty: item.qty,
                          orderedUnit: item.unit,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-bold transition active:scale-95 ${
                        isPending
                          ? 'bg-[#D9A036] text-[#1A120B]'
                          : 'border border-[#DCD3C1] bg-white text-[#7A7065] hover:border-[#D9A036] hover:text-[#521412]'
                      }`}
                    >
                      <span
                        className={`flex h-3.5 w-3.5 items-center justify-center rounded-xs border ${
                          isPending
                            ? 'border-[#1A120B] bg-[#1A120B] text-white'
                            : 'border-[#B8AEA0] bg-white'
                        }`}
                      >
                        {isPending && <Check className="h-2.5 w-2.5" />}
                      </span>
                      <span>न मिळालेले (Not Received / Pending)</span>
                    </button>
                  </div>

                  {/* Optional Short Note Input when marked pending */}
                  {isPending && (
                    <div className="mt-1.5">
                      <input
                        type="text"
                        value={pendingEntry.note || ''}
                        onChange={(e) =>
                          onUpdatePendingNote(pendingId, e.target.value)
                        }
                        placeholder="टीप लिहा: उदा. 2 kg बाकी किंवा स्टॉक नसल्याने आले नाही"
                        className="w-full rounded-lg border border-[#D4A537]/70 bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#1A120B] placeholder:text-[#7A7065] focus:border-[#521412] focus:outline-none"
                      />
                    </div>
                  )}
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

      {/* Action Buttons: Delete, PNG Slips, Repeat Order */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onDeleteOrder(order.id)}
          aria-label="Delete order"
          className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-xs font-bold text-[#D32F2F] transition hover:bg-red-100 active:scale-95"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete</span>
        </button>

        <button
          type="button"
          onClick={() => onPreviewSlips(order)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#DCD3C1] bg-[#F3EDE2] px-3 py-2 text-xs font-bold text-[#3D3126] transition hover:bg-[#EAE0CE] active:scale-95"
        >
          <Images className="h-3.5 w-3.5 text-[#7A1D20]" />
          <span>स्लिप इमेज</span>
        </button>

        <button
          type="button"
          onClick={() => onRepeatOrder(order)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D9A036] px-3 py-2 text-xs font-bold text-[#1A120B] shadow-sm transition hover:bg-[#C28923] active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>पुन्हा ऑर्डर करा</span>
        </button>
      </div>
    </article>
  );
}

function HistorySlipPreviewOverlay({
  order,
  brandSuppliers = [],
  whatsappNumber,
  onClose,
  onNotify,
}) {
  const [preparedFiles, setPreparedFiles] = useState([]);
  const [isPreparingSlips, setIsPreparingSlips] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [currentSlipIndex, setCurrentSlipIndex] = useState(0);
  const pageRefs = useRef([]);
  const generationIdRef = useRef(0);

  const items = order ? normalizeHistoryItems(order.items) : [];
  const orderDate = order ? extractOrderDateDDMMYYYY(order) : '';
  const slipCount = paginateSlipItems(items).length;

  useEffect(() => {
    if (!order || items.length === 0) {
      setPreparedFiles([]);
      setIsPreparingSlips(false);
      setCurrentSlipIndex(0);
      return;
    }

    const requestId = ++generationIdRef.current;
    setIsPreparingSlips(true);
    setCurrentSlipIndex(0);

    const timer = window.setTimeout(async () => {
      try {
        const files = await generateOrderSlipPngFiles({
          pageElements: pageRefs.current.slice(0, slipCount),
        });
        if (generationIdRef.current === requestId) {
          setPreparedFiles(files);
        }
      } catch {
        if (generationIdRef.current === requestId) {
          setPreparedFiles([]);
        }
      } finally {
        if (generationIdRef.current === requestId) {
          setIsPreparingSlips(false);
        }
      }
    }, 80);

    return () => {
      window.clearTimeout(timer);
    };
  }, [order, slipCount]);

  if (!order) return null;

  const openDirectWhatsAppText = () => {
    const totalKg = Number(order.totalWeightKg ?? order.summary?.totalKg ?? 0);
    const totalPkts = Number(order.totalPackets ?? order.summary?.totalPkts ?? 0);
    const totalBoxes = Number(order.totalBoxes ?? order.summary?.totalBoxes ?? 0);
    const brandMr = order.brandMr || order.brand || 'सवाई मसाले';

    const orderText = buildWhatsAppOrderMessage({
      brandMr,
      outletName: order.outletName,
      orderDate,
      summary: {
        items,
        itemCount: items.length,
        totalKg,
        totalPkts,
        totalBoxes,
      },
      note: order.note,
    });

    const supplierPhone =
      brandSuppliers.find((b) => b.brand === order.brand)?.whatsappNumber ||
      whatsappNumber;
    const phone = sanitizePhoneNumber(supplierPhone);
    if (!phone) {
      onNotify?.('या ब्रँडचा WhatsApp नंबर सेटिंग्जमध्ये सेव्ह करा.');
      return;
    }

    onNotify?.('WhatsApp उघडत आहे...');
    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(orderText)}`;
    const popup = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (!popup) {
      window.location.href = waUrl;
    }
  };

  const handleManualSaveSlips = async () => {
    if (isPreparingSlips || items.length === 0) return;
    try {
      const files =
        preparedFiles.length > 0
          ? preparedFiles
          : await generateOrderSlipPngFiles({
              pageElements: pageRefs.current.slice(0, slipCount),
            });
      downloadImageFiles(files);
      onNotify?.(
        files.length > 1
          ? `${files.length} स्लिप इमेजेस सेव्ह झाल्या!`
          : 'स्लिप इमेज सेव्ह झाली!'
      );
    } catch {
      onNotify?.('स्लिप इमेज सेव्ह करताना त्रुटी आली.');
    }
  };

  const handleShareSlips = async () => {
    if (isPreparingSlips || isSharing || items.length === 0) return;

    const slipFile = preparedFiles[currentSlipIndex] || preparedFiles[0];
    const canShareFile =
      Boolean(slipFile) &&
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [slipFile] });

    if (canShareFile) {
      setIsSharing(true);
      try {
        await navigator.share({
          files: [slipFile],
          title:
            preparedFiles.length > 1
              ? `Sawai Masale Order (Slip ${currentSlipIndex + 1}/${preparedFiles.length})`
              : 'Sawai Masale Order',
        });

        const nextIdx = currentSlipIndex + 1;
        if (nextIdx < preparedFiles.length) {
          setCurrentSlipIndex(nextIdx);
          onNotify?.(
            `Slip ${currentSlipIndex + 1} पाठवली! आता Slip ${nextIdx + 1} पाठवा.`
          );
          return;
        }

        setCurrentSlipIndex(0);
        onNotify?.('ऑर्डर स्लिप शेअर केली!');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') {
          onNotify?.('शेअर रद्द केले.');
          return;
        }
      } finally {
        setIsSharing(false);
      }
    }

    openDirectWhatsAppText();
  };

  const primaryLabel = isPreparingSlips
    ? 'स्लिप तयार होत आहे...'
    : isSharing
    ? 'WhatsApp उघडत आहे...'
    : preparedFiles.length > 1 && currentSlipIndex > 0
    ? `पुढची स्लिप पाठवा (Slip ${currentSlipIndex + 1}/${preparedFiles.length})`
    : preparedFiles.length > 1
    ? `WhatsApp वर स्लिप पाठवा (Slip 1/${preparedFiles.length})`
    : 'WhatsApp वर स्लिप पाठवा';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      {/* Off-screen fixed-560px 20-item capture containers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 opacity-100"
      >
        <OrderSlipPages
          pageRefs={pageRefs}
          items={items}
          brandMr={order.brandMr || order.brand || 'सवाई मसाले'}
          outletName={order.outletName}
          orderDate={orderDate}
          note={order.note}
        />
      </div>

      <div
        className="animate-slide-up flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#F3EDE2] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#7A1D20] px-4 py-3.5 text-white">
          <div>
            <h3 className="text-base font-bold">ऑर्डर स्लिप (PNG Slips)</h3>
            <p className="text-xs text-[#F5EAD4]">
              {orderDate} • {slipCount} {slipCount === 1 ? 'Slip' : 'Slips'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close slip preview"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-3.5">
          <div className="overflow-x-auto rounded-xl border border-[#DCD3C1] bg-[#E8DFD0]/50 p-2">
            <div className="min-w-[560px]">
              <OrderSlipPages
                items={items}
                brandMr={order.brandMr || order.brand || 'सवाई मसाले'}
                outletName={order.outletName}
                orderDate={orderDate}
                note={order.note}
                gap={12}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-[#E0D8CA] bg-white p-3.5">
          <button
            type="button"
            disabled={isPreparingSlips || isSharing}
            onClick={handleShareSlips}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D9A036] px-4 py-3 text-sm font-bold text-[#1A120B] shadow-sm transition hover:bg-[#C28923] active:scale-95 disabled:opacity-50"
          >
            {isPreparingSlips || isSharing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>{primaryLabel}</span>
          </button>

          <button
            type="button"
            disabled={isPreparingSlips || isSharing}
            onClick={handleManualSaveSlips}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#DCD3C1] bg-[#F3EDE2] px-4 py-2 text-xs font-bold text-[#3D3126] transition hover:bg-[#EAE0CE] active:scale-95 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>इमेज सेव्ह करा (Save Slip Image)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderHistoryView({
  isOpen,
  onClose,
  history,
  activeBrand = 'Sawai',
  brandSuppliers = [],
  pendingItems = [],
  onTogglePendingItem,
  onUpdatePendingNote,
  whatsappNumber,
  onRepeatOrder,
  onDeleteOrder,
  onNotify,
}) {
  const [previewOrder, setPreviewOrder] = useState(null);

  if (!isOpen) return null;

  const pendingItemsMap = new Map(pendingItems.map((p) => [p.id, p]));

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
        onClick={onClose}
      >
        <div
          className="animate-slide-up flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#F3EDE2] shadow-2xl sm:rounded-3xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between bg-[#7A1D20] px-4 py-3.5 text-white">
            <div>
              <h2 className="text-base font-bold">मागील ऑर्डर (Order History)</h2>
              <p className="text-xs text-[#F5EAD4]">
                {activeBrand} — {history.length} सेव्ह ऑर्डर • स्लिप पहा किंवा पुन्हा ऑर्डर करा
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
                  या ब्रँडसाठी अद्याप कोणतीही ऑर्डर नाही
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  No orders for {activeBrand} yet • WhatsApp वर ऑर्डर पाठवल्यानंतर ती येथे आपोआप सेव्ह होईल.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 rounded-lg bg-[#D9A036] px-4 py-2.5 text-xs font-bold text-[#1A120B] shadow-sm hover:bg-[#C28923] active:scale-95"
                >
                  नवीन ऑर्डर बनवा
                </button>
              </div>
            ) : (
              history.map((order) => (
                <HistoryOrderCard
                  key={order.id}
                  order={order}
                  pendingItemsMap={pendingItemsMap}
                  onTogglePendingItem={onTogglePendingItem}
                  onUpdatePendingNote={onUpdatePendingNote}
                  onRepeatOrder={onRepeatOrder}
                  onDeleteOrder={onDeleteOrder}
                  onPreviewSlips={setPreviewOrder}
                />
              ))
            )}
          </div>
        </div>
      </div>

      <HistorySlipPreviewOverlay
        order={previewOrder}
        brandSuppliers={brandSuppliers}
        whatsappNumber={whatsappNumber}
        onClose={() => setPreviewOrder(null)}
        onNotify={onNotify}
      />
    </>
  );
}

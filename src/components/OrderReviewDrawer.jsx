import { useState, useEffect, useRef } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Send,
  Download,
  Loader2,
  Store,
  Calendar,
  MessageSquareText,
  Images,
  AlertTriangle,
  Check,
} from 'lucide-react';
import {
  buildWhatsAppOrderMessage,
  formatDateDDMMYYYY,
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

export default function OrderReviewDrawer({
  isOpen,
  onClose,
  summary,
  activeBrandInfo,
  defaultOutletName,
  whatsappNumber,
  pendingItems = [],
  includePendingInNextOrder = false,
  onToggleIncludePending,
  onSaveBrandNumber,
  onAdjustItem,
  onRemoveItem,
  onClearCart,
  onSaveOrderRecord,
  onNotify,
}) {
  const [outletName, setOutletName] = useState(defaultOutletName);
  const [orderDate, setOrderDate] = useState(() => formatDateDDMMYYYY());
  const [note, setNote] = useState('');
  const [preparedFiles, setPreparedFiles] = useState([]);
  const [isPreparingSlips, setIsPreparingSlips] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [currentSlipIndex, setCurrentSlipIndex] = useState(0);
  const [showNumberPrompt, setShowNumberPrompt] = useState(false);
  const [missingNumberInput, setMissingNumberInput] = useState('');
  const pageRefs = useRef([]);
  const generationIdRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      setOutletName(defaultOutletName || 'ओम साई किराणा • सवाई आउटलेट');
      setOrderDate(formatDateDDMMYYYY());
      setCurrentSlipIndex(0);
      setIsSharing(false);
      setShowNumberPrompt(false);
      setMissingNumberInput('');
    } else {
      setPreparedFiles([]);
      setIsPreparingSlips(false);
      setCurrentSlipIndex(0);
      setShowNumberPrompt(false);
    }
  }, [isOpen, defaultOutletName]);

  const cleanOutlet =
    outletName.trim() || defaultOutletName || 'ओम साई किराणा • सवाई आउटलेट';
  const cleanDate = orderDate.trim() || formatDateDDMMYYYY();
  const cleanNote = note.trim();
  const brandMr = activeBrandInfo?.brandMr || 'सवाई मसाले';
  const brandKey = activeBrandInfo?.brand || 'Sawai';
  const includedPendingItems = includePendingInNextOrder ? pendingItems : [];
  const slipCount = paginateSlipItems(summary.items).length;

  // Pre-generate 20-item PNG slip File objects on open / order changes
  // so navigator.share executes synchronously within the user tap gesture.
  useEffect(() => {
    if (!isOpen || summary.items.length === 0) {
      setPreparedFiles([]);
      setIsPreparingSlips(false);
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
  }, [
    isOpen,
    summary.items,
    brandMr,
    cleanOutlet,
    cleanDate,
    cleanNote,
    slipCount,
    includePendingInNextOrder,
    pendingItems,
  ]);

  if (!isOpen) return null;

  const messagePreview = buildWhatsAppOrderMessage({
    brandMr,
    outletName: cleanOutlet,
    orderDate: cleanDate,
    summary,
    note: cleanNote,
    pendingItems: includedPendingItems,
  });

  const openDirectWhatsAppFallback = (overridePhone) => {
    const phone = sanitizePhoneNumber(overridePhone ?? whatsappNumber);
    if (!phone) {
      setShowNumberPrompt(true);
      return;
    }

    onSaveOrderRecord({
      outletName: cleanOutlet,
      orderDate: cleanDate,
      note: cleanNote,
      message: messagePreview,
      toastMessage: 'ऑर्डर सेव्ह झाली! WhatsApp उघडत आहे...',
    });
    setNote('');

    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(messagePreview)}`;
    const popup = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (!popup) {
      window.location.href = waUrl;
    }
  };

  const handleManualSaveImages = async () => {
    if (summary.items.length === 0 || isPreparingSlips) return;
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

  const executeSendSlip = async (overridePhone) => {
    if (summary.items.length === 0 || isPreparingSlips || isSharing) return;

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
              ? `${brandMr} Order (Slip ${currentSlipIndex + 1}/${preparedFiles.length})`
              : `${brandMr} Order`,
        });

        const nextIdx = currentSlipIndex + 1;
        if (nextIdx < preparedFiles.length) {
          setCurrentSlipIndex(nextIdx);
          onNotify?.(
            `Slip ${currentSlipIndex + 1} पाठवली! आता Slip ${nextIdx + 1} पाठवण्यासाठी बटण दाबा.`
          );
          return;
        }

        onSaveOrderRecord({
          outletName: cleanOutlet,
          orderDate: cleanDate,
          note: cleanNote,
          message: messagePreview,
          toastMessage: 'ऑर्डर स्लिप पाठवली व हिस्ट्रीमध्ये सेव्ह झाली!',
        });
        setNote('');
        return;
      } catch (shareErr) {
        if (shareErr?.name === 'AbortError') {
          onNotify?.('शेअर रद्द केले.');
          return;
        }
      } finally {
        setIsSharing(false);
      }
    }

    openDirectWhatsAppFallback(overridePhone);
  };

  const handleSendSlip = async () => {
    if (summary.items.length === 0 || isPreparingSlips || isSharing) return;
    const savedDigits = sanitizePhoneNumber(whatsappNumber);
    if (!savedDigits && !showNumberPrompt) {
      setShowNumberPrompt(true);
      return;
    }
    await executeSendSlip(savedDigits);
  };

  const handleSaveMissingNumberAndSend = async (e) => {
    e.preventDefault();
    const cleaned = sanitizePhoneNumber(missingNumberInput);
    if (!cleaned || cleaned.length < 10) {
      onNotify?.('कृपया वैध 10 अंकी WhatsApp नंबर टाका.');
      return;
    }
    onSaveBrandNumber?.(brandKey, cleaned);
    setShowNumberPrompt(false);
    await executeSendSlip(cleaned);
  };

  const primaryButtonLabel = isPreparingSlips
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      {/* Off-screen fixed-560px 20-item Slip Containers for crisp html2canvas capture */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 opacity-100"
      >
        <OrderSlipPages
          pageRefs={pageRefs}
          items={summary.items}
          brandMr={brandMr}
          outletName={cleanOutlet}
          orderDate={cleanDate}
          note={cleanNote}
          pendingItems={includedPendingItems}
        />
      </div>

      <div
        className="animate-slide-up flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#F3EDE2] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between bg-[#7A1D20] px-4 py-3.5 text-white">
          <div>
            <h2 className="text-base font-bold">
              ऑर्डर तपासा ({brandMr})
            </h2>
            <p className="text-xs text-[#F5EAD4]">
              {summary.itemCount} आयटम्स | एकूण: {formatTotalsDisplay(summary)} •{' '}
              {slipCount} {slipCount === 1 ? 'Slip' : 'Slips'}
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
                placeholder="ओम साई किराणा • सवाई आउटलेट"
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
                            <span className="rounded border border-[#D5CBB9] bg-transparent px-2 py-0.5 font-medium text-[#2C2117]">
                              {item.size}
                            </span>
                          )}
                          <span className="font-bold text-[#7A1D20]">
                            {formatNumber(item.qty)} {getUnitDisplay(item.unit)}
                          </span>
                          {item.unit === 'kg' && item.packetCount !== null && (
                            <span className="rounded bg-[#F5EAD4] px-2 py-0.5 text-xs font-medium text-[#8C621C]">
                              {formatNumber(item.packetCount)} pkt
                            </span>
                          )}
                          {item.unit === 'packets' && item.weightKg !== null && (
                            <span className="rounded bg-[#F5EAD4] px-2 py-0.5 text-xs font-medium text-[#8C621C]">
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

          {/* Optional Pending Items Inclusion Toggle */}
          {pendingItems.length > 0 && (
            <div className="rounded-2xl border border-[#D9A036] bg-[#FAF6EE] p-3">
              <button
                type="button"
                onClick={onToggleIncludePending}
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-[#521412]">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[#D9A036]" />
                  <span>
                    मागील बाकी माल ({pendingItems.length} आयटम्स) स्लिपवर जोडा
                  </span>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                    includePendingInNextOrder
                      ? 'border-[#1A120B] bg-[#D9A036] text-[#1A120B]'
                      : 'border-[#B8AEA0] bg-white'
                  }`}
                >
                  {includePendingInNextOrder && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            </div>
          )}

          {/* Live Chunked Order Slip Preview */}
          {summary.items.length > 0 && (
            <details className="rounded-2xl border border-[#E5DDD0] bg-white p-3">
              <summary className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#7A1D20]">
                <Images className="h-4 w-4" />
                <span>
                  Slip Preview (पावती प्रिव्ह्यू • {slipCount}{' '}
                  {slipCount === 1 ? 'Image' : 'Images'})
                </span>
              </summary>
              <div className="mt-2.5 overflow-x-auto rounded-xl border border-[#E8DFD0] bg-[#E8DFD0]/40 p-2">
                <div className="min-w-[560px]">
                  <OrderSlipPages
                    items={summary.items}
                    brandMr={brandMr}
                    outletName={cleanOutlet}
                    orderDate={cleanDate}
                    note={cleanNote}
                    pendingItems={includedPendingItems}
                    gap={12}
                  />
                </div>
              </div>
            </details>
          )}
        </div>

        {/* Sticky Drawer Footer */}
        <div className="space-y-2 border-t border-[#E0D8CA] bg-white p-3.5">
          {showNumberPrompt && (
            <form
              onSubmit={handleSaveMissingNumberAndSend}
              className="space-y-2 rounded-xl border border-[#D9A036] bg-[#FAF6EE] p-3"
            >
              <p className="text-xs font-bold text-[#521412]">
                {brandMr} ({brandKey}) वितरकाचा WhatsApp नंबर सेव्ह केलेला नाही:
              </p>
              <div className="flex gap-2">
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  value={missingNumberInput}
                  onChange={(e) => setMissingNumberInput(e.target.value)}
                  placeholder="10-digit WhatsApp number"
                  className="flex-1 rounded-lg border border-[#D7CFC1] bg-white px-2.5 py-2 text-xs font-bold text-[#1A120B] focus:border-[#7A1D20] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#D9A036] px-3 py-2 text-xs font-bold text-[#1A120B] hover:bg-[#C28923]"
                >
                  सेव्ह व पाठवा
                </button>
              </div>
            </form>
          )}

          <button
            type="button"
            disabled={summary.items.length === 0 || isPreparingSlips || isSharing}
            onClick={handleSendSlip}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D9A036] px-4 py-3 text-sm font-bold text-[#1A120B] shadow-sm transition hover:bg-[#C28923] active:scale-95 disabled:opacity-50"
          >
            {isPreparingSlips || isSharing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>{primaryButtonLabel}</span>
          </button>

          <button
            type="button"
            disabled={summary.items.length === 0 || isPreparingSlips || isSharing}
            onClick={handleManualSaveImages}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#DCD3C1] bg-[#F3EDE2] px-3.5 py-2 text-xs font-bold text-[#3D3126] transition hover:bg-[#EAE0CE] active:scale-95 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            <span>इमेज सेव्ह करा (Save Slip Image)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

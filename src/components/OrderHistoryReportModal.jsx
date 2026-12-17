import { useState, useEffect, useMemo } from 'react';
import {
  X,
  ShoppingCart,
  Search,
  FileText,
  Download,
  Loader2,
  CalendarRange,
} from 'lucide-react';
import {
  extractOrderDateISO,
  formatTotalsDisplay,
  getCurrentMonthDateRange,
} from '../utils/orderUtils';
import { generateOrdersPdfReport } from '../utils/pdfReportGenerator';

export default function OrderHistoryReportModal({
  isOpen,
  isClosing,
  modalRef,
  backdropRef,
  onClose,
  orders = [],
  activeBrand = 'Sawai',
  outletName = 'Sawai Masale, Tulshibaug',
  pendingItemsMap,
  onTogglePendingItem,
  onUpdatePendingNote,
  onRepeatOrder,
  onDeleteOrder,
  onPreviewSlips,
  onNotify,
  OrderCardComponent,
}) {
  const initialRange = useMemo(() => getCurrentMonthDateRange(), []);
  const [fromDate, setFromDate] = useState(initialRange.fromDate);
  const [toDate, setToDate] = useState(initialRange.toDate);
  const [appliedFrom, setAppliedFrom] = useState(initialRange.fromDate);
  const [appliedTo, setAppliedTo] = useState(initialRange.toDate);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const range = getCurrentMonthDateRange();
      setFromDate(range.fromDate);
      setToDate(range.toDate);
      setAppliedFrom(range.fromDate);
      setAppliedTo(range.toDate);
      setIsGeneratingPdf(false);
    }
  }, [isOpen]);

  const filteredOrders = useMemo(() => {
    return (Array.isArray(orders) ? orders : []).filter((order) => {
      const iso = extractOrderDateISO(order);
      if (!iso) return true;
      if (appliedFrom && iso < appliedFrom) return false;
      if (appliedTo && iso > appliedTo) return false;
      return true;
    });
  }, [orders, appliedFrom, appliedTo]);

  const rangeTotals = useMemo(() => {
    return filteredOrders.reduce(
      (acc, o) => {
        acc.totalKg += Number(o.totalWeightKg ?? o.summary?.totalKg ?? 0);
        acc.totalPkts += Number(o.totalPackets ?? o.summary?.totalPkts ?? 0);
        acc.totalBoxes += Number(o.totalBoxes ?? o.summary?.totalBoxes ?? 0);
        return acc;
      },
      { totalKg: 0, totalPkts: 0, totalBoxes: 0 }
    );
  }, [filteredOrders]);

  if (!isOpen) return null;

  const handleApplyDateFilter = (e) => {
    e?.preventDefault();
    if (fromDate && toDate && fromDate > toDate) {
      onNotify?.('कृपया योग्य तारीख निवडा (From Date cannot be after To Date)');
      return;
    }
    setAppliedFrom(fromDate);
    setAppliedTo(toDate);
  };

  const handleDownloadPdf = async () => {
    if (filteredOrders.length === 0) {
      onNotify?.('निवडलेल्या तारखांमध्ये एकही ऑर्डर नाही.');
      return;
    }
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      const filename = await generateOrdersPdfReport({
        orders: filteredOrders,
        activeBrand,
        outletName,
        fromDate: appliedFrom || fromDate,
        toDate: appliedTo || toDate,
      });
      onNotify?.(`PDF डाउनलोड झाले: ${filename}`);
    } catch {
      onNotify?.('PDF तयार करताना अडचण आली. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div
      ref={backdropRef}
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-4 ${
        isClosing ? 'pointer-events-none' : ''
      }`}
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-report-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-2xl origin-center flex-col overflow-hidden rounded-3xl border border-[#F2C94C]/75 bg-[#F3EDE2] shadow-2xl will-change-transform"
      >
        {/* Header: Maroon #521412 with gold cart icon, vertical divider, title & subtitle */}
        <div className="flex items-center justify-between bg-[#521412] px-4 py-3.5 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <ShoppingCart className="h-6 w-6 shrink-0 text-[#F2C94C]" strokeWidth={2.2} />
            <span className="h-8 w-px shrink-0 bg-white/25" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="order-report-modal-title"
                className="truncate text-base font-bold leading-tight text-white"
              >
                Order History
              </h2>
              <p className="mt-0.5 truncate text-xs font-medium text-[#F2C94C]/90">
                View your past orders
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Order History Report"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20 hover:text-[#F2C94C] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Warm-Cream Date Picker Toolbar */}
        <form
          onSubmit={handleApplyDateFilter}
          className="border-b border-[#E5DEC9] bg-[#FAF6EE] px-3.5 py-3"
        >
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div>
              <label
                htmlFor="report-from-date"
                className="mb-1 block text-[11px] font-bold text-[#521412]"
              >
                From Date
              </label>
              <input
                id="report-from-date"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#DCD3C1] bg-white px-3 text-xs font-semibold text-[#1A120B] focus:border-[#521412] focus:outline-none focus:ring-2 focus:ring-[#F2C94C]/50"
              />
            </div>

            <div>
              <label
                htmlFor="report-to-date"
                className="mb-1 block text-[11px] font-bold text-[#521412]"
              >
                To Date
              </label>
              <input
                id="report-to-date"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-[#DCD3C1] bg-white px-3 text-xs font-semibold text-[#1A120B] focus:border-[#521412] focus:outline-none focus:ring-2 focus:ring-[#F2C94C]/50"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#F2C94C] px-4 text-xs font-extrabold text-[#521412] shadow-sm transition hover:bg-[#eab82a] active:scale-95"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span>View Orders</span>
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#521412]">
            <span>
              {activeBrand} • {filteredOrders.length}{' '}
              {filteredOrders.length === 1 ? 'Order' : 'Orders'}
            </span>
            {filteredOrders.length > 0 && (
              <span className="rounded-full bg-[#F5EAD4] px-2.5 py-0.5 text-[#8C621C]">
                Total: {formatTotalsDisplay(rangeTotals)}
              </span>
            )}
          </div>
        </form>

        {/* Filtered Orders List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D7CFC1] bg-white p-8 text-center">
              <CalendarRange className="mx-auto h-10 w-10 text-[#521412]/30" />
              <p className="mt-2 text-sm font-bold text-[#222222]">
                निवडलेल्या तारखांमध्ये ऑर्डर नाहीत
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                No orders found for {activeBrand} between {appliedFrom} and {appliedTo}.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <OrderCardComponent
                key={order.id}
                order={order}
                pendingItemsMap={pendingItemsMap}
                onTogglePendingItem={onTogglePendingItem}
                onUpdatePendingNote={onUpdatePendingNote}
                onRepeatOrder={onRepeatOrder}
                onDeleteOrder={onDeleteOrder}
                onPreviewSlips={onPreviewSlips}
              />
            ))
          )}
        </div>

        {/* Sticky Bottom "Download All Orders (PDF)" Button */}
        <div className="border-t border-[#E5DEC9] bg-[#FAF6EE] px-4 py-3">
          <button
            type="button"
            disabled={filteredOrders.length === 0 || isGeneratingPdf}
            onClick={handleDownloadPdf}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#521412] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#3B0D0C] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#F2C94C]" />
                <span>Generating PDF...</span>
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 text-[#F2C94C]" />
                <span>Download All Orders (PDF)</span>
                <Download className="h-4 w-4 text-[#F2C94C]" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

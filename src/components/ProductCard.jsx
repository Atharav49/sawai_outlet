import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  FLEXIBLE_UNITS,
  calculatePacketCount,
  calculateWeightKgFromPackets,
  formatNumber,
  getUnitDisplay,
  makeCartKey,
  parsePackSizeInGrams,
  resolveOrderUnit,
} from '../utils/orderUtils';

function PackSizeInputRow({
  product,
  size,
  entry,
  isFlexible,
  onSetQty,
  onSetUnit,
  onCollapse,
}) {
  const qty = Number(entry?.qty || 0);
  const unit = resolveOrderUnit(product.unitType, size, entry?.unit);
  const isPacketMode = unit === 'packets';

  const [rawValue, setRawValue] = useState(qty > 0 ? String(qty) : '');
  const prevQtyRef = useRef(qty);

  useEffect(() => {
    if (prevQtyRef.current !== qty) {
      prevQtyRef.current = qty;
      const numericRaw = parseFloat(rawValue);
      if (qty <= 0) {
        if (rawValue !== '' && numericRaw !== 0) {
          setRawValue('');
        }
      } else if (numericRaw !== qty) {
        setRawValue(String(qty));
      }
    }
  }, [qty, rawValue]);

  const grams = parsePackSizeInGrams(size);
  const packetCount =
    unit === 'kg' && grams && qty > 0 ? calculatePacketCount(qty, size) : null;
  const weightKg =
    isPacketMode && grams && qty > 0
      ? calculateWeightKgFromPackets(qty, size)
      : null;

  const handleChange = (e) => {
    const val = e.target.value;

    if (isPacketMode) {
      const digitsOnly = val.replace(/\D/g, '');
      setRawValue(digitsOnly);
      if (digitsOnly === '') {
        onSetQty(product, size, 0, unit);
        return;
      }
      const parsedInt = parseInt(digitsOnly, 10);
      if (!Number.isNaN(parsedInt) && parsedInt >= 0) {
        onSetQty(product, size, parsedInt, unit);
      }
      return;
    }

    setRawValue(val);
    if (val === '' || val === '.') {
      onSetQty(product, size, 0, unit);
      return;
    }
    const parsed = parseFloat(val);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onSetQty(product, size, parsed, unit);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
      onCollapse?.();
    }
  };

  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 transition ${
        qty > 0 ? 'bg-[#FDF8EC] ring-1 ring-[#F2C94C]' : 'bg-[#F8F6F2]'
      }`}
    >
      {/* Left: Pack size label + subtle conversion badge */}
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`inline-flex min-w-[54px] items-center justify-center rounded-lg px-2 py-1 text-xs font-bold ${
            qty > 0
              ? 'bg-[#5D1916] text-[#F2C94C]'
              : 'border border-[#DFD7C8] bg-white text-[#5D1916]'
          }`}
        >
          {size}
        </span>

        {packetCount !== null && qty > 0 && (
          <span className="truncate rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
            = {formatNumber(packetCount)} pkt
          </span>
        )}

        {weightKg !== null && qty > 0 && (
          <span className="truncate rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
            = {formatNumber(weightKg)} kg
          </span>
        )}
      </div>

      {/* Right: Blank numeric input + unit label ("packets", "kg", or flexible selector) */}
      <div className="flex shrink-0 items-center gap-1.5">
        <input
          type="number"
          min="0"
          step={isPacketMode ? '1' : 'any'}
          inputMode={isPacketMode ? 'numeric' : 'decimal'}
          enterKeyHint="done"
          aria-label={`${product.nameMr} ${size} quantity in ${unit}`}
          placeholder="0"
          value={rawValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={(e) => e.target.select()}
          className={`h-10 w-20 rounded-xl border bg-white px-2.5 text-right text-sm font-bold text-[#222222] placeholder:font-normal placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#D32F2F] ${
            qty > 0 ? 'border-[#D32F2F]' : 'border-[#D7CFC1]'
          }`}
        />

        {isFlexible ? (
          <div className="inline-flex rounded-xl border border-[#DFD7C8] bg-white p-0.5">
            {FLEXIBLE_UNITS.map((u) => {
              const active = unit === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onSetUnit(product, size, u.id)}
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-bold transition ${
                    active
                      ? 'bg-[#5D1916] text-[#F2C94C]'
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {u.displayLabel}
                </button>
              );
            })}
          </div>
        ) : (
          <span
            className={`text-xs font-bold text-[#5D1916] ${
              isPacketMode ? 'min-w-[46px]' : 'min-w-[22px]'
            }`}
          >
            {getUnitDisplay(unit)}
          </span>
        )}
      </div>
    </div>
  );
}

export default function ProductCard({
  product,
  cart,
  isExpanded,
  onToggleExpand,
  onCollapse,
  onSetQty,
  onSetUnit,
}) {
  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : ['Standard'];
  const isFlexible = product.unitType === 'flexible';

  const summaryParts = [];
  for (const size of sizes) {
    const key = makeCartKey(product.id, size);
    const entry = cart[key];
    const qty = Number(entry?.qty || 0);
    if (qty > 0) {
      const unit = resolveOrderUnit(product.unitType, size, entry?.unit);
      const unitLabel =
        unit === 'kg'
          ? 'kg'
          : unit === 'packets'
          ? ' pkt'
          : ` ${getUnitDisplay(unit)}`;
      if (size && size !== 'Standard') {
        summaryParts.push(`${size}: ${formatNumber(qty)}${unitLabel}`);
      } else {
        summaryParts.push(`${formatNumber(qty)}${unitLabel}`);
      }
    }
  }

  const hasSelectedItems = summaryParts.length > 0;
  const collapsedSummaryText = summaryParts.join(' | ');

  return (
    <article
      data-product-card-id={product.id}
      className={`overflow-hidden rounded-2xl bg-white shadow-2xs transition border ${
        hasSelectedItems
          ? 'border-[#E6DFD3] border-l-4 border-l-[#D32F2F]'
          : 'border-[#E6DFD3]'
      }`}
    >
      {/* Compact Clickable Accordion Header Row */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between gap-2.5 px-3.5 py-3 text-left transition hover:bg-[#F8F6F2]/60 active:bg-[#F8F6F2]"
      >
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-bold leading-snug text-[#222222]">
            {product.nameMr}
          </h2>
          <div className="mt-1 flex items-center gap-1.5 overflow-hidden">
            <span className="inline-flex shrink-0 items-center rounded bg-[#F2C94C]/40 px-1.5 py-0.5 text-[10px] font-bold text-[#5D1916]">
              {product.brand || 'सवाई'}
            </span>
            <span className="truncate text-[11px] font-medium text-neutral-500">
              {sizes.join(' • ')}
            </span>
          </div>
        </div>

        <div className="flex max-w-[54%] shrink-0 items-center gap-1.5">
          {!isExpanded && hasSelectedItems && (
            <span className="truncate rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900 ring-1 ring-emerald-300">
              {collapsedSummaryText}
            </span>
          )}
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
              isExpanded
                ? 'bg-[#5D1916] text-[#F2C94C]'
                : 'bg-[#F8F6F2] text-[#5D1916]'
            }`}
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </div>
      </button>

      {/* Smooth Collapsible Pack-Size Drawer */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 ease-out ${
          isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-2 border-t border-[#F2EDE4] px-3 py-2.5">
            {sizes.map((size) => {
              const key = makeCartKey(product.id, size);
              return (
                <PackSizeInputRow
                  key={key}
                  product={product}
                  size={size}
                  entry={cart[key]}
                  isFlexible={isFlexible}
                  onSetQty={onSetQty}
                  onSetUnit={onSetUnit}
                  onCollapse={onCollapse}
                />
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}

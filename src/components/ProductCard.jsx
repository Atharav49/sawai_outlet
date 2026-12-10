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
    }
  };

  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 transition ${
        qty > 0
          ? 'bg-[#FDF8EE] ring-1 ring-[#D9A036]'
          : 'bg-[#F3EDE2]/65'
      }`}
    >
      {/* Left: Pack size pill + subtle gold-tan conversion tag */}
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`inline-flex min-w-[54px] items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
            qty > 0
              ? 'border-[#C28923] bg-[#D9A036] text-[#1A120B]'
              : 'border-[#D5CBB9] bg-transparent text-[#2C2117]'
          }`}
        >
          {size}
        </span>

        {packetCount !== null && qty > 0 && (
          <span className="truncate rounded bg-[#F5EAD4] px-2 py-0.5 text-xs font-medium text-[#8C621C]">
            = {formatNumber(packetCount)} pkt
          </span>
        )}

        {weightKg !== null && qty > 0 && (
          <span className="truncate rounded bg-[#F5EAD4] px-2 py-0.5 text-xs font-medium text-[#8C621C]">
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
          onClick={(e) => e.stopPropagation()}
          onFocus={(e) => e.target.select()}
          className={`h-10 w-20 rounded-lg border bg-white px-2.5 text-right text-sm font-bold text-[#1A120B] placeholder:font-normal placeholder:text-[#7A7065] focus:outline-none focus:ring-2 focus:ring-[#D9A036] ${
            qty > 0 ? 'border-[#C28923]' : 'border-[#D5CBB9]'
          }`}
        />

        {isFlexible ? (
          <div className="inline-flex rounded-lg border border-[#D5CBB9] bg-white p-0.5">
            {FLEXIBLE_UNITS.map((u) => {
              const active = unit === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onSetUnit(product, size, u.id)}
                  className={`rounded-md px-2 py-1.5 text-[11px] font-bold transition ${
                    active
                      ? 'bg-[#D9A036] text-[#1A120B]'
                      : 'text-[#3D3126] hover:bg-[#F3EDE2]'
                  }`}
                >
                  {u.displayLabel}
                </button>
              );
            })}
          </div>
        ) : (
          <span
            className={`text-xs font-bold text-[#3D3126] ${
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
      className={`overflow-hidden rounded-2xl bg-white shadow-sm transition border ${
        hasSelectedItems
          ? 'border-[#DCD3C1] border-l-4 border-l-[#D9A036]'
          : 'border-[#E6DFD3]'
      }`}
    >
      {/* Compact Clickable Accordion Header Row */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between gap-2.5 px-3.5 py-3 text-left transition hover:bg-[#F3EDE2]/45 active:bg-[#F3EDE2]/70"
      >
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-bold leading-snug text-[#1A120B]">
            {product.nameMr}
          </h2>
          <div className="mt-1 flex items-center gap-1.5 overflow-hidden">
            <span className="inline-flex shrink-0 items-center rounded bg-[#F5EAD4] px-2 py-0.5 text-xs font-medium text-[#8C621C]">
              {product.brand || 'सवाई'}
            </span>
            <span className="truncate text-[11px] font-medium text-[#7A7065]">
              {sizes.join(' • ')}
            </span>
          </div>
        </div>

        <div className="flex max-w-[54%] shrink-0 items-center gap-1.5">
          {!isExpanded && hasSelectedItems && (
            <span className="truncate rounded-full border border-[#C28923]/60 bg-[#D9A036] px-2.5 py-1 text-[11px] font-bold text-[#1A120B]">
              {collapsedSummaryText}
            </span>
          )}
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
              isExpanded
                ? 'bg-[#7A1D20] text-white'
                : 'bg-[#F3EDE2] text-[#3D3126]'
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
          <div
            onClick={(e) => e.stopPropagation()}
            className="space-y-2 border-t border-[#F3EDE2] px-3 py-2.5"
          >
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
                />
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}

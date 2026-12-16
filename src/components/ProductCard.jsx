import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Plus, X } from 'lucide-react';
import {
  FLEXIBLE_UNITS,
  buildPackConfig,
  calculatePacketCount,
  calculateWeightKgFromPackets,
  formatNumber,
  getUnitDisplay,
  makeCartKey,
  parsePackSizeInGrams,
  resolveOrderUnit,
} from '../utils/orderUtils';

const QUICK_PACK_CHIPS = ['25gm', '50gm', '100gm', '200gm', '500gm', '1kg'];

function PackSizeInputRow({
  product,
  size,
  packConfig,
  entry,
  isFlexible,
  isCustomPack,
  onSetQty,
  onSetUnit,
  onRemoveCustomPack,
}) {
  const qty = Number(entry?.qty || 0);
  const unit = resolveOrderUnit(product.unitType, size, entry?.unit, packConfig);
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

  const grams = packConfig?.grams ?? parsePackSizeInGrams(size);
  const packetCount =
    unit === 'kg' && grams && qty > 0
      ? calculatePacketCount(qty, size, grams)
      : null;
  const weightKg =
    isPacketMode && grams && qty > 0
      ? calculateWeightKgFromPackets(qty, size, grams)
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
      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition ${
        qty > 0
          ? 'border-[#D9A036] bg-[#FFFDF5] shadow-2xs'
          : 'border-[#EFE7D8] bg-white'
      }`}
    >
      {/* Left: Pack size peach/beige pill + optional remove (if custom) + conversion tag */}
      <div className="flex min-w-0 items-center gap-1.5">
        <span
          className={`inline-flex min-w-[58px] items-center justify-center rounded-full border px-3 py-1 text-xs font-bold transition ${
            qty > 0
              ? 'border-[#D4A537] bg-[#FDF2EC] text-[#521412] ring-1 ring-[#D4A537]/40'
              : 'border-[#E8CBBF] bg-[#FDF2EC] text-[#521412]'
          }`}
        >
          {size}
        </span>

        {isCustomPack && onRemoveCustomPack && (
          <button
            type="button"
            onClick={() => onRemoveCustomPack(product.id, size)}
            aria-label={`Remove custom pack ${size}`}
            title="कस्टम पॅक काढा"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#7A7065] hover:bg-red-50 hover:text-[#D32F2F]"
          >
            <X className="h-3 w-3" />
          </button>
        )}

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
          className={`h-10 w-20 rounded-xl border bg-white px-2.5 text-right text-sm font-bold text-[#1A120B] placeholder:font-normal placeholder:text-[#7A7065] focus:outline-none focus:ring-2 focus:ring-[#D9A036] ${
            qty > 0 ? 'border-[#D4A537]' : 'border-[#DCD3C1]'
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

function InlineAddPackForm({ productId, onAddPack, onCancel }) {
  const [packLabel, setPackLabel] = useState('25gm');
  const [inputMode, setInputMode] = useState('packets');

  const handleSelectChip = (chip) => {
    setPackLabel(chip);
    const grams = parsePackSizeInGrams(chip);
    setInputMode(grams !== null && grams <= 50 ? 'packets' : 'kg');
  };

  const handleCustomInputChange = (e) => {
    const val = e.target.value;
    setPackLabel(val);
    const grams = parsePackSizeInGrams(val);
    if (grams !== null) {
      setInputMode(grams <= 50 ? 'packets' : 'kg');
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const clean = packLabel.trim();
    if (!clean) return;
    const config = buildPackConfig(clean, inputMode);
    onAddPack(productId, config);
    onCancel();
  };

  return (
    <form
      onSubmit={handleAdd}
      onClick={(e) => e.stopPropagation()}
      className="rounded-xl border border-[#D4A537]/80 bg-[#FAF6EE] p-2.5 space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-[#521412]">
          नवीन पॅक साईज निवडा (Add Pack Size)
        </span>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel add pack"
          className="flex h-5 w-5 items-center justify-center rounded-full text-[#7A7065] hover:bg-[#EAE0CE]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Quick-Select Chips */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PACK_CHIPS.map((chip) => {
          const active = packLabel.trim().toLowerCase() === chip.toLowerCase();
          return (
            <button
              key={chip}
              type="button"
              onClick={() => handleSelectChip(chip)}
              className={`rounded-md border px-2 py-1 text-[11px] font-bold transition ${
                active
                  ? 'border-[#C28923] bg-[#D9A036] text-[#1A120B]'
                  : 'border-[#D5CBB9] bg-white text-[#2C2117] hover:bg-[#F3EDE2]'
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Custom Label Input + Unit Toggle */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={packLabel}
          onChange={handleCustomInputChange}
          placeholder="उदा. 250gm, 2kg"
          className="min-w-[100px] flex-1 rounded-lg border border-[#D5CBB9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1A120B] focus:border-[#D9A036] focus:outline-none"
        />

        <div className="inline-flex rounded-lg border border-[#D5CBB9] bg-white p-0.5">
          <button
            type="button"
            onClick={() => setInputMode('packets')}
            className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
              inputMode === 'packets'
                ? 'bg-[#7A1D20] text-white'
                : 'text-[#3D3126] hover:bg-[#F3EDE2]'
            }`}
          >
            पॅकेट (Packets)
          </button>
          <button
            type="button"
            onClick={() => setInputMode('kg')}
            className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
              inputMode === 'kg'
                ? 'bg-[#7A1D20] text-white'
                : 'text-[#3D3126] hover:bg-[#F3EDE2]'
            }`}
          >
            किलो (kg)
          </button>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-[#D9A036] px-3 py-1.5 text-xs font-bold text-[#1A120B] shadow-2xs transition hover:bg-[#C28923] active:scale-95"
        >
          जोडा (Add)
        </button>
      </div>
    </form>
  );
}

export default function ProductCard({
  product,
  cart,
  isExpanded,
  onToggleExpand,
  onSetQty,
  onSetUnit,
  onAddPackToProduct,
  onRemoveCustomPack,
}) {
  const [isAddingPack, setIsAddingPack] = useState(false);

  useEffect(() => {
    if (!isExpanded) {
      setIsAddingPack(false);
    }
  }, [isExpanded]);

  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : ['Standard'];
  const isFlexible = product.unitType === 'flexible';

  const summaryParts = [];
  for (const size of sizes) {
    const key = makeCartKey(product.id, size);
    const entry = cart[key];
    const qty = Number(entry?.qty || 0);
    if (qty > 0) {
      const unit = resolveOrderUnit(
        product.unitType,
        size,
        entry?.unit,
        product.packConfigs?.[size]
      );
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
        className={`flex w-full items-center justify-between gap-2.5 px-3.5 py-3 text-left transition ${
          isExpanded
            ? 'bg-[#FDF6F3]'
            : 'bg-white hover:bg-[#FAF7F2] active:bg-[#F3EDE2]/70'
        }`}
      >
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-bold leading-snug text-[#1A120B]">
            {product.nameMr}
          </h2>
          <div className="mt-1 flex items-center gap-1.5 overflow-hidden">
            <span className="inline-flex shrink-0 items-center rounded-md border border-[#E5C97B]/70 bg-[#F7E9C4] px-2 py-0.5 text-[11px] font-bold text-[#7D5817]">
              {product.brandMr || product.brand || 'सवाई'}
            </span>
            <span className="truncate text-xs font-medium text-[#7A7065]">
              {sizes.join(' • ')}
            </span>
          </div>
        </div>

        <div className="flex max-w-[54%] shrink-0 items-center gap-1.5">
          {!isExpanded && hasSelectedItems && (
            <span className="truncate rounded-full border border-[#C28923]/60 bg-[#F2C94C] px-2.5 py-1 text-[11px] font-bold text-[#1A120B]">
              {collapsedSummaryText}
            </span>
          )}
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
              isExpanded
                ? 'bg-[#521412] text-white shadow-xs'
                : 'border border-[#E5DEC9] bg-[#FAF7F2] text-[#3D3126]'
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
            className="space-y-2 border-t border-[#F3E4DE] bg-[#FFFDF9] px-3 py-3"
          >
            {sizes.map((size) => {
              const key = makeCartKey(product.id, size);
              return (
                <PackSizeInputRow
                  key={key}
                  product={product}
                  size={size}
                  packConfig={product.packConfigs?.[size]}
                  entry={cart[key]}
                  isFlexible={isFlexible}
                  isCustomPack={product.customPackLabels?.includes(size)}
                  onSetQty={onSetQty}
                  onSetUnit={onSetUnit}
                  onRemoveCustomPack={onRemoveCustomPack}
                />
              );
            })}

            {/* Subtle inline "+ पॅक साईज जोडा (+ Add Pack)" trigger & mini-form */}
            {onAddPackToProduct &&
              (isAddingPack ? (
                <InlineAddPackForm
                  productId={product.id}
                  onAddPack={onAddPackToProduct}
                  onCancel={() => setIsAddingPack(false)}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingPack(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#D4A537] bg-[#FFFDF5] px-3.5 py-1.5 text-xs font-bold text-[#7D5817] transition hover:bg-[#FFF8E1] hover:text-[#521412] active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>पॅक साईज जोडा (+ Add Pack)</span>
                </button>
              ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export const FLEXIBLE_UNITS = [
  { id: 'kg', label: 'kg', displayLabel: 'kg' },
  { id: 'pkt', label: 'नग (Pkt)', displayLabel: 'नग' },
  { id: 'box', label: 'बॉक्स (Box)', displayLabel: 'बॉक्स' },
];

/**
 * Parses a pack size label like "1Kg", "500gm", "200g", "25gm" into grams.
 * Returns null if the size is not a gram/kg weight pack (e.g. "Standard", "Box").
 */
export function parsePackSizeInGrams(sizeLabel) {
  if (!sizeLabel || typeof sizeLabel !== 'string') return null;
  const normalized = sizeLabel.trim().toLowerCase();
  const kgMatch = normalized.match(/^(\d+(?:\.\d+)?)\s*k(?:g|gs)?$/i);
  if (kgMatch) {
    return parseFloat(kgMatch[1]) * 1000;
  }
  const gmMatch = normalized.match(/^(\d+(?:\.\d+)?)\s*g(?:m|ms|rams?)?$/i);
  if (gmMatch) {
    return parseFloat(gmMatch[1]);
  }
  return null;
}

/**
 * All 25gm pack sizes are ordered in packets instead of kg.
 */
export function isPacketOrderedSize(sizeLabel) {
  return parsePackSizeInGrams(sizeLabel) === 25;
}

/**
 * Returns the enforced default unit for a product + pack size.
 */
export function resolveOrderUnit(unitType, sizeLabel, storedUnit) {
  if (unitType === 'flexible') {
    return storedUnit || 'kg';
  }
  return isPacketOrderedSize(sizeLabel) ? 'packets' : 'kg';
}

/**
 * Calculates packet count for kg ordered against a pack size in grams.
 * Formula: (kg * 1000) / packSizeInGrams
 */
export function calculatePacketCount(kg, sizeLabel) {
  const numKg = Number(kg);
  if (!numKg || numKg <= 0) return 0;
  const grams = parsePackSizeInGrams(sizeLabel);
  if (!grams || grams <= 0) return null;
  const rawCount = (numKg * 1000) / grams;
  return Number.isInteger(rawCount) ? rawCount : Number(rawCount.toFixed(1));
}

/**
 * Calculates total weight in kg for a packet quantity and pack size in grams.
 * Formula: (packets * packSizeInGrams) / 1000
 */
export function calculateWeightKgFromPackets(packets, sizeLabel) {
  const numPackets = Number(packets);
  if (!numPackets || numPackets <= 0) return 0;
  const grams = parsePackSizeInGrams(sizeLabel);
  if (!grams || grams <= 0) return null;
  const kg = (numPackets * grams) / 1000;
  return Number.isInteger(kg) ? kg : Number(kg.toFixed(3));
}

export function makeCartKey(productId, size) {
  return `${productId}__${size}`;
}

export function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0';
  return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(3)));
}

export function formatDateDDMMYYYY(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatDateTimeDDMMYYYYAmPm(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hh = String(hours).padStart(2, '0');
  return `${dd}/${mm}/${yyyy}, ${hh}:${minutes} ${ampm}`;
}

export function formatDateTimeReadable(isoString) {
  try {
    const d = new Date(isoString);
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return isoString;
  }
}

export function getUnitDisplay(unit) {
  if (unit === 'packets') return 'packets';
  const found = FLEXIBLE_UNITS.find((u) => u.id === unit);
  return found ? found.displayLabel : 'kg';
}

export function formatTotalsDisplay(summary) {
  if (!summary) return '0 kg';
  const totalKg = Number(summary.totalKg ?? summary.totalWeightKg ?? 0);
  const totalPkts = Number(summary.totalPkts ?? summary.totalPackets ?? 0);
  const totalBoxes = Number(summary.totalBoxes ?? 0);
  const parts = [];
  if (totalKg > 0) parts.push(`${formatNumber(totalKg)} kg`);
  if (totalPkts > 0) parts.push(`${formatNumber(totalPkts)} pkt`);
  if (totalBoxes > 0) parts.push(`${formatNumber(totalBoxes)} बॉक्स`);
  return parts.length > 0 ? parts.join(' + ') : '0 kg';
}

/**
 * Computes cart items array and summary totals.
 */
export function summarizeCart(cartMap, products) {
  const productLookup = new Map(products.map((p) => [p.id, p]));
  const items = [];
  let totalKg = 0;
  let totalPkts = 0;
  let totalBoxes = 0;

  for (const [key, entry] of Object.entries(cartMap || {})) {
    const qty = Number(entry?.qty || 0);
    if (qty <= 0) continue;

    const product = productLookup.get(entry.productId);
    const nameMr = product ? product.nameMr : entry.nameMr || 'उत्पादन';
    const brand = product ? product.brand : entry.brand || '';
    const unitType = product ? product.unitType : entry.unitType || 'gram_packs';
    const size = entry.size;
    const unit = resolveOrderUnit(unitType, size, entry.unit);

    const packetCount =
      unit === 'kg' ? calculatePacketCount(qty, size) : null;
    const weightKg =
      unit === 'packets' ? calculateWeightKgFromPackets(qty, size) : null;

    if (unit === 'kg') totalKg += qty;
    else if (unit === 'pkt' || unit === 'packets') totalPkts += qty;
    else if (unit === 'box') totalBoxes += qty;

    items.push({
      key,
      productId: entry.productId,
      nameMr,
      brand,
      size,
      unitType,
      unit,
      qty,
      packetCount,
      weightKg,
    });
  }

  return {
    items,
    itemCount: items.length,
    totalKg: Number(totalKg.toFixed(3)),
    totalPkts: Number(totalPkts.toFixed(2)),
    totalBoxes: Number(totalBoxes.toFixed(2)),
  };
}

const WHATSAPP_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function getWeekdayLabel(dateStr) {
  if (typeof dateStr === 'string') {
    const match = dateStr.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (match) {
      const d = new Date(
        parseInt(match[3], 10),
        parseInt(match[2], 10) - 1,
        parseInt(match[1], 10)
      );
      if (!Number.isNaN(d.getTime())) {
        return WHATSAPP_WEEKDAYS[d.getDay()];
      }
    }
  }
  return WHATSAPP_WEEKDAYS[new Date().getDay()];
}

export function formatPendingItemLine(item) {
  const sizePart =
    item.size && item.size !== 'Standard' ? ` (${item.size})` : '';
  const notePart = item.note && item.note.trim() ? ` - ${item.note.trim()}` : '';
  return `• ${item.nameMr}${sizePart}${notePart}`;
}

/**
 * Formats a clean, structured WhatsApp order message for direct chat fallback.
 */
export function buildWhatsAppOrderMessage({
  outletName,
  orderDate,
  summary,
  note,
  pendingItems = [],
}) {
  const divider = '────────────────────';
  const cleanDate = orderDate || formatDateDDMMYYYY();
  const dayName = getWeekdayLabel(cleanDate);

  const lines = [
    '*सवाई मसाले - नवीन ऑर्डर*',
    `📅 तारीख: ${cleanDate} | ${dayName}`,
    `🏪 दुकान: ${outletName?.trim() || 'ओम साई किराणा • सवाई आउटलेट'}`,
    divider,
  ];

  summary.items.forEach((item, index) => {
    const sizePart = item.size && item.size !== 'Standard' ? ` (${item.size})` : '';
    let lineDetail = '';

    if (item.unit === 'packets') {
      lineDetail = `*${formatNumber(item.qty)} पॅकेट*`;
    } else if (item.unit === 'kg') {
      const pktInfo =
        item.packetCount !== null ? ` (${formatNumber(item.packetCount)} पॅक)` : '';
      lineDetail = `*${formatNumber(item.qty)} kg*${pktInfo}`;
    } else {
      lineDetail = `*${formatNumber(item.qty)} ${getUnitDisplay(item.unit)}*`;
    }

    lines.push(`${index + 1}. ${item.nameMr}${sizePart} — ${lineDetail}`);
  });

  lines.push(divider);

  const totalsDisplay = formatTotalsDisplay(summary);
  const totalPrefix =
    summary.totalPkts === 0 && summary.totalBoxes === 0
      ? `एकूण वजन: ${totalsDisplay}`
      : `एकूण: ${totalsDisplay}`;
  lines.push(`एकूण आयटम्स: ${summary.itemCount} | ${totalPrefix}`);

  if (note && note.trim()) {
    lines.push(`टिप: ${note.trim()}`);
  }

  if (Array.isArray(pendingItems) && pendingItems.length > 0) {
    lines.push('');
    lines.push('⚠️ *मागील ऑर्डरमधील बाकी माल (Pending Items to Send):*');
    pendingItems.forEach((pending) => {
      lines.push(formatPendingItemLine(pending));
    });
  }

  return lines.join('\n');
}

/**
 * Cleans a WhatsApp phone number to digits only for https://wa.me/<number>.
 * Automatically prepends '91' if a 10-digit Indian mobile number is provided.
 */
export function sanitizePhoneNumber(num) {
  let digits = String(num || '').replace(/\D/g, '');
  if (!digits) return '918329094957';
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

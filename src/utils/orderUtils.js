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
 * Builds a structured pack config object:
 * { label, grams, inputMode: 'packets' | 'kg' }
 * Defaults 25gm and 50gm to 'packets', and 100gm+ to 'kg'.
 */
export function buildPackConfig(sizeLabel, explicitInputMode, explicitGrams) {
  const cleanLabel = String(sizeLabel || '').trim() || 'Standard';
  const parsedGrams =
    explicitGrams !== undefined && explicitGrams !== null
      ? Number(explicitGrams)
      : parsePackSizeInGrams(cleanLabel);
  const grams = Number.isFinite(parsedGrams) && parsedGrams > 0 ? parsedGrams : null;
  const defaultMode =
    grams !== null && grams <= 50 ? 'packets' : 'kg';
  const inputMode =
    explicitInputMode === 'packets' || explicitInputMode === 'kg'
      ? explicitInputMode
      : defaultMode;

  return {
    label: cleanLabel,
    grams,
    inputMode,
  };
}

/**
 * Small gram pack sizes (<= 50gm: 25gm, 45gm, 50gm) default to packets instead of kg.
 */
export function isPacketOrderedSize(sizeLabel) {
  const grams = parsePackSizeInGrams(sizeLabel);
  return grams !== null && grams <= 50;
}

/**
 * Returns the enforced unit for a product + pack size, honoring custom packConfig.
 */
export function resolveOrderUnit(unitType, sizeLabel, storedUnit, packConfig) {
  if (unitType === 'flexible') {
    if (storedUnit) return storedUnit;
    return /box|बॉक्स/i.test(sizeLabel || '') ? 'box' : 'kg';
  }
  if (packConfig?.inputMode === 'packets' || packConfig?.inputMode === 'kg') {
    return packConfig.inputMode;
  }
  return isPacketOrderedSize(sizeLabel) ? 'packets' : 'kg';
}

/**
 * Calculates packet count for kg ordered against a pack size in grams.
 * Formula: Math.round((kg * 1000) / packSizeInGrams)
 */
export function calculatePacketCount(kg, sizeLabel, customGrams) {
  const numKg = Number(kg);
  if (!numKg || numKg <= 0) return 0;
  const grams =
    customGrams && Number(customGrams) > 0
      ? Number(customGrams)
      : parsePackSizeInGrams(sizeLabel);
  if (!grams || grams <= 0) return null;
  return Math.round((numKg * 1000) / grams);
}

/**
 * Calculates total weight in kg for a packet quantity and pack size in grams.
 * Formula: (packets * packSizeInGrams) / 1000
 */
export function calculateWeightKgFromPackets(packets, sizeLabel, customGrams) {
  const numPackets = Number(packets);
  if (!numPackets || numPackets <= 0) return 0;
  const grams =
    customGrams && Number(customGrams) > 0
      ? Number(customGrams)
      : parsePackSizeInGrams(sizeLabel);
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
    const packConfig = product?.packConfigs?.[size];
    const unit = resolveOrderUnit(unitType, size, entry.unit, packConfig);

    const packetCount =
      unit === 'kg' ? calculatePacketCount(qty, size, packConfig?.grams) : null;
    const weightKg =
      unit === 'packets'
        ? calculateWeightKgFromPackets(qty, size, packConfig?.grams)
        : null;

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
  brandMr = 'सवाई मसाले',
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
    `*${brandMr || 'सवाई मसाले'} - नवीन ऑर्डर*`,
    `📅 तारीख: ${cleanDate} | ${dayName}`,
    `🏪 दुकान: ${outletName?.trim() || 'Sawai Masale, Tulshibaug'}`,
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
 * Returns `fallback` (default '') when no digits are present.
 */
export function sanitizePhoneNumber(num, fallback = '') {
  let digits = String(num || '').replace(/\D/g, '');
  if (!digits) return fallback;
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

/**
 * Infers the English brand key for a pending/missing item from its explicit brand,
 * matching order/product record, or Marathi/English name prefix.
 */
export function inferBrandForPendingItem(item, products = [], orders = []) {
  if (typeof item?.brand === 'string' && item.brand.trim()) {
    return item.brand.trim();
  }

  if (item?.orderId && Array.isArray(orders)) {
    const matchedOrder = orders.find((o) => o?.id === item.orderId);
    if (typeof matchedOrder?.brand === 'string' && matchedOrder.brand.trim()) {
      return matchedOrder.brand.trim();
    }
  }

  if (item?.productId && Array.isArray(products)) {
    const matchedProduct = products.find((p) => p?.id === item.productId);
    if (typeof matchedProduct?.brand === 'string' && matchedProduct.brand.trim()) {
      return matchedProduct.brand.trim();
    }
  }

  const productId = String(item?.productId || '').toLowerCase();
  const text = `${item?.nameMr || ''} ${item?.nameEn || ''}`.toLowerCase();

  if (productId.startsWith('sh-') || text.includes('श्रेया') || text.includes('shreya')) {
    return 'Shreya';
  }
  if (productId.startsWith('so-') || text.includes('सोहम') || text.includes('sohum')) {
    return 'Sohum';
  }
  if (productId.startsWith('gj-') || text.includes('गजराज') || text.includes('gajraj')) {
    return 'Gajraj';
  }
  if (productId.startsWith('rm-') || text.includes('रसोई') || text.includes('rasoi')) {
    return 'Rasoi Magic';
  }
  if (
    productId.startsWith('ak-') ||
    text.includes('अस्सल कोकणी') ||
    text.includes('kokani')
  ) {
    return 'Assal Kokani';
  }
  if (productId.startsWith('sy-') || text.includes('सरबत') || text.includes('syrup')) {
    return 'Syrups';
  }

  return 'Sawai';
}

const BRAND_LABEL_TO_KEY = {
  sawai: 'Sawai',
  'sawai masale': 'Sawai',
  सवाई: 'Sawai',
  'सवाई मसाले': 'Sawai',
  shreya: 'Shreya',
  श्रेया: 'Shreya',
  sohum: 'Sohum',
  सोहम: 'Sohum',
  gajraj: 'Gajraj',
  गजराज: 'Gajraj',
  'rasoi magic': 'Rasoi Magic',
  'रसोई मॅजिक': 'Rasoi Magic',
  'assal kokani': 'Assal Kokani',
  'अस्सल कोकणी': 'Assal Kokani',
  syrups: 'Syrups',
  सरबत: 'Syrups',
  'सरबत (syrups)': 'Syrups',
};

/**
 * Infers the English brand key for a saved order record from its explicit `brand`,
 * `brandMr` label, or contained line items, defaulting to `'Sawai'`.
 */
export function inferBrandForOrder(order, products = []) {
  if (typeof order?.brand === 'string' && order.brand.trim()) {
    const clean = order.brand.trim();
    return BRAND_LABEL_TO_KEY[clean.toLowerCase()] || clean;
  }

  if (typeof order?.brandMr === 'string' && order.brandMr.trim()) {
    const cleanMr = order.brandMr.trim().toLowerCase();
    if (BRAND_LABEL_TO_KEY[cleanMr]) {
      return BRAND_LABEL_TO_KEY[cleanMr];
    }
  }

  if (Array.isArray(order?.items) && order.items.length > 0) {
    for (const item of order.items) {
      const inferred = inferBrandForPendingItem(item, products);
      if (inferred && inferred !== 'Sawai') {
        return inferred;
      }
    }
  }

  return 'Sawai';
}

const LEGACY_OUTLET_NAMES = new Set([
  'ओम साई किराणा • सवाई आउटलेट',
  'ओम साई किराणा',
  'सवाई मसाले आउटलेट',
]);

/**
 * Replaces legacy placeholder outlet names (or blank values) with the current default shop name.
 */
export function normalizeOutletName(name, fallback = 'Sawai Masale, Tulshibaug') {
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (!trimmed || LEGACY_OUTLET_NAMES.has(trimmed)) {
    return fallback;
  }
  return trimmed;
}

/**
 * Formats a Date object as local 'YYYY-MM-DD' for <input type="date"> comparison.
 */
export function formatDateISO(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Returns { fromDate, toDate } defaulting to the 1st and last day of the current month.
 */
export function getCurrentMonthDateRange(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  return {
    fromDate: formatDateISO(firstDay),
    toDate: formatDateISO(lastDay),
  };
}

/**
 * Extracts local 'YYYY-MM-DD' from an order's orderDate, date, createdAt, or ORD-<ts> id.
 */
export function extractOrderDateISO(order) {
  const rawDate =
    (typeof order?.orderDate === 'string' && order.orderDate.trim()) ||
    (typeof order?.date === 'string' && order.date.trim()) ||
    '';

  const dmyMatch = rawDate.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmyMatch) {
    const dd = dmyMatch[1].padStart(2, '0');
    const mm = dmyMatch[2].padStart(2, '0');
    const yyyy = dmyMatch[3];
    return `${yyyy}-${mm}-${dd}`;
  }

  const isoMatch = rawDate.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  if (order?.createdAt) {
    const parsed = new Date(order.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return formatDateISO(parsed);
    }
  }

  const idMatch = typeof order?.id === 'string' && order.id.match(/^ORD-(\d{10,})$/);
  if (idMatch) {
    const parsed = new Date(Number(idMatch[1]));
    if (!Number.isNaN(parsed.getTime())) {
      return formatDateISO(parsed);
    }
  }

  return '';
}

/**
 * Returns a numeric timestamp (ms) for chronological sorting of saved orders.
 */
export function getOrderTimestamp(order) {
  const idMatch = typeof order?.id === 'string' && order.id.match(/^ORD-(\d{10,})$/);
  if (idMatch) {
    const ts = Number(idMatch[1]);
    if (Number.isFinite(ts)) return ts;
  }

  if (order?.createdAt) {
    const ts = Date.parse(order.createdAt);
    if (Number.isFinite(ts)) return ts;
  }

  const iso = extractOrderDateISO(order);
  if (iso) {
    const ts = Date.parse(`${iso}T00:00:00`);
    if (Number.isFinite(ts)) return ts;
  }

  return 0;
}

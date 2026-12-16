import {
  formatNumber,
  formatPendingItemLine,
  getUnitDisplay,
} from '../utils/orderUtils';

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const CHUNK_SIZE = 20;

export function getDayOfWeekFromDDMMYYYY(dateStr) {
  if (typeof dateStr === 'string') {
    const match = dateStr.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (match) {
      const day = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1;
      const year = parseInt(match[3], 10);
      const parsed = new Date(year, month, day);
      if (!Number.isNaN(parsed.getTime())) {
        return WEEKDAYS[parsed.getDay()];
      }
    }
  }
  return WEEKDAYS[new Date().getDay()];
}

/**
 * Slices order items into clean chunks of maximum 20 items per slip image.
 */
export function paginateSlipItems(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return [{ pageNumber: 1, totalPages: 1, startIndex: 0, items: [] }];
  }

  const chunks = [];
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    chunks.push({
      startIndex: i,
      items: items.slice(i, i + CHUNK_SIZE),
    });
  }

  const totalPages = chunks.length;
  return chunks.map((chunk, idx) => ({
    ...chunk,
    pageNumber: idx + 1,
    totalPages,
  }));
}

function formatSlipQty(item) {
  const qty = item.qty ?? item.quantity ?? 0;
  if (item.unit === 'packets') {
    return `${formatNumber(qty)} पॅकेट`;
  }
  if (item.unit === 'kg') {
    if (item.packetCount !== null && item.packetCount !== undefined) {
      return `${formatNumber(qty)} kg (${formatNumber(item.packetCount)} पॅक)`;
    }
    return `${formatNumber(qty)} kg`;
  }
  return `${formatNumber(qty)} ${getUnitDisplay(item.unit)}`;
}

/**
 * Single 20-item PNG slip container (560px wide) styled strictly with hex colors
 * so html2canvas renders crisply without Tailwind v4 oklch parsing errors.
 */
export function OrderSlipPage({
  pageItems,
  pageNumber,
  totalPages,
  startIndex,
  brandMr,
  outletName,
  orderDate,
  note,
  pendingItems = [],
  pageRef,
}) {
  const dayOfWeek = getDayOfWeekFromDDMMYYYY(orderDate);
  const isLastPage = pageNumber === totalPages;
  const hasMultipleSlips = totalPages > 1;

  return (
    <div
      ref={pageRef}
      style={{
        width: '560px',
        backgroundColor: '#FFFFFF',
        padding: '16px',
        fontFamily: "'Noto Sans Devanagari', 'Inter', sans-serif",
        color: '#1A120B',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Header Box: Active Brand + Date + Day, plus Slip X / Total badge if > 1 page */}
      <div
        style={{
          backgroundColor: '#FAF6EE',
          border: '1px solid #D4A537',
          borderRadius: '8px',
          padding: '8px 16px',
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: hasMultipleSlips ? 'space-between' : 'center',
          gap: '12px',
        }}
      >
        <div style={{ textAlign: hasMultipleSlips ? 'left' : 'center' }}>
          {brandMr && (
            <div
              style={{
                color: '#521412',
                fontWeight: 700,
                fontSize: '15px',
                lineHeight: 1.25,
                marginBottom: '2px',
              }}
            >
              {brandMr}
            </div>
          )}
          <div
            style={{
              color: '#1A120B',
              fontWeight: 700,
              fontSize: '14px',
              lineHeight: 1.3,
            }}
          >
            Date: {orderDate} &nbsp;|&nbsp; {dayOfWeek}
          </div>
        </div>

        {hasMultipleSlips && (
          <div
            style={{
              color: '#521412',
              fontWeight: 700,
              fontSize: '14px',
              whiteSpace: 'nowrap',
            }}
          >
            Slip {pageNumber} / {totalPages}
          </div>
        )}
      </div>

      {/* Order Table */}
      <div
        style={{
          border: '1px solid #D4A537',
          borderRadius: '4px',
          overflow: 'hidden',
        }}
      >
        {/* Solid Heritage Maroon Table Header */}
        <div
          style={{
            backgroundColor: '#521412',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            padding: '10px 12px',
            borderBottom: '2px solid #D4A537',
          }}
        >
          <div style={{ width: '48px', textAlign: 'center', flexShrink: 0 }}>
            क्र.
          </div>
          <div style={{ flex: 1, textAlign: 'left', paddingLeft: '6px' }}>
            उत्पादन (Product)
          </div>
          <div style={{ width: '80px', textAlign: 'center', flexShrink: 0 }}>
            पॅक
          </div>
          <div style={{ width: '148px', textAlign: 'center', flexShrink: 0 }}>
            प्रमाण (Qty)
          </div>
        </div>

        {/* Alternating White & #FAF6EE Rows */}
        {pageItems.map((item, idx) => {
          const serial = startIndex + idx + 1;
          const isEven = idx % 2 === 1;
          return (
            <div
              key={item.key || `${item.productId}-${item.size}-${serial}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: isEven ? '#FAF6EE' : '#FFFFFF',
                borderBottom:
                  idx === pageItems.length - 1 ? 'none' : '1px solid #E8DFD0',
                fontSize: '14px',
                color: '#1A120B',
              }}
            >
              <div
                style={{
                  width: '48px',
                  textAlign: 'center',
                  flexShrink: 0,
                  padding: '8px 4px',
                  borderRight: '1px solid #E8DFD0',
                  fontWeight: 600,
                }}
              >
                {serial}
              </div>
              <div
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRight: '1px solid #E8DFD0',
                  fontWeight: 600,
                  lineHeight: 1.35,
                  wordBreak: 'break-word',
                }}
              >
                {item.nameMr}
              </div>
              <div
                style={{
                  width: '80px',
                  textAlign: 'center',
                  flexShrink: 0,
                  padding: '8px 6px',
                  borderRight: '1px solid #E8DFD0',
                  fontWeight: 600,
                }}
              >
                {item.size && item.size !== 'Standard' ? item.size : '-'}
              </div>
              <div
                style={{
                  width: '148px',
                  textAlign: 'center',
                  flexShrink: 0,
                  padding: '8px 8px',
                  fontWeight: 700,
                  color: '#1A120B',
                }}
              >
                {formatSlipQty(item)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Outlet & Note Footer on Last Slip */}
      {isLastPage && (outletName || (note && note.trim())) && (
        <div
          style={{
            marginTop: '10px',
            padding: '8px 12px',
            backgroundColor: '#FAF6EE',
            border: '1px solid #E8DFD0',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#3D3126',
            display: 'flex',
            flexDirection: 'column',
            gap: '3px',
          }}
        >
          {outletName && (
            <div>
              <strong style={{ color: '#521412' }}>दुकान:</strong> {outletName}
            </div>
          )}
          {note && note.trim() && (
            <div>
              <strong style={{ color: '#521412' }}>टिप:</strong> {note.trim()}
            </div>
          )}
        </div>
      )}

      {/* Highlighted Pending Items Box on Last Slip */}
      {isLastPage && Array.isArray(pendingItems) && pendingItems.length > 0 && (
        <div
          style={{
            marginTop: '10px',
            backgroundColor: '#FAF6EE',
            borderTop: '2px solid #D9A036',
            borderRight: '1px solid #E8DFD0',
            borderBottom: '1px solid #E8DFD0',
            borderLeft: '1px solid #E8DFD0',
            borderRadius: '0 0 6px 6px',
            padding: '8px 12px',
            fontSize: '12px',
            color: '#521412',
            lineHeight: 1.45,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: '4px' }}>
            ⚠️ मागील ऑर्डरमधील बाकी माल (Pending Items to Send):
          </div>
          {pendingItems.map((pending, idx) => (
            <div key={pending.id || idx} style={{ fontWeight: 600 }}>
              {formatPendingItemLine(pending)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Renders all 20-item slip chunks stacked vertically.
 */
export default function OrderSlipPages({
  items = [],
  brandMr,
  outletName,
  orderDate,
  note,
  pendingItems = [],
  pageRefs,
  gap = 0,
}) {
  const pages = paginateSlipItems(items);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: `${gap}px`,
        width: '560px',
        backgroundColor: '#FFFFFF',
      }}
    >
      {pages.map((page, idx) => (
        <OrderSlipPage
          key={`slip-page-${page.pageNumber}`}
          pageRef={(el) => {
            if (pageRefs && pageRefs.current) {
              pageRefs.current[idx] = el;
            }
          }}
          pageItems={page.items}
          pageNumber={page.pageNumber}
          totalPages={page.totalPages}
          startIndex={page.startIndex}
          brandMr={brandMr}
          outletName={outletName}
          orderDate={orderDate}
          note={note}
          pendingItems={pendingItems}
        />
      ))}
    </div>
  );
}

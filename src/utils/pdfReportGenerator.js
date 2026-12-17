import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  calculatePacketCount,
  calculateWeightKgFromPackets,
  formatNumber,
  formatTotalsDisplay,
  getOrderTimestamp,
  getUnitDisplay,
  normalizeOutletName,
} from './orderUtils';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatQtyCell(item) {
  const qty = Number(item.qty ?? item.quantity ?? 0);
  if (item.unit === 'packets') {
    const wt =
      item.weightKg !== undefined && item.weightKg !== null
        ? item.weightKg
        : calculateWeightKgFromPackets(qty, item.size);
    return wt ? `${formatNumber(qty)} pkts (${formatNumber(wt)} kg)` : `${formatNumber(qty)} pkts`;
  }
  if (item.unit === 'kg') {
    const pkt =
      item.packetCount !== undefined && item.packetCount !== null
        ? item.packetCount
        : calculatePacketCount(qty, item.size);
    return pkt ? `${formatNumber(qty)} kg (${formatNumber(pkt)} pkt)` : `${formatNumber(qty)} kg`;
  }
  return `${formatNumber(qty)} ${getUnitDisplay(item.unit)}`;
}

function normalizeItems(items = []) {
  return (Array.isArray(items) ? items : []).map((item) => ({
    ...item,
    qty: Number(item.qty ?? item.quantity ?? 0),
  }));
}

/**
 * Splits chronologically ordered records into row-safe page chunks so no order row
 * overflows or gets sliced across an A4 page boundary.
 */
function paginateOrdersForReport(sortedOrders) {
  const pages = [];
  const FIRST_PAGE_BUDGET = 19;
  const NEXT_PAGE_BUDGET = 24;

  let currentBlocks = [];
  let remainingBudget = FIRST_PAGE_BUDGET;

  const pushNewPage = () => {
    pages.push(currentBlocks);
    currentBlocks = [];
    remainingBudget = NEXT_PAGE_BUDGET;
  };

  sortedOrders.forEach((order, orderIndex) => {
    const items = normalizeItems(order.items);
    let offset = 0;
    let isContinuation = false;

    if (items.length === 0) {
      if (remainingBudget < 3.5 && currentBlocks.length > 0) {
        pushNewPage();
      }
      currentBlocks.push({
        order,
        orderNumber: orderIndex + 1,
        items: [],
        startSerial: 1,
        isContinuation: false,
        isLastPart: true,
      });
      remainingBudget -= 3.5;
      return;
    }

    while (offset < items.length) {
      // Reserve space for header + table header + at least 1 row
      const overhead = isContinuation ? 2.8 : 3.2;
      if (remainingBudget < overhead + 1.2 && currentBlocks.length > 0) {
        pushNewPage();
      }

      const availableForRows = Math.max(1, Math.floor(remainingBudget - overhead));
      const sliceCount = Math.min(items.length - offset, availableForRows);
      const chunk = items.slice(offset, offset + sliceCount);
      const nextOffset = offset + sliceCount;
      const isLastPart = nextOffset >= items.length;

      currentBlocks.push({
        order,
        orderNumber: orderIndex + 1,
        items: chunk,
        startSerial: offset + 1,
        isContinuation,
        isLastPart,
      });

      const footerCost = isLastPart && order.note ? 1 : 0.4;
      remainingBudget -= overhead + sliceCount + footerCost;
      offset = nextOffset;
      isContinuation = true;

      if (offset < items.length) {
        pushNewPage();
      }
    }
  });

  if (currentBlocks.length > 0) {
    pages.push(currentBlocks);
  }

  return pages;
}

function buildPageHtml({
  blocks,
  pageIndex,
  totalPages,
  activeBrand,
  outletName,
  fromDate,
  toDate,
  totalOrders,
  grandTotalsDisplay,
}) {
  const isFirst = pageIndex === 0;

  const headerHtml = isFirst
    ? `
      <div style="background-color:#521412;color:#ffffff;padding:16px 20px;border-radius:10px;margin-bottom:14px;">
        <div style="font-size:18px;font-weight:700;color:#F2C94C;line-height:1.3;">
          ${escapeHtml(outletName)} — Order Report (${escapeHtml(activeBrand)})
        </div>
        <div style="margin-top:6px;font-size:12px;color:#FAF6EE;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span>Date Range: <strong>${escapeHtml(fromDate)}</strong> to <strong>${escapeHtml(toDate)}</strong></span>
          <span>Total Orders: <strong>${totalOrders}</strong> &nbsp;|&nbsp; Total: <strong>${escapeHtml(grandTotalsDisplay)}</strong></span>
        </div>
      </div>
    `
    : `
      <div style="background-color:#FAF6EE;border:1px solid #D4A537;color:#521412;padding:8px 14px;border-radius:8px;margin-bottom:12px;display:flex;justify-content:space-between;font-size:12px;font-weight:700;">
        <span>${escapeHtml(outletName)} — Order Report (${escapeHtml(activeBrand)})</span>
        <span>${escapeHtml(fromDate)} to ${escapeHtml(toDate)}</span>
      </div>
    `;

  const blocksHtml = blocks
    .map((block) => {
      const { order, orderNumber, items, startSerial, isContinuation, isLastPart } = block;
      const orderTotals = formatTotalsDisplay({
        totalKg: order.totalWeightKg ?? 0,
        totalPkts: order.totalPackets ?? 0,
        totalBoxes: order.totalBoxes ?? 0,
      });
      const orderOutlet = normalizeOutletName(order.outletName, outletName);
      const displayDate = order.date || '';

      const rowsHtml =
        items.length === 0
          ? `<tr><td colspan="4" style="padding:8px 10px;text-align:center;color:#7A7065;font-size:12px;">No line items</td></tr>`
          : items
              .map((item, idx) => {
                const bg = idx % 2 === 1 ? '#FAF6EE' : '#FFFFFF';
                const sizeText = item.size && item.size !== 'Standard' ? item.size : 'Standard';
                return `
                  <tr style="background-color:${bg};border-bottom:1px solid #E8DFD0;">
                    <td style="padding:6px 8px;width:44px;text-align:center;font-weight:600;color:#521412;border-right:1px solid #E8DFD0;">${startSerial + idx}</td>
                    <td style="padding:6px 10px;font-weight:600;color:#1A120B;border-right:1px solid #E8DFD0;">${escapeHtml(item.nameMr)}</td>
                    <td style="padding:6px 8px;width:82px;text-align:center;color:#3D3126;border-right:1px solid #E8DFD0;">${escapeHtml(sizeText)}</td>
                    <td style="padding:6px 10px;width:170px;text-align:right;font-weight:700;color:#1A120B;">${escapeHtml(formatQtyCell(item))}</td>
                  </tr>
                `;
              })
              .join('');

      const noteHtml =
        isLastPart && order.note && order.note.trim()
          ? `<div style="background-color:#FFFDF5;border-top:1px solid #E8DFD0;padding:6px 10px;font-size:11px;color:#521412;"><strong>Note:</strong> ${escapeHtml(order.note.trim())}</div>`
          : '';

      return `
        <div style="border:1px solid #D4A537;border-radius:8px;overflow:hidden;margin-bottom:12px;background-color:#ffffff;">
          <div style="background-color:#F5EAD4;padding:7px 12px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #D4A537;">
            <div style="font-size:12px;font-weight:700;color:#521412;">
              #${orderNumber}${isContinuation ? ' (contd.)' : ''} &nbsp;•&nbsp; ${escapeHtml(displayDate)} &nbsp;•&nbsp; ${escapeHtml(orderOutlet)}
            </div>
            <div style="font-size:11px;font-weight:700;color:#1A120B;background-color:#F2C94C;padding:2px 8px;border-radius:999px;">
              ${escapeHtml(orderTotals)}
            </div>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:12px;">
            <thead>
              <tr style="background-color:#521412;color:#ffffff;">
                <th style="padding:6px 8px;width:44px;text-align:center;font-weight:700;">No.</th>
                <th style="padding:6px 10px;text-align:left;font-weight:700;">Product</th>
                <th style="padding:6px 8px;width:82px;text-align:center;font-weight:700;">Pack</th>
                <th style="padding:6px 10px;width:170px;text-align:right;font-weight:700;">Quantity</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          ${noteHtml}
        </div>
      `;
    })
    .join('');

  return `
    <div style="width:794px;min-height:1060px;box-sizing:border-box;padding:24px 28px;background-color:#ffffff;font-family:'Noto Sans Devanagari',Inter,Arial,sans-serif;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        ${headerHtml}
        ${blocksHtml}
      </div>
      <div style="margin-top:8px;padding-top:8px;border-top:1px solid #E8DFD0;display:flex;justify-content:space-between;font-size:11px;color:#7A7065;">
        <span>${escapeHtml(outletName)} • ${escapeHtml(activeBrand)}</span>
        <span>Page ${pageIndex + 1} of ${totalPages}</span>
      </div>
    </div>
  `;
}

/**
 * Generates and downloads a multi-page A4 PDF report for the filtered orders
 * using html2canvas + jsPDF so Marathi Devanagari text renders sharply.
 */
export async function generateOrdersPdfReport({
  orders,
  activeBrand = 'Sawai',
  outletName = 'Sawai Masale, Tulshibaug',
  fromDate,
  toDate,
}) {
  if (!Array.isArray(orders) || orders.length === 0) {
    throw new Error('No orders in selected date range');
  }

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness check failure
    }
  }

  const cleanOutlet = normalizeOutletName(outletName, 'Sawai Masale, Tulshibaug');
  const sortedOrders = [...orders].sort(
    (a, b) => getOrderTimestamp(a) - getOrderTimestamp(b)
  );

  const grandTotals = sortedOrders.reduce(
    (acc, o) => {
      acc.totalKg += Number(o.totalWeightKg ?? o.summary?.totalKg ?? 0);
      acc.totalPkts += Number(o.totalPackets ?? o.summary?.totalPkts ?? 0);
      acc.totalBoxes += Number(o.totalBoxes ?? o.summary?.totalBoxes ?? 0);
      return acc;
    },
    { totalKg: 0, totalPkts: 0, totalBoxes: 0 }
  );
  const grandTotalsDisplay = formatTotalsDisplay(grandTotals);

  const pageChunks = paginateOrdersForReport(sortedOrders);
  const totalPages = pageChunks.length;

  const stagingRoot = document.createElement('div');
  stagingRoot.setAttribute('aria-hidden', 'true');
  stagingRoot.style.position = 'fixed';
  stagingRoot.style.left = '-9999px';
  stagingRoot.style.top = '0';
  stagingRoot.style.zIndex = '-1';
  stagingRoot.style.backgroundColor = '#ffffff';
  document.body.appendChild(stagingRoot);

  try {
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidthMm = 210;
    const maxPageHeightMm = 297;

    for (let i = 0; i < totalPages; i++) {
      const pageHost = document.createElement('div');
      pageHost.innerHTML = buildPageHtml({
        blocks: pageChunks[i],
        pageIndex: i,
        totalPages,
        activeBrand,
        outletName: cleanOutlet,
        fromDate,
        toDate,
        totalOrders: sortedOrders.length,
        grandTotalsDisplay,
      });
      const pageEl = pageHost.firstElementChild;
      stagingRoot.appendChild(pageEl);

      const canvas = await html2canvas(pageEl, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        onclone: (clonedDoc) => {
          // Strip Tailwind v4 stylesheets containing oklch() colors inside html2canvas clone
          const sheets = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
          sheets.forEach((node) => {
            const href = node.getAttribute('href') || '';
            if (!href.includes('fonts.googleapis.com')) {
              node.remove();
            }
          });
          clonedDoc.documentElement.style.backgroundColor = '#ffffff';
          clonedDoc.body.style.backgroundColor = '#ffffff';
          clonedDoc.body.style.margin = '0';
        },
      });

      const imgData = canvas.toDataURL('image/png');
      let renderHeightMm = (canvas.height * pageWidthMm) / canvas.width;
      let renderWidthMm = pageWidthMm;
      if (renderHeightMm > maxPageHeightMm) {
        const ratio = maxPageHeightMm / renderHeightMm;
        renderHeightMm = maxPageHeightMm;
        renderWidthMm = pageWidthMm * ratio;
      }

      if (i > 0) {
        doc.addPage();
      }
      doc.addImage(imgData, 'PNG', 0, 0, renderWidthMm, renderHeightMm);
    }

    const safeBrand = String(activeBrand || 'Sawai')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '_');
    const filename = `${safeBrand}_Orders_${fromDate}_to_${toDate}.pdf`;
    doc.save(filename);
    return filename;
  } finally {
    stagingRoot.remove();
  }
}

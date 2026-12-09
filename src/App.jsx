import { useState, useMemo, useEffect } from 'react';
import { Plus, SearchX, CheckCircle2 } from 'lucide-react';
import {
  CATALOG_SEED_VERSION,
  CATEGORIES,
  DEFAULT_SETTINGS,
  INITIAL_PRODUCTS,
  mergeCatalogWithSeed,
} from './data/products';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  formatDateTimeDDMMYYYYAmPm,
  makeCartKey,
  resolveOrderUnit,
  sanitizePhoneNumber,
  summarizeCart,
} from './utils/orderUtils';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import StickyCartBar from './components/StickyCartBar';
import OrderReviewDrawer from './components/OrderReviewDrawer';
import OrderHistoryView from './components/OrderHistoryView';
import ManageCatalogModal from './components/ManageCatalogModal';
import SettingsModal from './components/SettingsModal';

const CART_STORAGE_KEY = 'sawai_active_cart';
const LEGACY_CART_STORAGE_KEY = 'sawai_draft_cart_v1';
const HISTORY_STORAGE_KEY = 'sawai_order_history';
const LEGACY_HISTORY_STORAGE_KEY = 'sawai_order_history_v1';

function readInitialWithMigration(primaryKey, legacyKey, fallback) {
  try {
    const primary = window.localStorage.getItem(primaryKey);
    const parsedPrimary = primary !== null ? JSON.parse(primary) : null;
    const isPrimaryNonEmpty =
      parsedPrimary !== null &&
      (Array.isArray(parsedPrimary)
        ? parsedPrimary.length > 0
        : Object.keys(parsedPrimary).length > 0);

    if (isPrimaryNonEmpty) return parsedPrimary;

    const legacy = window.localStorage.getItem(legacyKey);
    if (legacy !== null) {
      const parsedLegacy = JSON.parse(legacy);
      const isLegacyNonEmpty =
        parsedLegacy !== null &&
        (Array.isArray(parsedLegacy)
          ? parsedLegacy.length > 0
          : Object.keys(parsedLegacy).length > 0);
      if (isLegacyNonEmpty) {
        window.localStorage.setItem(primaryKey, legacy);
        return parsedLegacy;
      }
    }

    if (parsedPrimary !== null) return parsedPrimary;
  } catch {
    // Ignore storage errors
  }
  return fallback;
}

function readOrderHistoryFromStorage() {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

export default function App() {
  const [products, setProducts] = useLocalStorage('sawai_products_v1', INITIAL_PRODUCTS);
  const [cart, setCart] = useLocalStorage(CART_STORAGE_KEY, () =>
    readInitialWithMigration(CART_STORAGE_KEY, LEGACY_CART_STORAGE_KEY, {})
  );
  const [orderHistory, setOrderHistory] = useLocalStorage(HISTORY_STORAGE_KEY, () =>
    readInitialWithMigration(HISTORY_STORAGE_KEY, LEGACY_HISTORY_STORAGE_KEY, [])
  );
  const [settings, setSettings] = useLocalStorage('sawai_settings_v1', DEFAULT_SETTINGS);

  // Auto-migrate old default or empty WhatsApp number in localStorage
  useEffect(() => {
    setSettings((prev) => {
      const currentDigits = String(prev?.whatsappNumber || '').replace(/\D/g, '');
      if (
        !currentDigits ||
        currentDigits === '919765567528' ||
        currentDigits === '9765567528'
      ) {
        const next = {
          ...DEFAULT_SETTINGS,
          ...prev,
          whatsappNumber: DEFAULT_SETTINGS.whatsappNumber,
        };
        try {
          window.localStorage.setItem('sawai_settings_v1', JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      }
      return prev;
    });
  }, [setSettings]);

  useEffect(() => {
    setProducts((prev) => {
      const merged = mergeCatalogWithSeed(prev);
      return merged.length !== prev.length ? merged : prev;
    });
    try {
      window.localStorage.setItem(
        'sawai_catalog_seed_version',
        String(CATALOG_SEED_VERSION)
      );
    } catch {
      // Ignore storage errors
    }
  }, [setProducts]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [expandedProductId, setExpandedProductId] = useState(null);
  const [toast, setToast] = useState(null);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__sawaiToastTimer);
    window.__sawaiToastTimer = window.setTimeout(() => setToast(null), 3200);
  };

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      showToast('App home screen वर जोडले आहे!');
    }
  };

  // Bilingual Search + Category Filtering
  const filteredProducts = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const targetCategory = selectedCategory.trim();

    return products.filter((product) => {
      if (
        targetCategory !== 'All' &&
        (product.category || '').trim() !== targetCategory
      ) {
        return false;
      }
      if (tokens.length === 0) return true;

      const searchable = `${product.nameMr || ''} ${product.keywordsEn || ''} ${
        product.brand || ''
      }`.toLowerCase();

      return tokens.every((token) => searchable.includes(token));
    });
  }, [products, selectedCategory, searchQuery]);

  // Cart Summary
  const cartSummary = useMemo(
    () => summarizeCart(cart, products),
    [cart, products]
  );

  // Single-open accordion: auto-expand only when search yields exactly 1 match
  useEffect(() => {
    if (searchQuery.trim() && filteredProducts.length === 1) {
      setExpandedProductId(filteredProducts[0].id);
    } else {
      setExpandedProductId(null);
    }
  }, [searchQuery, selectedCategory, filteredProducts]);

  // Collapse open accordion row when tapping outside product cards
  useEffect(() => {
    if (!expandedProductId) return;
    const handleOutsidePointerDown = (e) => {
      const target = e.target;
      if (target instanceof Element && !target.closest('[data-product-card-id]')) {
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        setExpandedProductId(null);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [expandedProductId]);

  const handleToggleExpand = (productId) => {
    setExpandedProductId((prev) => (prev === productId ? null : productId));
  };

  const handleCollapseAccordion = () => {
    setExpandedProductId(null);
  };

  // Cart Mutations
  const handleSetQty = (product, size, nextQty, unit = 'kg') => {
    const key = makeCartKey(product.id, size);
    const resolvedUnit = resolveOrderUnit(product.unitType, size, unit);
    const rawQty = Math.max(0, Number(nextQty) || 0);
    const cleanQty =
      resolvedUnit === 'packets' ? Math.round(rawQty) : Number(rawQty.toFixed(2));

    setCart((prev) => {
      const next = { ...prev };
      if (cleanQty <= 0) {
        delete next[key];
      } else {
        next[key] = {
          productId: product.id,
          nameMr: product.nameMr,
          brand: product.brand,
          unitType: product.unitType,
          size,
          qty: cleanQty,
          unit: resolvedUnit,
        };
      }
      return next;
    });
  };

  const handleAdjustQty = (product, size, delta, unit = 'kg') => {
    const key = makeCartKey(product.id, size);
    const currentQty = Number(cart[key]?.qty || 0);
    const currentUnit = cart[key]?.unit || unit;
    handleSetQty(product, size, Math.max(0, currentQty + delta), currentUnit);
  };

  const handleSetUnit = (product, size, newUnit) => {
    const key = makeCartKey(product.id, size);
    setCart((prev) => {
      const existing = prev[key];
      if (!existing) {
        return {
          ...prev,
          [key]: {
            productId: product.id,
            nameMr: product.nameMr,
            brand: product.brand,
            unitType: product.unitType,
            size,
            qty: 0,
            unit: newUnit,
          },
        };
      }
      return {
        ...prev,
        [key]: {
          ...existing,
          unit: newUnit,
        },
      };
    });
  };

  const handleAdjustItemById = (productId, size, delta, unit) => {
    const existing = cart[makeCartKey(productId, size)];
    const product = products.find((p) => p.id === productId) || {
      id: productId,
      nameMr: existing?.nameMr || 'उत्पादन',
      brand: existing?.brand || 'सवाई',
      unitType:
        existing?.unitType ||
        (unit === 'kg' || unit === 'packets' ? 'gram_packs' : 'flexible'),
    };
    handleAdjustQty(product, size, delta, unit);
  };

  const handleRemoveCartItem = (key) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleClearCart = () => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({}));
    } catch {
      // Ignore storage errors
    }
    setCart({});
    setIsReviewOpen(false);
    showToast('कार्ट रिकामे केले.');
  };

  const handleSendWhatsApp = ({ outletName, note, message }) => {
    if (!cartSummary.items || cartSummary.items.length === 0) return;
    const now = new Date();
    const newOrder = {
      id: `ORD-${now.getTime()}`,
      date: formatDateTimeDDMMYYYYAmPm(now),
      outletName,
      items: cartSummary.items.map((item) => ({
        productId: item.productId,
        nameMr: item.nameMr,
        size: item.size,
        quantity: item.qty,
        unit: item.unit,
        unitType: item.unitType,
        packetCount: item.packetCount,
        weightKg: item.weightKg,
      })),
      totalWeightKg: cartSummary.totalKg,
      totalPackets: cartSummary.totalPkts,
      totalBoxes: cartSummary.totalBoxes,
      note: note || '',
      whatsappText: message,
    };

    // 1. Synchronously read, prepend, and persist order history BEFORE WhatsApp redirect
    const existingHistory = readOrderHistoryFromStorage();
    const updatedHistory = [
      newOrder,
      ...(existingHistory.length > 0 ? existingHistory : orderHistory),
    ].filter(
      (entry, idx, arr) => idx === arr.findIndex((o) => o.id === entry.id)
    );

    try {
      window.localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(updatedHistory)
      );
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({}));
    } catch {
      // Ignore storage errors
    }

    setOrderHistory(updatedHistory);
    setCart({});
    setIsReviewOpen(false);
    showToast('ऑर्डर सेव्ह झाली आणि WhatsApp उघडले!');

    // 2. Open WhatsApp after synchronous persistence
    const phone = sanitizePhoneNumber(settings.whatsappNumber);
    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleOpenHistory = () => {
    const stored = readOrderHistoryFromStorage();
    if (stored.length > 0) {
      setOrderHistory(stored);
    }
    setIsHistoryOpen(true);
  };

  const handleRepeatOrder = (order) => {
    const restoredCart = {};
    for (const item of order.items || []) {
      const qty = Number(item.quantity ?? item.qty ?? 0);
      if (qty <= 0) continue;
      const key = makeCartKey(item.productId, item.size);
      const matchedProduct = products.find((p) => p.id === item.productId);
      const unitType =
        matchedProduct?.unitType ||
        item.unitType ||
        (item.unit === 'kg' || item.unit === 'packets' ? 'gram_packs' : 'flexible');
      restoredCart[key] = {
        productId: item.productId,
        nameMr: matchedProduct?.nameMr || item.nameMr,
        brand: matchedProduct?.brand || item.brand || 'सवाई',
        unitType,
        size: item.size,
        qty,
        unit: resolveOrderUnit(unitType, item.size, item.unit),
      };
    }

    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(restoredCart));
    } catch {
      // Ignore storage errors
    }

    setCart(restoredCart);
    setIsHistoryOpen(false);
    showToast('मागील ऑर्डर कार्टमध्ये लोड झाली!');
  };

  const handleDeleteHistoryOrder = (orderId) => {
    const current = readOrderHistoryFromStorage();
    const source = current.length > 0 ? current : orderHistory;
    const nextHistory = source.filter((o) => o.id !== orderId);
    try {
      window.localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(nextHistory)
      );
    } catch {
      // Ignore storage errors
    }
    setOrderHistory(nextHistory);
  };

  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    setSelectedCategory(newProduct.category);
    showToast(`"${newProduct.nameMr}" कॅटलॉगमध्ये जोडले!`);
  };

  const handleDeleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('उत्पादन कॅटलॉग मधून काढले.');
  };

  const handleImportProducts = (importedList) => {
    setProducts((prev) => [...prev, ...importedList]);
    showToast(`${importedList.length} नवीन उत्पादने जोडली!`);
  };

  const handleResetCatalog = () => {
    setProducts(INITIAL_PRODUCTS);
    showToast('मूळ कॅटलॉग रिसेट केला.');
  };

  const handleSaveSettings = (nextSettings) => {
    setSettings(nextSettings);
    showToast('आउटलेट सेटिंग्ज सेव्ह झाल्या.');
  };

  return (
    <div className="min-h-dvh bg-[#F8F6F2] text-[#222222]">
      <Header
        isHistoryOpen={isHistoryOpen}
        onOpenHistory={handleOpenHistory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        historyCount={orderHistory.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
        canInstall={Boolean(deferredPrompt)}
        onInstallApp={handleInstallApp}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed left-1/2 top-16 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#222222] px-4 py-2 text-xs font-semibold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F2C94C]" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`mx-auto max-w-2xl px-4 pt-2 ${
          cartSummary.itemCount > 0 ? 'pb-28' : 'pb-10'
        }`}
      >
        {/* Quick Summary Strip */}
        <div className="mb-2.5 flex items-center justify-between px-0.5 text-xs font-medium text-neutral-500">
          <span>
            {filteredProducts.length} उत्पादने
            {selectedCategory !== 'All' ? ` • ${selectedCategory}` : ''}
          </span>
          <div className="flex items-center gap-3">
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="font-bold text-[#D32F2F]"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-0.5 font-semibold text-[#5D1916] hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>नवीन जोडा</span>
            </button>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D7CFC1] bg-white p-8 text-center shadow-2xs">
            <SearchX className="mx-auto h-10 w-10 text-[#5D1916]/35" />
            <p className="mt-2 text-sm font-bold text-[#222222]">
              {searchQuery
                ? `"${searchQuery}" साठी कोणतेही उत्पादन सापडले नाही`
                : `"${selectedCategory}" मध्ये सध्या उत्पादने नाहीत`}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              {searchQuery
                ? 'कृपया मराठी किंवा English शब्द बदलून शोधा.'
                : 'तुम्ही "+ नवीन जोडा" बटण वापरून या कॅटेगरीत नवीन उत्पादने जोडू शकता.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="rounded-xl border border-[#D7CFC1] bg-[#F8F6F2] px-3.5 py-2 text-xs font-bold text-[#5D1916]"
                >
                  सर्व उत्पादने पहा
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1 rounded-xl bg-[#D32F2F] px-3.5 py-2 text-xs font-bold text-white shadow-sm"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>नवीन उत्पादन जोडा</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                cart={cart}
                isExpanded={expandedProductId === product.id}
                onToggleExpand={() => handleToggleExpand(product.id)}
                onCollapse={handleCollapseAccordion}
                onSetQty={handleSetQty}
                onSetUnit={handleSetUnit}
              />
            ))}
          </div>
        )}
      </main>

      <StickyCartBar
        summary={cartSummary}
        onReviewOrder={() => setIsReviewOpen(true)}
      />

      <OrderReviewDrawer
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        summary={cartSummary}
        defaultOutletName={settings.outletName}
        onAdjustItem={handleAdjustItemById}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onSendWhatsApp={handleSendWhatsApp}
      />

      <OrderHistoryView
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={orderHistory}
        onRepeatOrder={handleRepeatOrder}
        onDeleteOrder={handleDeleteHistoryOrder}
      />

      <ManageCatalogModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        products={products}
        initialCategory={selectedCategory}
        onAddProduct={handleAddProduct}
        onDeleteProduct={handleDeleteProduct}
        onImportProducts={handleImportProducts}
        onResetCatalog={handleResetCatalog}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={handleSaveSettings}
      />
    </div>
  );
}

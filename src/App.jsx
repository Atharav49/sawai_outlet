import { useState, useMemo, useEffect } from 'react';
import { Plus, SearchX, CheckCircle2, ShoppingBag, AlertTriangle } from 'lucide-react';
import {
  CATALOG_SEED_VERSION,
  DEFAULT_BRANDS,
  DEFAULT_CATALOG_OVERRIDES,
  DEFAULT_SETTINGS,
  INITIAL_PRODUCTS,
  mergeCatalogWithOverrides,
} from './data/products';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useServiceWorkerUpdate } from './hooks/useServiceWorkerUpdate';
import {
  formatDateTimeDDMMYYYYAmPm,
  inferBrandForOrder,
  inferBrandForPendingItem,
  makeCartKey,
  normalizeOutletName,
  resolveOrderUnit,
  summarizeCart,
} from './utils/orderUtils';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import StickyCartBar from './components/StickyCartBar';
import OrderReviewDrawer from './components/OrderReviewDrawer';
import OrderHistoryView from './components/OrderHistoryView';
import ManageCatalogModal from './components/ManageCatalogModal';
import SettingsModal from './components/SettingsModal';
import HelpModal from './components/HelpModal';
import UpdateBanner from './components/UpdateBanner';
import PendingItemsBanner from './components/PendingItemsBanner';

const CART_STORAGE_KEY = 'sawai_active_cart';
const LEGACY_CART_STORAGE_KEY = 'sawai_draft_cart_v1';
const HISTORY_STORAGE_KEY = 'sawai_order_history';
const LEGACY_HISTORY_STORAGE_KEY = 'sawai_order_history_v1';
const PENDING_ITEMS_STORAGE_KEY = 'sawai_pending_items';
const INCLUDE_PENDING_STORAGE_KEY = 'sawai_include_pending';
const INCLUDE_PENDING_BY_BRAND_STORAGE_KEY = 'sawai_include_pending_by_brand';
const CATALOG_OVERRIDES_STORAGE_KEY = 'sawai_catalog_overrides';
const CARTS_BY_BRAND_STORAGE_KEY = 'sawai_carts_by_brand';
const BRAND_SUPPLIERS_STORAGE_KEY = 'sawai_brand_suppliers';

function readInitialBrandSuppliers() {
  try {
    let sawaiSavedPhone = DEFAULT_SETTINGS.whatsappNumber;
    const settingsRaw = window.localStorage.getItem('sawai_settings_v1');
    if (settingsRaw !== null) {
      const parsedSettings = JSON.parse(settingsRaw);
      const digits = String(parsedSettings?.whatsappNumber || '').replace(/\D/g, '');
      if (digits && digits !== '919765567528' && digits !== '9765567528') {
        sawaiSavedPhone = digits;
      }
    }

    const raw = window.localStorage.getItem(BRAND_SUPPLIERS_STORAGE_KEY);
    if (raw !== null) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved) && saved.length > 0) {
        const savedMap = new Map(saved.map((b) => [b.brand, b]));
        const merged = DEFAULT_BRANDS.map((def) => {
          const existing = savedMap.get(def.brand);
          if (!existing) {
            return def.brand === 'Sawai'
              ? { ...def, whatsappNumber: sawaiSavedPhone }
              : def;
          }
          return {
            ...def,
            ...existing,
            whatsappNumber:
              def.brand === 'Sawai' && !existing.whatsappNumber
                ? sawaiSavedPhone
                : existing.whatsappNumber || '',
          };
        });
        for (const item of saved) {
          if (item?.brand && !merged.some((m) => m.brand === item.brand)) {
            merged.push(item);
          }
        }
        return merged;
      }
    }

    return DEFAULT_BRANDS.map((b) =>
      b.brand === 'Sawai' ? { ...b, whatsappNumber: sawaiSavedPhone } : b
    );
  } catch {
    return DEFAULT_BRANDS;
  }
}

function readInitialCartsByBrand() {
  try {
    const raw = window.localStorage.getItem(CARTS_BY_BRAND_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed;
      }
    }

    // Migrate existing Sawai cart if present
    const existingCart = readInitialWithMigration(
      CART_STORAGE_KEY,
      LEGACY_CART_STORAGE_KEY,
      {}
    );
    if (existingCart && Object.keys(existingCart).length > 0) {
      const migrated = { Sawai: existingCart };
      window.localStorage.setItem(
        CARTS_BY_BRAND_STORAGE_KEY,
        JSON.stringify(migrated)
      );
      return migrated;
    }
  } catch {
    // Ignore storage errors
  }
  return {};
}

function readInitialCatalogOverrides() {
  try {
    const raw = window.localStorage.getItem(CATALOG_OVERRIDES_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      return {
        addedPacks: parsed?.addedPacks || {},
        customProducts: Array.isArray(parsed?.customProducts)
          ? parsed.customProducts
          : [],
        removedProductIds: Array.isArray(parsed?.removedProductIds)
          ? parsed.removedProductIds
          : [],
      };
    }

    // Migrate any legacy custom products from sawai_products_v1 if present
    const legacyRaw = window.localStorage.getItem('sawai_products_v1');
    if (legacyRaw !== null) {
      const legacyList = JSON.parse(legacyRaw);
      if (Array.isArray(legacyList)) {
        const seedIds = new Set(INITIAL_PRODUCTS.map((p) => p.id));
        const migratedCustom = legacyList
          .filter((p) => p && p.id && !seedIds.has(p.id))
          .map((p) => ({ ...p, isCustom: true }));
        if (migratedCustom.length > 0) {
          const migratedOverrides = {
            ...DEFAULT_CATALOG_OVERRIDES,
            customProducts: migratedCustom,
          };
          window.localStorage.setItem(
            CATALOG_OVERRIDES_STORAGE_KEY,
            JSON.stringify(migratedOverrides)
          );
          return migratedOverrides;
        }
      }
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_CATALOG_OVERRIDES;
}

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
  const [activeBrand, setActiveBrand] = useState('Sawai');
  const [brandSuppliers, setBrandSuppliers] = useLocalStorage(
    BRAND_SUPPLIERS_STORAGE_KEY,
    readInitialBrandSuppliers
  );
  const [catalogOverrides, setCatalogOverrides] = useLocalStorage(
    CATALOG_OVERRIDES_STORAGE_KEY,
    readInitialCatalogOverrides
  );
  const products = useMemo(
    () => mergeCatalogWithOverrides(INITIAL_PRODUCTS, catalogOverrides),
    [catalogOverrides]
  );
  const [cartsByBrand, setCartsByBrand] = useLocalStorage(
    CARTS_BY_BRAND_STORAGE_KEY,
    readInitialCartsByBrand
  );
  const cart = useMemo(
    () => cartsByBrand[activeBrand] || {},
    [cartsByBrand, activeBrand]
  );
  const setCart = (updater) => {
    setCartsByBrand((prev) => {
      const currentBrandCart = prev[activeBrand] || {};
      const nextBrandCart =
        typeof updater === 'function' ? updater(currentBrandCart) : updater;
      if (!nextBrandCart || Object.keys(nextBrandCart).length === 0) {
        const copy = { ...prev };
        delete copy[activeBrand];
        return copy;
      }
      return {
        ...prev,
        [activeBrand]: nextBrandCart,
      };
    });
  };
  const [orderHistory, setOrderHistory] = useLocalStorage(HISTORY_STORAGE_KEY, () =>
    readInitialWithMigration(HISTORY_STORAGE_KEY, LEGACY_HISTORY_STORAGE_KEY, [])
  );
  const [settings, setSettings] = useLocalStorage('sawai_settings_v1', DEFAULT_SETTINGS);
  const [pendingItems, setPendingItems] = useLocalStorage(PENDING_ITEMS_STORAGE_KEY, []);
  const [includePendingByBrand, setIncludePendingByBrand] = useLocalStorage(
    INCLUDE_PENDING_BY_BRAND_STORAGE_KEY,
    () => {
      try {
        const legacy = window.localStorage.getItem(INCLUDE_PENDING_STORAGE_KEY);
        if (legacy === 'true') return { Sawai: true };
      } catch {
        // Ignore storage errors
      }
      return {};
    }
  );
  const includePendingInNextOrder = Boolean(includePendingByBrand?.[activeBrand]);

  // Auto-migrate old default WhatsApp number and legacy shop name in localStorage
  useEffect(() => {
    setSettings((prev) => {
      const currentDigits = String(prev?.whatsappNumber || '').replace(/\D/g, '');
      const needsPhoneMigration =
        !currentDigits ||
        currentDigits === '919765567528' ||
        currentDigits === '9765567528';
      const normalizedOutlet = normalizeOutletName(
        prev?.outletName,
        DEFAULT_SETTINGS.outletName
      );
      const needsOutletMigration = prev?.outletName !== normalizedOutlet;

      if (needsPhoneMigration || needsOutletMigration) {
        const next = {
          ...DEFAULT_SETTINGS,
          ...prev,
          outletName: normalizedOutlet,
          whatsappNumber: needsPhoneMigration
            ? DEFAULT_SETTINGS.whatsappNumber
            : prev.whatsappNumber,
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
    try {
      window.localStorage.setItem(
        'sawai_catalog_seed_version',
        String(CATALOG_SEED_VERSION)
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Ensure any legacy pending items in localStorage have an inferred brand field
  useEffect(() => {
    setPendingItems((prev) => {
      if (!Array.isArray(prev) || prev.length === 0) return prev;
      let changed = false;
      const normalized = prev.map((item) => {
        if (typeof item?.brand === 'string' && item.brand.trim()) return item;
        changed = true;
        return {
          ...item,
          brand: inferBrandForPendingItem(item, products, orderHistory),
        };
      });
      return changed ? normalized : prev;
    });
  }, [products, orderHistory, setPendingItems]);

  // Ensure any legacy saved orders in localStorage have an inferred brand and updated outletName
  useEffect(() => {
    setOrderHistory((prev) => {
      if (!Array.isArray(prev) || prev.length === 0) return prev;
      let changed = false;
      const normalized = prev.map((order) => {
        const resolvedBrand = inferBrandForOrder(order, products);
        const resolvedOutlet = normalizeOutletName(
          order?.outletName,
          DEFAULT_SETTINGS.outletName
        );
        if (order?.brand === resolvedBrand && order?.outletName === resolvedOutlet) {
          return order;
        }
        changed = true;
        return {
          ...order,
          brand: resolvedBrand,
          outletName: resolvedOutlet,
        };
      });
      return changed ? normalized : prev;
    });
  }, [products, setOrderHistory]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isPendingBannerDismissed, setIsPendingBannerDismissed] = useState(false);
  const [showClearPendingPrompt, setShowClearPendingPrompt] = useState(false);
  const [expandedProductId, setExpandedProductId] = useState(null);
  const [toast, setToast] = useState(null);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const { updateAvailable, isUpdating, applyUpdate, dismissUpdate } =
    useServiceWorkerUpdate();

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

  const activeBrandInfo = useMemo(
    () =>
      brandSuppliers.find((b) => b.brand === activeBrand) ||
      brandSuppliers[0] ||
      DEFAULT_BRANDS[0],
    [brandSuppliers, activeBrand]
  );

  const activeBrandWhatsApp =
    activeBrandInfo.whatsappNumber ||
    (activeBrand === 'Sawai' ? settings.whatsappNumber : '');

  // Products belonging ONLY to the active brand
  const brandProducts = useMemo(
    () => products.filter((p) => (p.brand || 'Sawai') === activeBrand),
    [products, activeBrand]
  );

  // Categories present ONLY under the selected brand
  const availableCategories = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const product of brandProducts) {
      const cat = (product.category || '').trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [brandProducts]);

  // Distinct products currently in active brand cart (qty > 0) for "निवडलेले (X)" pill
  const selectedProductIds = useMemo(() => {
    const ids = new Set();
    for (const entry of Object.values(cart || {})) {
      if (Number(entry?.qty || 0) > 0 && entry?.productId) {
        ids.add(entry.productId);
      }
    }
    return ids;
  }, [cart]);

  // Badge counts of pending cart items per brand for Header Brand Switcher
  const cartCountsByBrand = useMemo(() => {
    const counts = {};
    for (const b of brandSuppliers) {
      const bCart = cartsByBrand[b.brand] || {};
      const distinctIds = new Set();
      for (const entry of Object.values(bCart)) {
        if (Number(entry?.qty || 0) > 0 && entry?.productId) {
          distinctIds.add(entry.productId);
        }
      }
      counts[b.brand] = distinctIds.size;
    }
    return counts;
  }, [brandSuppliers, cartsByBrand]);

  // Bilingual Search + Category Filtering scoped to activeBrand
  const filteredProducts = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const targetCategory = selectedCategory.trim();

    return brandProducts.filter((product) => {
      if (targetCategory === 'SELECTED') {
        if (!selectedProductIds.has(product.id)) return false;
      } else if (
        targetCategory !== 'All' &&
        (product.category || '').trim() !== targetCategory
      ) {
        return false;
      }
      if (tokens.length === 0) return true;

      const searchable = `${product.nameMr || ''} ${product.nameEn || ''} ${
        product.keywordsEn || ''
      } ${product.brand || ''} ${product.brandMr || ''}`.toLowerCase();

      return tokens.every((token) => searchable.includes(token));
    });
  }, [brandProducts, selectedCategory, searchQuery, selectedProductIds]);

  // Pending/missing items strictly scoped to the active brand
  const activePendingItems = useMemo(
    () =>
      (Array.isArray(pendingItems) ? pendingItems : []).filter(
        (item) => inferBrandForPendingItem(item, products, orderHistory) === activeBrand
      ),
    [pendingItems, products, orderHistory, activeBrand]
  );

  // Order history strictly scoped to the active brand
  const activeBrandHistory = useMemo(
    () =>
      (Array.isArray(orderHistory) ? orderHistory : []).filter(
        (order) => inferBrandForOrder(order, products) === activeBrand
      ),
    [orderHistory, products, activeBrand]
  );

  // Cart Summary for active brand only
  const cartSummary = useMemo(
    () => summarizeCart(cart, brandProducts),
    [cart, brandProducts]
  );

  const handleSelectBrand = (brandKey) => {
    setActiveBrand(brandKey);
    setSelectedCategory('All');
    setSearchQuery('');
    setExpandedProductId(null);
    setIsPendingBannerDismissed(false);
    setShowClearPendingPrompt(false);
  };

  const handleAddNewBrand = (newBrandObj) => {
    setBrandSuppliers((prev) => {
      const exists = prev.some(
        (b) => b.brand.toLowerCase() === newBrandObj.brand.toLowerCase()
      );
      if (exists) return prev;
      return [...prev, newBrandObj];
    });
    setActiveBrand(newBrandObj.brand);
    setSelectedCategory('All');
    setSearchQuery('');
    setExpandedProductId(null);
    showToast(`"${newBrandObj.brandMr}" ब्रँड जोडला!`);
  };

  const handleSaveBrandNumber = (brandKey, cleanedNumber) => {
    setBrandSuppliers((prev) =>
      prev.map((b) =>
        b.brand === brandKey ? { ...b, whatsappNumber: cleanedNumber } : b
      )
    );
    if (brandKey === 'Sawai') {
      setSettings((prev) => ({ ...prev, whatsappNumber: cleanedNumber }));
    }
    showToast(`${brandKey} WhatsApp नंबर सेव्ह झाला!`);
  };

  const handleToggleExpand = (productId) => {
    setExpandedProductId((prev) => (prev === productId ? null : productId));
  };

  // Cart Mutations
  const handleSetQty = (product, size, nextQty, unit = 'kg') => {
    const key = makeCartKey(product.id, size);
    const resolvedUnit = resolveOrderUnit(
      product.unitType,
      size,
      unit,
      product.packConfigs?.[size]
    );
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
    if (activeBrand === 'Sawai') {
      try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({}));
      } catch {
        // Ignore storage errors
      }
    }
    setCart({});
    setIsReviewOpen(false);
    showToast('कार्ट रिकामे केले.');
  };

  const handleSaveOrderRecord = ({
    outletName,
    note,
    message,
    toastMessage,
  }) => {
    if (!cartSummary.items || cartSummary.items.length === 0) return;
    const now = new Date();
    const newOrder = {
      id: `ORD-${now.getTime()}`,
      date: formatDateTimeDDMMYYYYAmPm(now),
      brand: activeBrand,
      brandMr: activeBrandInfo.brandMr,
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

    // Synchronously read, prepend, and persist order history
    const existingHistory = readOrderHistoryFromStorage();
    const updatedHistory = [
      newOrder,
      ...(existingHistory.length > 0 ? existingHistory : orderHistory),
    ].filter(
      (entry, idx, arr) => idx === arr.findIndex((o) => o.id === entry.id)
    );

    const nextCartsByBrand = { ...cartsByBrand };
    delete nextCartsByBrand[activeBrand];

    try {
      window.localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(updatedHistory)
      );
      window.localStorage.setItem(
        CARTS_BY_BRAND_STORAGE_KEY,
        JSON.stringify(nextCartsByBrand)
      );
      if (activeBrand === 'Sawai') {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({}));
      }
    } catch {
      // Ignore storage errors
    }

    setOrderHistory(updatedHistory);
    setCartsByBrand(nextCartsByBrand);
    setIsReviewOpen(false);
    if (includePendingInNextOrder && activePendingItems.length > 0) {
      setShowClearPendingPrompt(true);
    }
    showToast(toastMessage || 'ऑर्डर सेव्ह झाली आणि WhatsApp उघडले!');
  };

  const handleTogglePendingItem = (itemPayload) => {
    const resolvedBrand = inferBrandForPendingItem(
      itemPayload,
      products,
      orderHistory
    );
    setPendingItems((prev) => {
      const exists = prev.some((p) => p.id === itemPayload.id);
      if (exists) {
        return prev.filter((p) => p.id !== itemPayload.id);
      }
      setIsPendingBannerDismissed(false);
      return [
        {
          ...itemPayload,
          brand: resolvedBrand,
          note: '',
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const handleUpdatePendingNote = (pendingId, noteText) => {
    setPendingItems((prev) =>
      prev.map((p) => (p.id === pendingId ? { ...p, note: noteText } : p))
    );
  };

  const handleResolvePendingItem = (pendingId) => {
    setPendingItems((prev) => {
      const targetItem = prev.find((p) => p.id === pendingId);
      const targetBrand = targetItem
        ? inferBrandForPendingItem(targetItem, products, orderHistory)
        : activeBrand;
      const next = prev.filter((p) => p.id !== pendingId);
      const remainingForBrand = next.filter(
        (p) => inferBrandForPendingItem(p, products, orderHistory) === targetBrand
      );
      if (remainingForBrand.length === 0) {
        setIncludePendingByBrand((incPrev) => ({
          ...incPrev,
          [targetBrand]: false,
        }));
        if (targetBrand === activeBrand) {
          setShowClearPendingPrompt(false);
        }
      }
      return next;
    });
    showToast('बाकी आयटम क्लिअर केला!');
  };

  const handleClearAllPending = () => {
    setPendingItems((prev) =>
      prev.filter(
        (item) => inferBrandForPendingItem(item, products, orderHistory) !== activeBrand
      )
    );
    setIncludePendingByBrand((prev) => ({
      ...prev,
      [activeBrand]: false,
    }));
    setShowClearPendingPrompt(false);
    showToast(`${activeBrand} चा सर्व बाकी माल क्लिअर केला!`);
  };

  const handleToggleIncludePending = () => {
    setIncludePendingByBrand((prev) => {
      const nextVal = !prev?.[activeBrand];
      showToast(
        nextVal
          ? `${activeBrand} चा बाकी माल पुढच्या ऑर्डर स्लिपवर जोडला!`
          : `${activeBrand} चा बाकी माल पुढच्या ऑर्डरमधून काढला.`
      );
      return { ...prev, [activeBrand]: nextVal };
    });
  };

  const handleOpenHistory = () => {
    const stored = readOrderHistoryFromStorage();
    if (stored.length > 0) {
      const normalized = stored.map((order) => {
        const resolvedBrand = inferBrandForOrder(order, products);
        const resolvedOutlet = normalizeOutletName(
          order?.outletName,
          DEFAULT_SETTINGS.outletName
        );
        return order?.brand === resolvedBrand && order?.outletName === resolvedOutlet
          ? order
          : { ...order, brand: resolvedBrand, outletName: resolvedOutlet };
      });
      setOrderHistory(normalized);
    }
    setIsHistoryOpen(true);
  };

  const handleRepeatOrder = (order) => {
    const targetBrand = inferBrandForOrder(order, products);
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
        brand: matchedProduct?.brand || item.brand || targetBrand,
        unitType,
        size: item.size,
        qty,
        unit: resolveOrderUnit(
          unitType,
          item.size,
          item.unit,
          matchedProduct?.packConfigs?.[item.size]
        ),
      };
    }

    setCartsByBrand((prev) => {
      const next = { ...prev, [targetBrand]: restoredCart };
      try {
        window.localStorage.setItem(
          CARTS_BY_BRAND_STORAGE_KEY,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage errors
      }
      return next;
    });

    setActiveBrand(targetBrand);
    setSelectedCategory('All');
    setSearchQuery('');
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

  const handleAddPackToProduct = (productId, packConfig) => {
    setCatalogOverrides((prev) => {
      const customList = Array.isArray(prev?.customProducts) ? prev.customProducts : [];
      const isCustomProduct = customList.some((p) => p.id === productId);

      if (isCustomProduct) {
        return {
          ...prev,
          customProducts: customList.map((p) => {
            if (p.id !== productId) return p;
            const existingSizes = Array.isArray(p.sizes) ? p.sizes : [];
            const exists = existingSizes.some(
              (s) => s.trim().toLowerCase() === packConfig.label.toLowerCase()
            );
            return {
              ...p,
              sizes: exists ? existingSizes : [...existingSizes, packConfig.label],
              packConfigs: {
                ...(p.packConfigs || {}),
                [packConfig.label]: packConfig,
              },
            };
          }),
        };
      }

      const addedMap = prev?.addedPacks || {};
      const existingPacks = Array.isArray(addedMap[productId]) ? addedMap[productId] : [];
      const filtered = existingPacks.filter(
        (pk) =>
          (typeof pk === 'string' ? pk : pk.label).trim().toLowerCase() !==
          packConfig.label.toLowerCase()
      );
      return {
        ...prev,
        addedPacks: {
          ...addedMap,
          [productId]: [...filtered, packConfig],
        },
      };
    });
    showToast(`${packConfig.label} पॅक जोडला!`);
  };

  const handleRemoveCustomPack = (productId, sizeLabel) => {
    const norm = sizeLabel.trim().toLowerCase();
    setCatalogOverrides((prev) => {
      const customList = Array.isArray(prev?.customProducts) ? prev.customProducts : [];
      const isCustomProduct = customList.some((p) => p.id === productId);

      if (isCustomProduct) {
        return {
          ...prev,
          customProducts: customList.map((p) => {
            if (p.id !== productId) return p;
            const nextSizes = (p.sizes || []).filter(
              (s) => s.trim().toLowerCase() !== norm
            );
            const nextConfigs = { ...(p.packConfigs || {}) };
            delete nextConfigs[sizeLabel];
            return {
              ...p,
              sizes: nextSizes.length > 0 ? nextSizes : ['Standard'],
              packConfigs: nextConfigs,
            };
          }),
        };
      }

      const addedMap = { ...(prev?.addedPacks || {}) };
      const existingPacks = Array.isArray(addedMap[productId]) ? addedMap[productId] : [];
      const nextPacks = existingPacks.filter(
        (pk) => (typeof pk === 'string' ? pk : pk.label).trim().toLowerCase() !== norm
      );
      if (nextPacks.length === 0) {
        delete addedMap[productId];
      } else {
        addedMap[productId] = nextPacks;
      }
      return {
        ...prev,
        addedPacks: addedMap,
      };
    });
    handleRemoveCartItem(makeCartKey(productId, sizeLabel));
    showToast(`${sizeLabel} कस्टम पॅक काढला.`);
  };

  const handleAddProduct = (newProduct) => {
    const targetBrand = newProduct.brand || activeBrand || 'Sawai';
    setCatalogOverrides((prev) => ({
      ...prev,
      customProducts: [
        { ...newProduct, brand: targetBrand, isCustom: true },
        ...(Array.isArray(prev?.customProducts) ? prev.customProducts : []),
      ],
    }));
    setActiveBrand(targetBrand);
    setSelectedCategory(newProduct.category);
    showToast(`"${newProduct.nameMr}" कॅटलॉगमध्ये जोडले!`);
  };

  const handleDeleteProduct = (productId) => {
    setCatalogOverrides((prev) => {
      const customList = Array.isArray(prev?.customProducts) ? prev.customProducts : [];
      const isCustom = customList.some((p) => p.id === productId);
      if (isCustom) {
        return {
          ...prev,
          customProducts: customList.filter((p) => p.id !== productId),
        };
      }
      const removed = Array.isArray(prev?.removedProductIds)
        ? prev.removedProductIds
        : [];
      return {
        ...prev,
        removedProductIds: removed.includes(productId)
          ? removed
          : [...removed, productId],
      };
    });
    showToast('उत्पादन कॅटलॉग मधून काढले.');
  };

  const handleImportProducts = (importedList) => {
    setCatalogOverrides((prev) => ({
      ...prev,
      customProducts: [
        ...(Array.isArray(prev?.customProducts) ? prev.customProducts : []),
        ...importedList.map((p) => ({ ...p, isCustom: true })),
      ],
    }));
    showToast(`${importedList.length} नवीन उत्पादने जोडली!`);
  };

  const handleResetCatalog = () => {
    setCatalogOverrides(DEFAULT_CATALOG_OVERRIDES);
    try {
      window.localStorage.setItem('sawai_products_v1', JSON.stringify(INITIAL_PRODUCTS));
    } catch {
      // Ignore storage errors
    }
    showToast('मूळ उत्पादन यादी रिसेट केली!');
  };

  const handleSaveSettings = (nextSettings) => {
    setSettings(nextSettings);
    showToast('आउटलेट सेटिंग्ज सेव्ह झाल्या.');
  };

  return (
    <div
      className="min-h-screen bg-[#0f0e0d] bg-cover bg-center bg-no-repeat bg-fixed text-[#222222]"
      style={{
        backgroundImage:
          "linear-gradient(to bottom, rgba(15, 14, 13, 0.2), rgba(15, 14, 13, 0.42)), url('/stone-bg.jpg')",
      }}
    >
      <Header
        activeBrand={activeBrand}
        brands={brandSuppliers}
        cartCountsByBrand={cartCountsByBrand}
        onSelectBrand={handleSelectBrand}
        onAddNewBrand={handleAddNewBrand}
        availableCategories={availableCategories}
        isHistoryOpen={isHistoryOpen}
        isHelpOpen={isHelpOpen}
        onOpenHistory={handleOpenHistory}
        onOpenHelp={() => setIsHelpOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedProductCount={selectedProductIds.size}
        historyCount={activeBrandHistory.length + activePendingItems.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onVoiceFeedback={showToast}
        canInstall={Boolean(deferredPrompt)}
        onInstallApp={handleInstallApp}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed left-1/2 top-16 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1A120B] px-4 py-2 text-xs font-semibold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D9A036]" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`mx-auto max-w-2xl bg-transparent px-4 pt-2 ${
          cartSummary.itemCount > 0 ? 'pb-28' : 'pb-10'
        }`}
      >
        {/* Pending Items Reminder Banner (Active Brand Only) */}
        <PendingItemsBanner
          pendingItems={activePendingItems}
          includePendingInNextOrder={includePendingInNextOrder}
          isDismissed={isPendingBannerDismissed}
          onToggleIncludePending={handleToggleIncludePending}
          onResolvePendingItem={handleResolvePendingItem}
          onClearAllPending={handleClearAllPending}
          onDismissBanner={() => setIsPendingBannerDismissed(true)}
        />

        {/* Quick Summary Strip */}
        <div className="mb-2.5 flex items-center justify-between px-0.5 text-xs font-medium text-[#F3EDE2] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-2">
            <span>
              {filteredProducts.length} उत्पादने
              {selectedCategory === 'SELECTED'
                ? ' • निवडलेले'
                : selectedCategory !== 'All'
                ? ` • ${selectedCategory}`
                : ''}
            </span>
            {activePendingItems.length > 0 && isPendingBannerDismissed && (
              <button
                type="button"
                onClick={() => setIsPendingBannerDismissed(false)}
                className="inline-flex items-center gap-1 rounded-full border border-[#D9A036] bg-[#FAF6EE] px-2 py-0.5 text-[11px] font-bold text-[#521412]"
              >
                <AlertTriangle className="h-3 w-3 text-[#D9A036]" />
                <span>{activePendingItems.length} बाकी माल</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="font-bold text-[#D9A036]"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-0.5 font-semibold text-[#D9A036] hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>नवीन जोडा</span>
            </button>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          selectedCategory === 'SELECTED' && !searchQuery ? (
            <div className="rounded-2xl border border-dashed border-[#D5CBB9] bg-white p-8 text-center shadow-2xs">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#7A1D20]/35" />
              <p className="mt-2 text-sm font-bold text-[#1A120B]">
                अद्याप कोणतेही उत्पादन निवडलेले नाही (No items selected yet)
              </p>
              <p className="mt-1 text-xs text-[#7A7065]">
                ऑर्डर तयार करण्यासाठी सर्व उत्पादनांमधून मसाले निवडा.
              </p>
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="rounded-lg bg-[#D9A036] px-4 py-2 text-xs font-bold text-[#1A120B] shadow-sm transition hover:bg-[#C28923] active:scale-95"
                >
                  सर्व (All) पहा
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#D5CBB9] bg-white p-8 text-center shadow-2xs">
              <SearchX className="mx-auto h-10 w-10 text-[#7A1D20]/35" />
              <p className="mt-2 text-sm font-bold text-[#1A120B]">
                {searchQuery
                  ? `"${searchQuery}" साठी कोणतेही उत्पादन सापडले नाही`
                  : `"${selectedCategory}" मध्ये सध्या उत्पादने नाहीत`}
              </p>
              <p className="mt-1 text-xs text-[#7A7065]">
                {searchQuery
                  ? 'कृपया मराठी किंवा English शब्द बदलून शोधा.'
                  : 'तुम्ही "+ नवीन जोडा" बटण वापरून या कॅटेगरीत नवीन उत्पादने जोडू शकता.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="rounded-lg border border-[#DCD3C1] bg-[#F3EDE2] px-3.5 py-2 text-xs font-bold text-[#3D3126]"
                  >
                    सर्व उत्पादने पहा
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-1 rounded-lg bg-[#D9A036] px-3.5 py-2 text-xs font-bold text-[#1A120B] shadow-sm hover:bg-[#C28923]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>नवीन उत्पादन जोडा</span>
                </button>
              </div>
            </div>
          )
        ) : (
          <div className="space-y-2">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                cart={cart}
                isExpanded={expandedProductId === product.id}
                onToggleExpand={() => handleToggleExpand(product.id)}
                onSetQty={handleSetQty}
                onSetUnit={handleSetUnit}
                onAddPackToProduct={handleAddPackToProduct}
                onRemoveCustomPack={handleRemoveCustomPack}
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
        activeBrandInfo={activeBrandInfo}
        defaultOutletName={settings.outletName}
        whatsappNumber={activeBrandWhatsApp}
        pendingItems={activePendingItems}
        includePendingInNextOrder={includePendingInNextOrder}
        onToggleIncludePending={handleToggleIncludePending}
        onSaveBrandNumber={handleSaveBrandNumber}
        onAdjustItem={handleAdjustItemById}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onSaveOrderRecord={handleSaveOrderRecord}
        onNotify={showToast}
      />

      <OrderHistoryView
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={activeBrandHistory}
        activeBrand={activeBrand}
        outletName={settings.outletName}
        brandSuppliers={brandSuppliers}
        pendingItems={activePendingItems}
        onTogglePendingItem={handleTogglePendingItem}
        onUpdatePendingNote={handleUpdatePendingNote}
        whatsappNumber={settings.whatsappNumber}
        onRepeatOrder={handleRepeatOrder}
        onDeleteOrder={handleDeleteHistoryOrder}
        onNotify={showToast}
      />

      <ManageCatalogModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        products={products}
        activeBrand={activeBrand}
        brands={brandSuppliers}
        initialCategory={selectedCategory === 'SELECTED' ? 'All' : selectedCategory}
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
        activeBrand={activeBrand}
        brandSuppliers={brandSuppliers}
        onSaveBrandSuppliers={setBrandSuppliers}
        products={products}
        catalogOverrides={catalogOverrides}
        onAddCustomProduct={handleAddProduct}
        onRemoveCustomProduct={handleDeleteProduct}
        onRemoveCustomPack={handleRemoveCustomPack}
        onResetCatalogOverrides={handleResetCatalog}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        whatsappNumber={settings.whatsappNumber}
      />

      <UpdateBanner
        visible={updateAvailable}
        hasCartBar={cartSummary.itemCount > 0}
        isUpdating={isUpdating}
        onRefresh={applyUpdate}
        onDismiss={dismissUpdate}
      />

      {/* Post-Send Prompt to Clear Included Pending Items (Active Brand Only) */}
      {showClearPendingPrompt && activePendingItems.length > 0 && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-4 backdrop-blur-xs sm:items-center"
          onClick={() => setShowClearPendingPrompt(false)}
        >
          <div
            className="animate-slide-up w-full max-w-md rounded-2xl border border-[#D9A036] bg-[#FAF6EE] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D9A036]" />
              <div>
                <h3 className="text-sm font-bold text-[#521412]">
                  मागील बाकी माल क्लिअर करायचा का?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#3D3126]">
                  तुम्ही {activeBrand} चे {activePendingItems.length} बाकी आयटम्स नवीन ऑर्डर स्लिपवर जोडले होते. ते पुन्हा येऊ नयेत म्हणून आता यादीतून क्लिअर करायचे का?
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIncludePendingByBrand((prev) => ({
                    ...prev,
                    [activeBrand]: false,
                  }));
                  setShowClearPendingPrompt(false);
                }}
                className="flex-1 rounded-lg border border-[#DCD3C1] bg-white px-3 py-2.5 text-xs font-bold text-[#3D3126] transition hover:bg-[#F3EDE2]"
              >
                बाकी ठेवा
              </button>
              <button
                type="button"
                onClick={handleClearAllPending}
                className="flex-1 rounded-lg bg-[#D9A036] px-3 py-2.5 text-xs font-bold text-[#1A120B] shadow-xs transition hover:bg-[#C28923]"
              >
                हो, क्लिअर करा
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

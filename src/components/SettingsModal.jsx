import { useState, useEffect } from 'react';
import {
  X,
  Store,
  Phone,
  Save,
  RotateCcw,
  PackagePlus,
  Trash2,
  Plus,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { DEFAULT_SETTINGS } from '../data/products';
import { buildPackConfig, sanitizePhoneNumber } from '../utils/orderUtils';

const CATEGORY_PRESETS = [
  { id: 'प्रीमियम', label: 'प्रीमियम', brand: 'Sawai', brandMr: 'सवाई' },
  { id: 'स्पेशल मसाले', label: 'स्पेशल मसाले', brand: 'Sawai', brandMr: 'सवाई' },
  { id: 'चटणी', label: 'चटणी', brand: 'Sawai', brandMr: 'सवाई' },
  { id: 'लोणचे', label: 'लोणचे', brand: 'Sawai', brandMr: 'सवाई' },
  { id: 'बेसिक मसाले', label: 'बेसिक मसाले', brand: 'Sawai', brandMr: 'सवाई' },
  { id: 'गिफ्ट बॉक्स', label: 'गिफ्ट बॉक्स', brand: 'Sawai', brandMr: 'सवाई' },
  { id: 'ठेचा व वाटण', label: 'ठेचा व वाटण', brand: 'Sawai', brandMr: 'सवाई' },
  { id: 'पीठ (Flours)', label: 'पीठ (Flours)', brand: 'Shreya', brandMr: 'श्रेया' },
  { id: 'उपवास (Upwas)', label: 'उपवास (Upwas)', brand: 'Sohum', brandMr: 'सोहम' },
  { id: 'मसाले (Masalas)', label: 'मसाले (Masalas)', brand: 'Gajraj', brandMr: 'गजराज' },
  { id: 'मिक्स (Mixes)', label: 'मिक्स (Mixes)', brand: 'Rasoi Magic', brandMr: 'रसोई मॅजिक' },
  { id: 'सरबत (Syrups)', label: 'सरबत (Syrups)', brand: 'Syrups', brandMr: 'सरबत' },
];

const PACK_SIZE_CHECKBOXES = ['25gm', '50gm', '100gm', '200gm', '500gm', '1kg'];

export default function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSave,
  activeBrand = 'Sawai',
  brandSuppliers = [],
  onSaveBrandSuppliers,
  products = [],
  catalogOverrides,
  onAddCustomProduct,
  onRemoveCustomProduct,
  onRemoveCustomPack,
  onResetCatalogOverrides,
}) {
  const [outletName, setOutletName] = useState(settings.outletName);
  const [supplierDrafts, setSupplierDrafts] = useState([]);

  // Add New Product state
  const [newNameMr, setNewNameMr] = useState('');
  const [newKeywordsEn, setNewKeywordsEn] = useState('');
  const [selectedBrandId, setSelectedBrandId] = useState(activeBrand);
  const [selectedCategory, setSelectedCategory] = useState(CATEGORY_PRESETS[0].id);
  const [selectedSizes, setSelectedSizes] = useState(['500gm', '200gm']);
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmResetCatalog, setConfirmResetCatalog] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setOutletName(settings.outletName || DEFAULT_SETTINGS.outletName);
      setSupplierDrafts(
        brandSuppliers.map((b) => ({
          ...b,
          whatsappNumber: b.whatsappNumber || '',
        }))
      );
      setSelectedBrandId(activeBrand || 'Sawai');
      const brandPreset =
        CATEGORY_PRESETS.find((c) => c.brand === activeBrand) || CATEGORY_PRESETS[0];
      setSelectedCategory(brandPreset.id);
      setFormError('');
      setConfirmResetCatalog(false);
    }
  }, [isOpen, settings, brandSuppliers, activeBrand]);

  if (!isOpen) return null;

  const customProducts = Array.isArray(catalogOverrides?.customProducts)
    ? catalogOverrides.customProducts
    : [];
  const addedPacksMap = catalogOverrides?.addedPacks || {};
  const addedPackEntries = Object.entries(addedPacksMap).filter(
    ([, packs]) => Array.isArray(packs) && packs.length > 0
  );
  const hasCustomizations =
    customProducts.length > 0 ||
    addedPackEntries.length > 0 ||
    (catalogOverrides?.removedProductIds?.length || 0) > 0;

  const productLookup = new Map(products.map((p) => [p.id, p]));

  const handleSupplierNumberChange = (brandKey, value) => {
    setSupplierDrafts((prev) =>
      prev.map((item) =>
        item.brand === brandKey ? { ...item, whatsappNumber: value } : item
      )
    );
  };

  const handleSubmitSettings = (e) => {
    e.preventDefault();
    const cleanedSuppliers = supplierDrafts.map((s) => ({
      ...s,
      whatsappNumber: sanitizePhoneNumber(
        s.whatsappNumber,
        s.brand === 'Sawai' ? DEFAULT_SETTINGS.whatsappNumber : ''
      ),
    }));
    const sawaiSupplier = cleanedSuppliers.find((s) => s.brand === 'Sawai');
    onSaveBrandSuppliers?.(cleanedSuppliers);
    onSave({
      outletName: outletName.trim() || DEFAULT_SETTINGS.outletName,
      whatsappNumber:
        sawaiSupplier?.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber,
    });
    onClose();
  };

  const handleResetDefaults = () => {
    setOutletName(DEFAULT_SETTINGS.outletName);
    setSupplierDrafts((prev) =>
      prev.map((s) =>
        s.brand === 'Sawai'
          ? { ...s, whatsappNumber: DEFAULT_SETTINGS.whatsappNumber }
          : s
      )
    );
  };

  const togglePackSize = (sz) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz]
    );
  };

  const handleAddCustomSizeChip = () => {
    const clean = customSizeInput.trim();
    if (!clean) return;
    if (!selectedSizes.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSelectedSizes((prev) => [...prev, clean]);
    }
    setCustomSizeInput('');
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newNameMr.trim()) {
      setFormError('कृपया उत्पादनाचे नाव टाका.');
      return;
    }
    const brandObj =
      brandSuppliers.find((b) => b.brand === selectedBrandId) ||
      brandSuppliers[0] || {
        brand: 'Sawai',
        shortMr: 'सवाई',
        brandMr: 'सवाई मसाले',
      };
    const sizesList = selectedSizes.length > 0 ? selectedSizes : ['100gm'];
    const packConfigs = {};
    sizesList.forEach((label) => {
      packConfigs[label] = buildPackConfig(label);
    });

    onAddCustomProduct?.({
      id: `custom-${Date.now()}`,
      brand: brandObj.brand,
      brandMr: brandObj.shortMr || brandObj.brandMr,
      category: selectedCategory,
      nameMr: newNameMr.trim(),
      nameEn: newKeywordsEn.trim(),
      keywordsEn: newKeywordsEn.trim(),
      sizes: sizesList,
      packConfigs,
      unitType: 'gram_packs',
      isCustom: true,
    });

    setNewNameMr('');
    setNewKeywordsEn('');
    setFormError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-slide-up flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#F3EDE2] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#7A1D20] px-4 py-3.5 text-white">
          <h2 className="text-base font-bold">सेटिंग्ज (Outlet & Brand Suppliers)</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {/* 1. Outlet Name & Brand Suppliers WhatsApp Numbers */}
          <form
            onSubmit={handleSubmitSettings}
            className="space-y-3 rounded-2xl border border-[#E5DDD0] bg-white p-3.5 shadow-2xs"
          >
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#5D1916]">
                <Store className="h-3.5 w-3.5" />
                <span>दुकान / आउटलेटचे नाव (Outlet Name)</span>
              </label>
              <input
                type="text"
                value={outletName}
                onChange={(e) => setOutletName(e.target.value)}
                placeholder="Sawai Masale, Tulshibaug"
                className="w-full rounded-xl border border-[#D7CFC1] bg-[#FAF6EE] px-3 py-2 text-sm font-semibold text-[#222222] focus:border-[#5D1916] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="border-t border-[#F2EDE4] pt-2.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#521412]">
                <Phone className="h-3.5 w-3.5 text-[#7A1D20]" />
                <span>ब्रँड व व्हॉट्सॲप नंबर (Brand Suppliers)</span>
              </div>
              <div className="space-y-2">
                {supplierDrafts.map((supplier) => (
                  <div
                    key={supplier.brand}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E8DFD0] bg-[#FAF6EE] px-2.5 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#1A120B]">
                        {supplier.brandMr}
                      </p>
                      <p className="truncate text-[10px] font-medium text-[#7A7065]">
                        {supplier.brand}
                      </p>
                    </div>
                    <input
                      type="tel"
                      inputMode="numeric"
                      value={supplier.whatsappNumber}
                      onChange={(e) =>
                        handleSupplierNumberChange(supplier.brand, e.target.value)
                      }
                      placeholder="10-digit WhatsApp"
                      aria-label={`${supplier.brand} WhatsApp number`}
                      className="w-40 rounded-lg border border-[#D7CFC1] bg-white px-2.5 py-1.5 text-right text-xs font-bold text-[#1A120B] placeholder:font-normal placeholder:text-[#7A7065] focus:border-[#7A1D20] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] text-[#7A7065]">
                प्रत्येक ब्रँडच्या वितरकाचा 10 अंकी किंवा 91 ने सुरू होणारा WhatsApp नंबर सेव्ह करा.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="flex items-center gap-1 rounded-xl border border-[#D7CFC1] bg-[#FAF6EE] px-3 py-2.5 text-xs font-bold text-[#5D1916] active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Default</span>
              </button>
              <button
                type="submit"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D9A036] px-4 py-2.5 text-sm font-bold text-[#1A120B] shadow-sm transition hover:bg-[#C28923] active:scale-95"
              >
                <Save className="h-4 w-4" />
                <span>सेव्ह करा (Save Settings)</span>
              </button>
            </div>
          </form>

          {/* 2. Manage Products Section */}
          <section className="space-y-3 rounded-2xl border border-[#D4A537]/70 bg-white p-3.5 shadow-2xs">
            <div className="flex items-center gap-2 border-b border-[#F2EDE4] pb-2">
              <PackagePlus className="h-4 w-4 text-[#7A1D20]" />
              <div>
                <h3 className="text-sm font-bold text-[#521412]">
                  उत्पादन यादी व्यवस्थापन (Manage Products)
                </h3>
                <p className="text-[11px] text-[#7A7065]">
                  नवीन उत्पादन / पॅक जोडा (Add Product or Pack Size)
                </p>
              </div>
            </div>

            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-[#D32F2F]">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-2.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                  उत्पादनाचे नाव (Product Name) *
                </label>
                <input
                  type="text"
                  value={newNameMr}
                  onChange={(e) => setNewNameMr(e.target.value)}
                  placeholder="उदा. सवाई कश्मिरी मिरची पावडर"
                  className="w-full rounded-xl border border-[#D7CFC1] bg-[#FAF6EE] px-3 py-2 text-sm font-semibold text-[#1A120B] focus:border-[#7A1D20] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                    ब्रँड (Brand)
                  </label>
                  <select
                    value={selectedBrandId}
                    onChange={(e) => setSelectedBrandId(e.target.value)}
                    className="w-full rounded-xl border border-[#D7CFC1] bg-[#FAF6EE] px-2.5 py-2 text-xs font-bold text-[#1A120B] focus:border-[#7A1D20] focus:bg-white focus:outline-none"
                  >
                    {brandSuppliers.map((b) => (
                      <option key={b.brand} value={b.brand}>
                        {b.brandMr} ({b.brand})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                    कॅटेगरी (Category)
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#D7CFC1] bg-[#FAF6EE] px-2.5 py-2 text-xs font-bold text-[#1A120B] focus:border-[#7A1D20] focus:bg-white focus:outline-none"
                  >
                    {CATEGORY_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                  English Keywords (ऐच्छिक)
                </label>
                <input
                  type="text"
                  value={newKeywordsEn}
                  onChange={(e) => setNewKeywordsEn(e.target.value)}
                  placeholder="e.g. kashmiri mirchi"
                  className="w-full rounded-xl border border-[#D7CFC1] bg-[#FAF6EE] px-3 py-2 text-xs text-[#1A120B] focus:border-[#7A1D20] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                  पॅक साईज निवडा (Pack Sizes)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PACK_SIZE_CHECKBOXES.map((sz) => {
                    const checked = selectedSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => togglePackSize(sz)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                          checked
                            ? 'border-[#C28923] bg-[#D9A036] text-[#1A120B]'
                            : 'border-[#D5CBB9] bg-transparent text-[#2C2117]'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                        <span>{sz}</span>
                      </button>
                    );
                  })}
                  {selectedSizes
                    .filter((s) => !PACK_SIZE_CHECKBOXES.includes(s))
                    .map((custom) => (
                      <button
                        key={custom}
                        type="button"
                        onClick={() => togglePackSize(custom)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C28923] bg-[#D9A036] px-2.5 py-1.5 text-xs font-bold text-[#1A120B]"
                      >
                        <span>{custom} ×</span>
                      </button>
                    ))}
                </div>

                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={customSizeInput}
                    onChange={(e) => setCustomSizeInput(e.target.value)}
                    placeholder="इतर साईझ (उदा. 250gm, 2kg)"
                    className="flex-1 rounded-xl border border-[#D7CFC1] bg-[#FAF6EE] px-3 py-1.5 text-xs focus:border-[#7A1D20] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSizeChip}
                    className="rounded-lg bg-[#7A1D20] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    साईझ जोडा
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#D9A036] py-2.5 text-xs font-bold text-[#1A120B] shadow-2xs transition hover:bg-[#C28923] active:scale-95"
              >
                <Plus className="h-4 w-4" />
                <span>नवीन उत्पादन जोडा (Add Product)</span>
              </button>
            </form>

            {/* Custom Additions List */}
            {hasCustomizations && (
              <div className="space-y-2 border-t border-[#F2EDE4] pt-3">
                <p className="text-xs font-bold text-[#521412]">
                  तुम्ही जोडलेली उत्पादने व पॅक (Custom Additions)
                </p>

                {customProducts.map((cp) => (
                  <div
                    key={cp.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E8DFD0] bg-[#FAF6EE] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#1A120B]">
                        {cp.nameMr}
                      </p>
                      <p className="truncate text-[11px] text-[#7A7065]">
                        {cp.brandMr || cp.brand} • {cp.category} • {(cp.sizes || []).join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveCustomProduct?.(cp.id)}
                      aria-label={`Remove ${cp.nameMr}`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#D32F2F] hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                {addedPackEntries.map(([prodId, packs]) => {
                  const prod = productLookup.get(prodId);
                  return (
                    <div
                      key={prodId}
                      className="rounded-xl border border-[#E8DFD0] bg-[#FAF6EE] px-3 py-2"
                    >
                      <p className="truncate text-xs font-bold text-[#1A120B]">
                        {prod?.nameMr || prodId}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {packs.map((pack) => {
                          const label = typeof pack === 'string' ? pack : pack.label;
                          const mode =
                            typeof pack === 'object' && pack.inputMode === 'packets'
                              ? 'पॅकेट'
                              : 'kg';
                          return (
                            <button
                              key={label}
                              type="button"
                              onClick={() => onRemoveCustomPack?.(prodId, label)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#D4A537] bg-white px-2 py-0.5 text-[11px] font-bold text-[#521412] hover:bg-red-50 hover:text-[#D32F2F]"
                            >
                              <span>
                                {label} ({mode})
                              </span>
                              <X className="h-3 w-3" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {/* Reset Default List with Confirmation */}
                {!confirmResetCatalog ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetCatalog(true)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-[#D32F2F] transition hover:bg-red-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>मूळ यादी रिसेट करा (Reset Default List)</span>
                  </button>
                ) : (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#D32F2F]">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>खात्री आहे का? सर्व कस्टम उत्पादने व पॅक काढले जातील.</span>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmResetCatalog(false)}
                        className="flex-1 rounded-lg border border-[#DCD3C1] bg-white py-1.5 text-xs font-bold text-[#3D3126]"
                      >
                        रद्द करा
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onResetCatalogOverrides?.();
                          setConfirmResetCatalog(false);
                        }}
                        className="flex-1 rounded-lg bg-[#D32F2F] py-1.5 text-xs font-bold text-white"
                      >
                        हो, रिसेट करा
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

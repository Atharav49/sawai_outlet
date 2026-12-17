import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Upload, RotateCcw } from 'lucide-react';
import { CATEGORIES } from '../data/products';

const PRESET_SIZES = ['1Kg', '500gm', '350gm', '300gm', '250gm', '200gm', '100gm', '50gm', '25gm', 'Standard'];
const DEFAULT_PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');

export default function ManageCatalogModal({
  isOpen,
  onClose,
  products,
  activeBrand = 'Sawai',
  brands = [],
  initialCategory,
  onAddProduct,
  onDeleteProduct,
  onImportProducts,
  onResetCatalog,
}) {
  const [mode, setMode] = useState('add'); // 'add' | 'list' | 'import'
  const [nameMr, setNameMr] = useState('');
  const [keywordsEn, setKeywordsEn] = useState('');
  const [brand, setBrand] = useState(activeBrand);
  const [category, setCategory] = useState(DEFAULT_PRODUCT_CATEGORIES[0]);
  const [unitType, setUnitType] = useState('gram_packs');
  const [selectedSizes, setSelectedSizes] = useState(['500gm', '200gm']);
  const [customSize, setCustomSize] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [error, setError] = useState('');
  const [listFilter, setListFilter] = useState('');

  // Derive categories available in the catalog (prioritizing the selected brand's categories)
  const brandCategories = Array.from(
    new Set([
      ...products
        .filter((p) => (p.brand || 'Sawai') === brand)
        .map((p) => p.category)
        .filter(Boolean),
      ...DEFAULT_PRODUCT_CATEGORIES,
    ])
  );

  useEffect(() => {
    if (isOpen) {
      setError('');
      setBrand(activeBrand || 'Sawai');
      const catsForBrand = products
        .filter((p) => (p.brand || 'Sawai') === (activeBrand || 'Sawai'))
        .map((p) => p.category)
        .filter(Boolean);
      const fallbackCat = catsForBrand[0] || DEFAULT_PRODUCT_CATEGORIES[0];

      if (initialCategory && initialCategory !== 'All' && initialCategory !== 'SELECTED') {
        setCategory(initialCategory);
      } else {
        setCategory(fallbackCat);
      }
      if (
        initialCategory === 'गिफ्ट बॉक्स' ||
        initialCategory === 'Gift Boxes' ||
        initialCategory === 'लोणचे व पापड'
      ) {
        setUnitType('flexible');
        setSelectedSizes(['1 Box']);
      } else {
        setUnitType('gram_packs');
        setSelectedSizes(['500gm', '200gm']);
      }
    }
  }, [isOpen, activeBrand, initialCategory]);

  if (!isOpen) return null;

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const addCustomSize = () => {
    const clean = customSize.trim();
    if (!clean) return;
    if (!selectedSizes.includes(clean)) {
      setSelectedSizes((prev) => [...prev, clean]);
    }
    setCustomSize('');
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!nameMr.trim()) {
      setError('कृपया उत्पादनाचे मराठी नाव टाका.');
      return;
    }
    const matchedBrand = brands.find((b) => b.brand === brand);
    const finalSizes = selectedSizes.length > 0 ? selectedSizes : ['Standard'];
    onAddProduct({
      id: `custom-${Date.now()}`,
      brand: brand.trim() || 'Sawai',
      brandMr: matchedBrand?.shortMr || matchedBrand?.brandMr || brand.trim() || 'सवाई',
      category,
      nameMr: nameMr.trim(),
      nameEn: keywordsEn.trim(),
      keywordsEn: keywordsEn.trim(),
      sizes: finalSizes,
      unitType,
    });
    setNameMr('');
    setKeywordsEn('');
    setError('');
    onClose();
  };

  const handleImportSubmit = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (!Array.isArray(parsed)) {
        setError('JSON must be an array of product objects.');
        return;
      }
      const valid = parsed.filter((p) => p && typeof p.nameMr === 'string' && p.nameMr.trim());
      if (valid.length === 0) {
        setError('No valid products with "nameMr" found.');
        return;
      }
      onImportProducts(
        valid.map((p, i) => {
          const itemBrand = p.brand || activeBrand || 'Sawai';
          const matched = brands.find((b) => b.brand === itemBrand);
          return {
            id: p.id || `imp-${Date.now()}-${i}`,
            brand: itemBrand,
            brandMr: p.brandMr || matched?.shortMr || matched?.brandMr || itemBrand,
            category: p.category || brandCategories[0] || DEFAULT_PRODUCT_CATEGORIES[0],
            nameMr: p.nameMr.trim(),
            nameEn: p.nameEn || '',
            keywordsEn: p.keywordsEn || p.nameEn || '',
            sizes: Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : ['Standard'],
            unitType: p.unitType === 'flexible' ? 'flexible' : 'gram_packs',
          };
        })
      );
      setJsonInput('');
      setError('');
      onClose();
    } catch {
      setError('Invalid JSON syntax. Please check brackets and quotes.');
    }
  };

  const filteredList = products.filter((p) => {
    if (!listFilter.trim()) return true;
    const q = listFilter.toLowerCase();
    return (
      p.nameMr.toLowerCase().includes(q) ||
      (p.nameEn || '').toLowerCase().includes(q) ||
      (p.keywordsEn || '').toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q) ||
      (p.brandMr || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  });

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
          <h2 className="text-base font-bold">कॅटलॉग व्यवस्थापन (Manage Catalog)</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-[#E5DDD0] bg-white p-2">
          {[
            { id: 'add', label: '+ नवीन उत्पादन' },
            { id: 'list', label: `यादी (${products.length})` },
            { id: 'import', label: 'JSON Import' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setError('');
              }}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                mode === tab.id
                  ? 'bg-[#7A1D20] text-white'
                  : 'bg-[#F3EDE2] text-[#3D3126] hover:bg-[#EAE0CE]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {error && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-[#D32F2F]">
              {error}
            </div>
          )}

          {mode === 'add' && (
            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                  मराठी नाव (Product Name in Marathi) *
                </label>
                <input
                  type="text"
                  required
                  value={nameMr}
                  onChange={(e) => setNameMr(e.target.value)}
                  placeholder="उदा. सवाई लिंबू लोणचे"
                  className="w-full rounded-xl border border-[#D7CFC1] bg-white px-3 py-2.5 text-sm font-semibold focus:border-[#5D1916] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                  English / Search Keywords
                </label>
                <input
                  type="text"
                  value={keywordsEn}
                  onChange={(e) => setKeywordsEn(e.target.value)}
                  placeholder="e.g. sawai limbu lonche lemon pickle"
                  className="w-full rounded-xl border border-[#D7CFC1] bg-white px-3 py-2.5 text-sm focus:border-[#5D1916] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                    ब्रँड (Brand)
                  </label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full rounded-xl border border-[#D7CFC1] bg-white px-2.5 py-2 text-sm font-semibold focus:border-[#5D1916] focus:outline-none"
                  >
                    {brands.map((b) => (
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
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-[#D7CFC1] bg-white px-2.5 py-2 text-sm font-semibold focus:border-[#5D1916] focus:outline-none"
                  >
                    {brandCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                  युनिट प्रकार (Unit Type)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setUnitType('gram_packs')}
                    className={`rounded-xl border p-2.5 text-left text-xs transition ${
                      unitType === 'gram_packs'
                        ? 'border-[#5D1916] bg-[#5D1916] text-white'
                        : 'border-[#D7CFC1] bg-white text-[#222222]'
                    }`}
                  >
                    <p className="font-bold">Gram Packs (kg / pkt)</p>
                    <p className="text-[11px] opacity-80">kg / पॅकेट नुसार ऑर्डर</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnitType('flexible')}
                    className={`rounded-xl border p-2.5 text-left text-xs transition ${
                      unitType === 'flexible'
                        ? 'border-[#5D1916] bg-[#5D1916] text-white'
                        : 'border-[#D7CFC1] bg-white text-[#222222]'
                    }`}
                  >
                    <p className="font-bold">Flexible Units</p>
                    <p className="text-[11px] opacity-80">kg / नग (Pkt) / बॉक्स</p>
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#5D1916]">
                  पॅक साईझ (Pack Sizes)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_SIZES.map((sz) => {
                    const active = selectedSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'border-[#C28923] bg-[#D9A036] text-[#1A120B]'
                            : 'border-[#D5CBB9] bg-transparent text-[#2C2117]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                  {selectedSizes
                    .filter((s) => !PRESET_SIZES.includes(s))
                    .map((custom) => (
                      <button
                        key={custom}
                        type="button"
                        onClick={() => toggleSize(custom)}
                        className="rounded-lg border border-[#C28923] bg-[#D9A036] px-2.5 py-1.5 text-xs font-bold text-[#1A120B]"
                      >
                        {custom} ×
                      </button>
                    ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={customSize}
                    onChange={(e) => setCustomSize(e.target.value)}
                    placeholder="इतर साईझ (उदा. 250gm, 2Kg)"
                    className="flex-1 rounded-xl border border-[#D7CFC1] bg-white px-3 py-2 text-xs focus:border-[#7A1D20] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    className="rounded-lg bg-[#7A1D20] px-3 py-2 text-xs font-bold text-white"
                  >
                    जोडा
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#D9A036] py-3 text-sm font-bold text-[#1A120B] shadow-sm transition hover:bg-[#C28923] active:scale-95"
              >
                <Plus className="h-4 w-4" />
                <span>कॅटलॉगमध्ये सेव्ह करा</span>
              </button>
            </form>
          )}

          {mode === 'list' && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="search"
                  value={listFilter}
                  onChange={(e) => setListFilter(e.target.value)}
                  placeholder="यादीत शोधा..."
                  className="flex-1 rounded-xl border border-[#D7CFC1] bg-white px-3 py-2 text-xs focus:border-[#5D1916] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onResetCatalog}
                  title="Reset to default master catalog"
                  className="flex items-center gap-1 rounded-xl border border-[#D7CFC1] bg-white px-2.5 py-2 text-xs font-bold text-[#5D1916] hover:bg-neutral-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="space-y-1.5">
                {filteredList.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E5DDD0] bg-white px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#222222]">{p.nameMr}</p>
                      <p className="truncate text-[11px] text-neutral-500">
                        {p.brandMr || p.brand} • {p.category} • {p.sizes?.join(', ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteProduct(p.id)}
                      aria-label={`Delete ${p.nameMr}`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#D32F2F] hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'import' && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-neutral-600">
                उत्पादनांची JSON यादी येथे पेस्ट करा. नवीन उत्पादने सध्याच्या कॅटलॉगमध्ये जोडली जातील.
              </p>
              <textarea
                rows={7}
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder={`[\n  {\n    "brand": "Shreya",\n    "brandMr": "श्रेया",\n    "category": "पीठ (Flours)",\n    "nameMr": "श्रेया अनारसे पीठ",\n    "nameEn": "Shreya Anarase Pith",\n    "sizes": ["500gm"]\n  }\n]`}
                className="w-full rounded-xl border border-[#D7CFC1] bg-white p-3 font-mono text-xs focus:border-[#5D1916] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleImportSubmit}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#D9A036] py-3 text-sm font-bold text-[#1A120B] shadow-sm transition hover:bg-[#C28923] active:scale-95"
              >
                <Upload className="h-4 w-4" />
                <span>JSON उत्पादने जोडा</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

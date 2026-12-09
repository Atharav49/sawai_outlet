import { Search, X, History, Settings, Download } from 'lucide-react';
import { CATEGORIES } from '../data/products';

const CATEGORY_LABELS = {
  All: 'सर्व (All)',
  'सवाई प्रीमियम': 'प्रीमियम',
  'सवाई स्पेशल मसाले': 'स्पेशल मसाले',
  'चटणी व वाटण': 'चटणी',
  'लोणचे व पापड': 'लोणचे',
  सोहम: 'सोहम',
  'इतर ब्रँड्स': 'इतर ब्रँड्स',
  'Gift Boxes': 'Gift Boxes',
};

export default function Header({
  isHistoryOpen,
  onOpenHistory,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  historyCount,
  onOpenSettings,
  canInstall,
  onInstallApp,
}) {
  return (
    <>
      {/* 1. Curved Dark Maroon Hero Banner */}
      <header className="relative z-20 rounded-b-[28px] bg-[#5D1916] px-4 pt-4 pb-4 text-white shadow-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          {/* Top-Left: Circular Golden Logo + Title & Subtitle */}
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/sawai-logo.jpg"
              alt="सवाई मसाले"
              className="h-11 w-11 shrink-0 rounded-full object-cover shadow-md ring-1 ring-[#F2C94C]/50"
            />
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold leading-tight tracking-tight text-white">
                सवाई मसाले
              </h1>
              <p className="truncate text-xs font-medium text-[#F2C94C]/90">
                घाऊक ऑर्डर पोर्टल • ७५ वर्षे
              </p>
            </div>
          </div>

          {/* Top-Right: Two Minimal Icon Buttons (History & Settings) */}
          <div className="flex shrink-0 items-center gap-1.5">
            {canInstall && (
              <button
                type="button"
                onClick={onInstallApp}
                aria-label="Install App"
                title="Add to Home Screen"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#F2C94C] transition hover:bg-white/10 active:scale-95"
              >
                <Download className="h-5 w-5" strokeWidth={1.75} />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenHistory}
              aria-label="मागील ऑर्डर (Order History)"
              title="मागील ऑर्डर"
              className={`relative flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95 ${
                isHistoryOpen
                  ? 'bg-white/15 text-[#F2C94C]'
                  : 'text-white/90 hover:bg-white/10 hover:text-[#F2C94C]'
              }`}
            >
              <History className="h-5 w-5" strokeWidth={1.75} />
              {historyCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#F2C94C]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              title="Settings"
              className="flex h-9 w-9 items-center justify-center rounded-full text-white/90 transition hover:bg-white/10 hover:text-[#F2C94C] active:scale-95"
            >
              <Settings className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Minimal Floating Search Bar & 3. Spacious Category Pills */}
      <div className="sticky top-0 z-20 mx-auto max-w-2xl bg-[#F8F6F2]/95 pt-4 pb-2 backdrop-blur-xs">
        <div className="mx-4">
          <div className="relative flex items-center rounded-xl border border-gray-200 bg-white shadow-sm focus-within:border-[#5D1916]/40 focus-within:ring-2 focus-within:ring-[#5D1916]/15">
            <Search className="pointer-events-none ml-4 h-4 w-4 shrink-0 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="शोध: मसाला, चटणी किंवा पीठ... (Search spice)"
              aria-label="Search products in Marathi or English"
              className="w-full bg-transparent py-3 pl-2.5 pr-10 text-sm font-medium text-[#222222] placeholder:text-gray-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="mr-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 active:scale-95"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="no-scrollbar mx-4 mt-3 flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            const displayLabel = CATEGORY_LABELS[category] || category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  isSelected
                    ? 'border border-[#5D1916] bg-[#5D1916] text-white shadow-xs'
                    : 'border border-gray-200 bg-[#F8F9FA] text-gray-700 hover:bg-gray-100'
                }`}
              >
                {displayLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

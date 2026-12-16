import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import {
  Search,
  X,
  Mic,
  History,
  Settings,
  Download,
  HelpCircle,
  Check,
  Tag,
  Package,
  ArrowRight,
} from 'lucide-react';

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

const SpeechRecognitionAPI =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const computeModalFlipDelta = (btnEl, modalEl) => {
  if (!btnEl || !modalEl) return null;
  const btnRect = btnEl.getBoundingClientRect();
  const modalRect = modalEl.getBoundingClientRect();
  if (!modalRect.width || !modalRect.height) return null;

  const btnCenterX = btnRect.left + btnRect.width / 2;
  const btnCenterY = btnRect.top + btnRect.height / 2;
  const modalCenterX = modalRect.left + modalRect.width / 2;
  const modalCenterY = modalRect.top + modalRect.height / 2;

  return {
    dx: btnCenterX - modalCenterX,
    dy: btnCenterY - modalCenterY,
    sx: Math.max(0.2, Math.min(1, btnRect.width / modalRect.width)),
    sy: Math.max(0.1, Math.min(1, btnRect.height / modalRect.height)),
  };
};

export default function Header({
  activeBrand,
  brands = [],
  cartCountsByBrand = {},
  onSelectBrand,
  availableCategories = [],
  isHistoryOpen,
  isHelpOpen,
  onOpenHistory,
  onOpenHelp,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedProductCount,
  historyCount,
  onOpenSettings,
  onVoiceFeedback,
  canInstall,
  onInstallApp,
}) {
  const [isListening, setIsListening] = useState(false);
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [isBrandModalClosing, setIsBrandModalClosing] = useState(false);
  const [pendingBrand, setPendingBrand] = useState(activeBrand);

  const recognitionRef = useRef(null);
  const brandButtonRef = useRef(null);
  const brandModalRef = useRef(null);
  const brandBackdropRef = useRef(null);
  const modalAnimRef = useRef(null);
  const backdropAnimRef = useRef(null);
  const closeTimeoutRef = useRef(null);

  useEffect(() => {
    setPendingBrand(activeBrand);
  }, [activeBrand]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
      modalAnimRef.current?.cancel();
      backdropAnimRef.current?.cancel();
    };
  }, []);

  const closeBrandModalAnimated = useCallback(() => {
    if (!isBrandModalOpen || isBrandModalClosing) return;

    const modalEl = brandModalRef.current;
    const backdropEl = brandBackdropRef.current;
    const reduced = prefersReducedMotion();

    modalAnimRef.current?.cancel();
    backdropAnimRef.current?.cancel();
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }

    if (!modalEl || typeof modalEl.animate !== 'function') {
      setIsBrandModalOpen(false);
      setIsBrandModalClosing(false);
      return;
    }

    setIsBrandModalClosing(true);

    const delta = reduced ? null : computeModalFlipDelta(brandButtonRef.current, modalEl);
    const duration = reduced ? 150 : 270;
    const easing = reduced ? 'ease-in' : 'cubic-bezier(0.22, 1, 0.36, 1)';

    const modalKeyframes =
      !reduced && delta
        ? [
            { transform: 'translate(0px, 0px) scale(1, 1)', opacity: 1 },
            {
              transform: `translate(${delta.dx}px, ${delta.dy}px) scale(${delta.sx}, ${delta.sy})`,
              opacity: 0,
            },
          ]
        : [{ opacity: 1 }, { opacity: 0 }];

    if (backdropEl && typeof backdropEl.animate === 'function') {
      backdropAnimRef.current = backdropEl.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduced ? 150 : 240,
        easing: 'ease-in',
        fill: 'forwards',
      });
    }

    const anim = modalEl.animate(modalKeyframes, {
      duration,
      easing,
      fill: 'forwards',
    });
    modalAnimRef.current = anim;

    const finishClose = () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
      setIsBrandModalOpen(false);
      setIsBrandModalClosing(false);
    };

    anim.onfinish = finishClose;
    closeTimeoutRef.current = setTimeout(finishClose, duration + 60);
  }, [isBrandModalOpen, isBrandModalClosing]);

  useLayoutEffect(() => {
    if (!isBrandModalOpen || isBrandModalClosing) return;

    const modalEl = brandModalRef.current;
    const backdropEl = brandBackdropRef.current;
    if (!modalEl || typeof modalEl.animate !== 'function') return;

    const reduced = prefersReducedMotion();
    const delta = reduced ? null : computeModalFlipDelta(brandButtonRef.current, modalEl);

    modalAnimRef.current?.cancel();
    backdropAnimRef.current?.cancel();

    if (backdropEl && typeof backdropEl.animate === 'function') {
      backdropAnimRef.current = backdropEl.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: reduced ? 160 : 280,
        easing: reduced ? 'ease-out' : 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'both',
      });
    }

    const modalKeyframes =
      !reduced && delta
        ? [
            {
              transform: `translate(${delta.dx}px, ${delta.dy}px) scale(${delta.sx}, ${delta.sy})`,
              opacity: 0.25,
            },
            { transform: 'translate(0px, 0px) scale(1, 1)', opacity: 1 },
          ]
        : [{ opacity: 0 }, { opacity: 1 }];

    modalAnimRef.current = modalEl.animate(modalKeyframes, {
      duration: reduced ? 160 : 300,
      easing: reduced ? 'ease-out' : 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'both',
    });
  }, [isBrandModalOpen]);

  useEffect(() => {
    if (!isBrandModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPendingBrand(activeBrand);
        closeBrandModalAnimated();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBrandModalOpen, activeBrand, closeBrandModalAnimated]);

  const handleToggleVoice = () => {
    if (!SpeechRecognitionAPI) {
      onVoiceFeedback?.('तुमच्या ब्राउझरमध्ये व्हॉइस सर्च उपलब्ध नाही');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = 'mr-IN';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((res) => res[0]?.transcript || '')
          .join(' ')
          .trim();
        onSearchChange(transcript);
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          onVoiceFeedback?.('मायक्रोफोन परवानगी नाकारली गेली (Mic permission denied)');
        } else if (event.error !== 'aborted' && event.error !== 'no-speech') {
          onVoiceFeedback?.('आवाज ओळखता आला नाही, पुन्हा प्रयत्न करा');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      onVoiceFeedback?.('व्हॉइस सर्च सुरू करता आला नाही');
    }
  };

  const activeBrandObj =
    brands.find((b) => b.brand === activeBrand) ||
    brands[0] || {
      brand: 'Sawai',
      brandMr: 'सवाई मसाले',
      shortMr: 'सवाई',
    };

  const handleOpenBrandModal = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setPendingBrand(activeBrand);
    setIsBrandModalClosing(false);
    setIsBrandModalOpen(true);
  };

  const handleConfirmBrand = () => {
    if (isBrandModalClosing) return;
    onSelectBrand?.(pendingBrand);
    closeBrandModalAnimated();
  };

  const handleCancelBrand = () => {
    if (isBrandModalClosing) return;
    setPendingBrand(activeBrand);
    closeBrandModalAnimated();
  };

  // Dynamic category pills: All, Selected Only, then only categories present under activeBrand
  const pillItems = [
    { id: 'All', label: CATEGORY_LABELS.All },
    { id: 'SELECTED', label: `निवडलेले (${selectedProductCount})` },
    ...availableCategories.map((c) => ({
      id: c,
      label: CATEGORY_LABELS[c] || c,
    })),
  ];

  return (
    <>
      {/* 1. Solid Heritage Maroon Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-50 w-full bg-[#521412] px-4 py-3 text-white shadow-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
          {/* Top-Left: Clean Logo + Active Brand Title (no brand dropdown inside header) */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#D4A537] bg-[#3B0D0C]">
              <img
                src="/sawai-logo.jpg"
                alt="सवाई मसाले"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold leading-tight tracking-tight text-white">
                सवाई मसाले
              </h1>
              <p className="mt-0.5 truncate text-xs font-medium text-[#E2A83B]">
                घाऊक ऑर्डर पोर्टल • ७५ वर्षे
              </p>
            </div>
          </div>

          {/* Top-Right: Minimal Action Icons (History, Help & Settings) */}
          <div className="flex shrink-0 items-center gap-3.5 sm:gap-4">
            {canInstall && (
              <button
                type="button"
                onClick={onInstallApp}
                aria-label="Install App"
                title="Add to Home Screen"
                className="text-[#E2A83B] transition-colors hover:text-white active:scale-95"
              >
                <Download className="h-5 w-5" strokeWidth={1.85} />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenHistory}
              aria-label="मागील ऑर्डर (Order History)"
              title="मागील ऑर्डर"
              className={`relative transition-colors active:scale-95 ${
                isHistoryOpen
                  ? 'text-[#E2A83B]'
                  : 'text-white/90 hover:text-[#E2A83B]'
              }`}
            >
              <History className="h-5 w-5" strokeWidth={1.85} />
              {historyCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#E2A83B]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenHelp}
              aria-label="मदत (Help)"
              title="मदत (Help)"
              className={`transition-colors active:scale-95 ${
                isHelpOpen
                  ? 'text-[#E2A83B]'
                  : 'text-white/90 hover:text-[#E2A83B]'
              }`}
            >
              <HelpCircle className="h-5 w-5" strokeWidth={1.85} />
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              title="Settings"
              className="text-white/90 transition-colors hover:text-[#E2A83B] active:scale-95"
            >
              <Settings className="h-5 w-5" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      </header>

      {/* 2. English-Only Select Brand Button + Floating Search Bar + Category Pills */}
      <div className="mx-auto max-w-2xl bg-transparent pt-3 pb-2">
        {/* Clean "Select Brand" White/Cream Pill Card (English Only, No Dropdown Chevron) */}
        <div className="mx-4 mb-2.5">
          <button
            ref={brandButtonRef}
            type="button"
            onClick={handleOpenBrandModal}
            aria-label={`Select Brand (Current: ${activeBrandObj.brand})`}
            className="flex h-12 w-full items-center justify-between rounded-full border border-[#E5DEC9] bg-[#FFFDF9] px-4 text-sm font-bold text-[#222222] shadow-md backdrop-blur-xs transition hover:border-[#D4A537] hover:bg-white active:scale-[0.99]"
          >
            <span className="text-[15px] font-bold tracking-tight text-[#222222]">
              Select Brand
            </span>
            <span className="rounded-full border border-[#D4A537] bg-[#F2C94C] px-3.5 py-1 text-xs font-extrabold text-[#1A120B] shadow-2xs">
              {activeBrandObj.brand}
            </span>
          </button>
        </div>

        <div className="mx-4">
          <div
            className={`relative flex h-12 items-center rounded-full border bg-[#FFFDF9] shadow-md backdrop-blur-xs transition ${
              isListening
                ? 'border-[#7A1D20] ring-2 ring-[#D9A036]/60'
                : 'border-[#E5DEC9] focus-within:border-[#D4A537] focus-within:ring-2 focus-within:ring-[#D9A036]/40'
            }`}
          >
            <Search className="pointer-events-none ml-4 h-4 w-4 shrink-0 text-[#7A7065]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                isListening
                  ? 'ऐकत आहे... (Listening...)'
                  : `शोध (${activeBrandObj.shortMr || activeBrandObj.brandMr}): नाव किंवा English शब्द...`
              }
              aria-label="Search products in Marathi or English"
              className="w-full bg-transparent py-3 pl-2.5 pr-2 text-sm font-medium text-[#1A120B] placeholder:text-[#7A7065] focus:outline-none"
            />
            <div className="mr-2 flex shrink-0 items-center gap-1">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F3EDE2] text-[#3D3126] hover:bg-[#E7DEC9] active:scale-95"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {SpeechRecognitionAPI && (
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  aria-label={
                    isListening
                      ? 'Stop voice search'
                      : 'Voice search in Marathi or English'
                  }
                  title="बोलून शोधा (Voice Search)"
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition active:scale-95 ${
                    isListening
                      ? 'animate-pulse bg-[#F5EAD4] text-[#7A1D20] ring-2 ring-[#D9A036]'
                      : 'text-[#7A7065] hover:bg-[#F3EDE2] hover:text-[#7A1D20]'
                  }`}
                >
                  <Mic className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="no-scrollbar mx-4 mt-3 flex gap-2 overflow-x-auto pb-1">
          {pillItems.map((pill) => {
            const isSelected = selectedCategory === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onCategoryChange(pill.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  isSelected
                    ? 'border-0 bg-[#7A1D20] text-white shadow-sm'
                    : 'border border-[#DCD3C1] bg-[#F3EDE2] text-[#3D3126] hover:bg-[#EAE0CE]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dedicated Centered Brand Selection Modal Popup (English Only) */}
      {isBrandModalOpen && (
        <div
          ref={brandBackdropRef}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs ${
            isBrandModalClosing ? 'pointer-events-none' : ''
          }`}
          onClick={handleCancelBrand}
        >
          <div
            ref={brandModalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="select-brand-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm origin-center overflow-hidden rounded-3xl border border-[#E5DEC9] bg-[#FDFBF7] text-[#222222] shadow-2xl will-change-transform"
          >
            <div className="flex items-center justify-between bg-[#521412] px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <h2
                  id="select-brand-modal-title"
                  className="text-lg font-bold tracking-wide text-[#F2C94C]"
                >
                  Select Brand
                </h2>
                <Tag className="h-4 w-4 text-[#F2C94C]" strokeWidth={2.25} />
              </div>
              <button
                type="button"
                onClick={handleCancelBrand}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20 hover:text-[#F2C94C] active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-2.5 overflow-y-auto bg-[#FDFBF7] p-4">
              {brands.map((b) => {
                const isSelected = b.brand === pendingBrand;
                const cartCount = cartCountsByBrand[b.brand] || 0;
                return (
                  <button
                    key={b.brand}
                    type="button"
                    onClick={() => setPendingBrand(b.brand)}
                    className={`flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left transition active:scale-[0.99] ${
                      isSelected
                        ? 'border-2 border-[#D4A537] bg-[#FFF8E1] font-bold text-[#521412] shadow-xs'
                        : 'border border-[#E5DEC9] bg-white font-semibold text-[#222222] hover:border-[#D4A537]/60 hover:bg-[#FFFDF5]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                          isSelected
                            ? 'border-[#D4A537] bg-[#521412] text-[#F2C94C]'
                            : 'border-[#D2C9B4] bg-white'
                        }`}
                      >
                        {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <span className="truncate text-[15px]">{b.brand}</span>
                    </div>

                    {cartCount > 0 && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F2C94C] px-2.5 py-1 text-xs font-bold text-[#1A120B] shadow-2xs">
                        <Package className="h-3.5 w-3.5" strokeWidth={2.2} />
                        <span>
                          {cartCount} {cartCount === 1 ? 'item' : 'items'}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 bg-[#FDFBF7] px-4 pb-4 pt-1.5">
              <button
                type="button"
                onClick={handleCancelBrand}
                className="rounded-full border border-[#DCD3C1] bg-white px-5 py-2.5 text-sm font-bold text-[#222222] shadow-2xs transition hover:bg-[#F3EDE2] active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBrand}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#521412] px-5 py-2.5 text-sm font-bold text-[#F2C94C] shadow-md transition hover:bg-[#3B0D0C] active:scale-[0.98]"
              >
                <span>Confirm</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.4} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

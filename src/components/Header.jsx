import { useState, useEffect, useRef } from 'react';
import { Search, X, Mic, History, Settings, Download, HelpCircle } from 'lucide-react';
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

const SpeechRecognitionAPI =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

export default function Header({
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
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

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

  // Build ordered pill list: All, Selected Only, then product categories
  const pillItems = [
    { id: 'All', label: CATEGORY_LABELS.All },
    { id: 'SELECTED', label: `निवडलेले (${selectedProductCount})` },
    ...CATEGORIES.filter((c) => c !== 'All').map((c) => ({
      id: c,
      label: CATEGORY_LABELS[c] || c,
    })),
  ];

  return (
    <>
      {/* 1. Solid Heritage Maroon Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-50 w-full bg-[#521412] px-4 py-3 text-white shadow-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          {/* Top-Left: Circular Golden Logo + Title & Subtitle */}
          <div className="flex min-w-0 items-center gap-3">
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

          {/* Top-Right: Minimal Action Icons (History & Settings) */}
          <div className="flex shrink-0 items-center gap-4">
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

      {/* 2. Floating Search Bar & 3. Category Pills over Stone Texture */}
      <div className="mx-auto max-w-2xl bg-transparent pt-3 pb-2">
        <div className="mx-4">
          <div
            className={`relative flex items-center rounded-xl border bg-white/95 shadow-md backdrop-blur-xs transition ${
              isListening
                ? 'border-[#7A1D20] ring-2 ring-[#D9A036]/60'
                : 'border-[#DCD3C1] focus-within:border-[#D9A036] focus-within:ring-2 focus-within:ring-[#D9A036]/40'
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
                  : 'शोध: मसाला, चटणी किंवा पीठ... (Search spice)'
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
    </>
  );
}

import { useState, useEffect } from 'react';
import { X, Store, Phone, Save, RotateCcw } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../data/products';
import { sanitizePhoneNumber } from '../utils/orderUtils';

export default function SettingsModal({ isOpen, onClose, settings, onSave }) {
  const [outletName, setOutletName] = useState(settings.outletName);
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);

  useEffect(() => {
    if (isOpen) {
      setOutletName(settings.outletName || DEFAULT_SETTINGS.outletName);
      setWhatsappNumber(settings.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      outletName: outletName.trim() || DEFAULT_SETTINGS.outletName,
      whatsappNumber: sanitizePhoneNumber(whatsappNumber),
    });
    onClose();
  };

  const handleReset = () => {
    setOutletName(DEFAULT_SETTINGS.outletName);
    setWhatsappNumber(DEFAULT_SETTINGS.whatsappNumber);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-slide-up w-full max-w-md overflow-hidden rounded-t-3xl bg-[#F3EDE2] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#7A1D20] px-4 py-3.5 text-white">
          <h2 className="text-base font-bold">सेटिंग्ज (Outlet Settings)</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5D1916]">
              <Store className="h-3.5 w-3.5" />
              <span>दुकान / आउटलेटचे नाव (Outlet Name)</span>
            </label>
            <input
              type="text"
              value={outletName}
              onChange={(e) => setOutletName(e.target.value)}
              placeholder="सवाई मसाले आउटलेट"
              className="w-full rounded-xl border border-[#D7CFC1] bg-white px-3 py-2.5 text-sm font-semibold text-[#222222] focus:border-[#5D1916] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5D1916]">
              <Phone className="h-3.5 w-3.5" />
              <span>कंपनी WhatsApp नंबर (Country Code सह)</span>
            </label>
            <input
              type="tel"
              inputMode="numeric"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="918329094957"
              className="w-full rounded-xl border border-[#D7CFC1] bg-white px-3 py-2.5 text-sm font-bold text-[#222222] focus:border-[#5D1916] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-neutral-500">
              भारतासाठी 91 ने सुरू होणारा 12 अंकी नंबर टाका (उदा. 918329094957).
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 rounded-xl border border-[#D7CFC1] bg-white px-3.5 py-3 text-xs font-bold text-[#5D1916] active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Default</span>
            </button>
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D9A036] px-4 py-3 text-sm font-bold text-[#1A120B] shadow-sm transition hover:bg-[#C28923] active:scale-95"
            >
              <Save className="h-4 w-4" />
              <span>सेव्ह करा (Save Settings)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

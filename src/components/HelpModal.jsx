import {
  X,
  Search,
  Scale,
  Send,
  History,
  HelpCircle,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { sanitizePhoneNumber } from '../utils/orderUtils';

const HELP_STEPS = [
  {
    number: '1',
    icon: Search,
    titleMr: 'उत्पादन शोधा',
    subtitleEn: 'Search & Filter',
    body: "वरच्या सर्च बारमध्ये मसाल्याचे नाव टाईप करा किंवा माइक (🎤) दाबून मराठी/इंग्रजीमध्ये बोला (उदा. 'कांदा लसूण', 'मिरची'). खालील बटनांवरून ब्रँड निवडा.",
  },
  {
    number: '2',
    icon: Scale,
    titleMr: 'प्रमाण भरा',
    subtitleEn: 'Enter Quantity',
    body: 'कोणत्याही उत्पादनावर क्लिक करून बॉक्स उघडा. 500gm आणि 200gm साठी वजन (kg) टाका (एकूण पॅकेट्स आपोआप मोजले जातील), आणि 25gm साठी थेट पॅकेट संख्या टाका.',
  },
  {
    number: '3',
    icon: Send,
    titleMr: 'WhatsApp वर ऑर्डर पाठवा',
    subtitleEn: 'Send Order Slips',
    body: "ऑर्डर पूर्ण झाल्यावर खालील 'WhatsApp वर पाठवा' बटण दाबा. २०-२० उत्पादनांच्या स्वच्छ ऑर्डर स्लिप तयार होतील — त्या क्रमाने (Slip 1, Slip 2) WhatsApp वर पाठवा.",
  },
  {
    number: '4',
    icon: History,
    titleMr: 'मागील ऑर्डर आणि सेटिंग्ज',
    subtitleEn: 'History & Settings',
    body: 'वरच्या घड्याळ (↻) आयकॉनवरून जुन्या ऑर्डर पहा किंवा रिपीट करा, आणि सेटिंग्ज (⚙) मध्ये तुमच्या दुकानाचे नाव व पत्ता एकदाच सेव्ह करा.',
  },
];

export default function HelpModal({ isOpen, onClose, whatsappNumber }) {
  if (!isOpen) return null;

  const supportPhone = sanitizePhoneNumber(whatsappNumber || '918329094957');
  const supportWhatsAppUrl = `https://wa.me/${supportPhone}?text=${encodeURIComponent(
    'नमस्कार, सवाई मसाले ऑर्डर अॅपबद्दल मदत हवी आहे.'
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-slide-up flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FAF6EE] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Heritage Maroon Modal Header */}
        <div className="flex items-center justify-between bg-[#521412] px-4 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 shrink-0 text-[#D9A036]" />
            <div>
              <h2 className="text-base font-bold leading-tight">
                अॅप कसे वापरावे? (How to Use App)
              </h2>
              <p className="text-[11px] font-medium text-[#E2A83B]">
                मदत आणि माहिती • Help Guide
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close help modal"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable 4-Step Visual Guide + Support Box */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {HELP_STEPS.map((step) => {
            const StepIcon = step.icon;
            return (
              <div
                key={step.number}
                className="flex items-start gap-3 rounded-2xl border border-[#E5DDD0] bg-white p-3.5 shadow-2xs"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D9A036] text-sm font-extrabold text-[#1A120B] shadow-2xs">
                  {step.number}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <StepIcon className="h-4 w-4 shrink-0 text-[#521412]" />
                    <h3 className="text-sm font-bold text-[#1A120B]">
                      {step.titleMr}{' '}
                      <span className="font-semibold text-[#8C621C]">
                        ({step.subtitleEn})
                      </span>
                    </h3>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#3D3126]">
                    {step.body}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Quick Troubleshooting & Direct Support Footer Box */}
          <div className="rounded-2xl border border-[#D4A537]/70 bg-[#F5EAD4]/75 p-3.5">
            <h3 className="text-xs font-bold text-[#521412]">
              काही अडचण येत आहे? (Need Help?)
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#3D3126]">
              जर स्लिप पाठवताना अडचण आली, तर इंटरनेट तपासा किंवा पुन्हा &apos;पाठवा&apos; बटणावर क्लिक करा.
            </p>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <a
                href={supportWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-lg bg-[#D9A036] px-3 py-2.5 text-xs font-bold text-[#1A120B] shadow-xs transition hover:bg-[#C28923] active:scale-95"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp वर मदत घ्या</span>
              </a>

              <a
                href="tel:+918329094957"
                className="flex items-center justify-center gap-1.5 rounded-lg bg-[#521412] px-3 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#3B0D0C] active:scale-95"
              >
                <Phone className="h-4 w-4 text-[#E2A83B]" />
                <span>कॉल करा (+91 83290 94957)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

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
    titleMr: 'ब्रँड निवडा आणि शोधा',
    subtitleEn: 'Select Brand & Search',
    body: (
      <>
        वरच्या <strong className="font-bold text-[#521412]">&apos;Select Brand&apos;</strong> बटणावर क्लिक करून{' '}
        <strong className="font-bold text-[#521412]">
          Sawai, Shreya, Sohum, Gajraj, Rasoi Magic, Assal Kokani
        </strong>{' '}
        किंवा <strong className="font-bold text-[#521412]">Syrups</strong> निवडा आणि{' '}
        <strong className="font-bold text-[#521412]">&apos;Confirm&apos;</strong> दाबा. त्यानंतर सर्च बारमध्ये उत्पादनाचे नाव टाईप करा किंवा माइक (🎤) दाबून बोला.
      </>
    ),
  },
  {
    number: '2',
    icon: Scale,
    titleMr: 'प्रमाण भरा',
    subtitleEn: 'Enter Quantity',
    body: (
      <>
        कोणत्याही उत्पादनावर क्लिक करून बॉक्स उघडा.{' '}
        <strong className="font-bold text-[#521412]">500gm / 200gm</strong> साठी वजन (
        <strong className="font-bold text-[#521412]">kg</strong>) टाका (एकूण पॅकेट्स आपोआप मोजले जातील), आणि{' '}
        <strong className="font-bold text-[#521412]">25gm</strong> किंवा इतर पॅक्ससाठी थेट पॅकेट संख्या टाका. हवे असल्यास{' '}
        <strong className="font-bold text-[#521412]">&apos;+ पॅक साईज जोडा&apos;</strong> वापरा.
      </>
    ),
  },
  {
    number: '3',
    icon: Send,
    titleMr: 'WhatsApp वर ऑर्डर पाठवा',
    subtitleEn: 'Send Separate Brand Orders',
    body: (
      <>
        प्रत्येक ब्रँडची ऑर्डर वेगळी सेव्ह होते. ऑर्डर पूर्ण झाल्यावर खालील{' '}
        <strong className="font-bold text-[#521412]">&apos;WhatsApp वर पाठवा&apos;</strong> बटण दाबा — तयार झालेल्या ऑर्डर स्लिप्स (Slip 1, Slip 2) त्या ब्रँडच्या संबंधित डिस्ट्रिब्युटर नंबरवर क्रमाने पाठवा.
      </>
    ),
  },
  {
    number: '4',
    icon: History,
    titleMr: 'मागील ऑर्डर, बाकी माल आणि PDF रिपोर्ट',
    subtitleEn: 'History, Pending & PDF',
    body: (
      <>
        वरच्या घड्याळ (↻) आयकॉनवरून त्या ब्रँडच्या जुन्या ऑर्डर्स पहा किंवा{' '}
        <strong className="font-bold text-[#521412]">&apos;पुन्हा ऑर्डर करा&apos;</strong> वापरा. बाकी मालासाठी{' '}
        <strong className="font-bold text-[#521412]">&apos;मिळाले / Clear&apos;</strong> किंवा{' '}
        <strong className="font-bold text-[#521412]">&apos;नवीन ऑर्डरमध्ये जोडा&apos;</strong> वापरा. तारखेनुसार सर्व ऑर्डर्स पाहण्यासाठी व PDF डाउनलोड करण्यासाठी{' '}
        <strong className="font-bold text-[#521412]">&apos;ORDER&apos;S&apos;</strong> बटण दाबा.
      </>
    ),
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
        className="animate-slide-up flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#E5DEC9] bg-[#FDFBF7] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Heritage Maroon Modal Header */}
        <div className="flex items-center justify-between bg-[#521412] px-4 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 shrink-0 text-[#F2C94C]" />
            <div>
              <h2 className="text-base font-bold leading-tight">
                ॲप कसे वापरावे? (How to Use App)
              </h2>
              <p className="text-[11px] font-medium text-[#F2C94C]/90">
                मदत आणि माहिती • Help Guide
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close help modal"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable 4-Step Visual Guide + Support Box */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-[#FDFBF7] p-4">
          {HELP_STEPS.map((step) => {
            const StepIcon = step.icon;
            return (
              <div
                key={step.number}
                className="flex items-start gap-3 rounded-2xl border border-[#E5DEC9] bg-white p-3.5 shadow-2xs"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2C94C] text-sm font-extrabold text-[#1A120B] shadow-2xs">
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
          <div className="rounded-2xl border border-[#E5C97B] bg-gradient-to-b from-[#FFFDF5] to-[#FFF3CD] p-3.5 shadow-2xs">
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
                className="flex items-center justify-center gap-1.5 rounded-full border border-[#D4A537] bg-[#F2C94C] px-4 py-2.5 text-xs font-extrabold text-[#1A120B] shadow-xs transition hover:bg-[#e5ba35] active:scale-95"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp वर मदत घ्या</span>
              </a>

              <a
                href="tel:+918329094957"
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#521412] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#3B0D0C] active:scale-95"
              >
                <Phone className="h-4 w-4 text-[#F2C94C]" />
                <span>कॉल करा (+91 83290 94957)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

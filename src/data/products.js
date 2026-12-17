import { buildPackConfig } from '../utils/orderUtils.js';

export const CATALOG_SEED_VERSION = 6;

export const DEFAULT_BRANDS = [
  { brand: 'Sawai', brandMr: 'सवाई मसाले', shortMr: 'सवाई', whatsappNumber: '918329094957' },
  { brand: 'Shreya', brandMr: 'श्रेया', shortMr: 'श्रेया', whatsappNumber: '' },
  { brand: 'Sohum', brandMr: 'सोहम', shortMr: 'सोहम', whatsappNumber: '' },
  { brand: 'Gajraj', brandMr: 'गजराज', shortMr: 'गजराज', whatsappNumber: '' },
  { brand: 'Rasoi Magic', brandMr: 'रसोई मॅजिक', shortMr: 'रसोई मॅजिक', whatsappNumber: '' },
  { brand: 'Assal Kokani', brandMr: 'अस्सल कोकणी', shortMr: 'अस्सल कोकणी', whatsappNumber: '' },
  { brand: 'Syrups', brandMr: 'सरबत', shortMr: 'सरबत', whatsappNumber: '' },
];

export const CATEGORIES = [
  'All',
  'बेसिक मसाले',
  'लोणचे',
  'स्पेशल मसाले',
  'गिफ्ट बॉक्स',
  'ठेचा व वाटण',
  'प्रीमियम',
  'चटणी',
  'पीठ (Flours)',
  'लोणचे (Pickles)',
  'पेस्ट व चटणी',
  'ठेचा व खर्डा',
  'लोणचे व मुरांबा',
  'इतर (Mixes)',
  'पापड व मिरगुंड',
  'सत्व व पावडर',
  'उपवास (Upwas)',
  'मसाले (Masalas)',
  'मिक्स (Mixes)',
  'सरबत (Syrups)',
];

export const DEFAULT_SETTINGS = {
  outletName: 'Sawai Masale, Tulshibaug',
  whatsappNumber: '918329094957',
};

export const DEFAULT_CATALOG_OVERRIDES = {
  addedPacks: {},
  customProducts: [],
  removedProductIds: [],
};

export const INITIAL_PRODUCTS = [
  // ── Sawai (60 items in exact catalog order) ────────────────────────────────
  // 1. All Premium Masale
  { id: 'sw-1', brand: 'Sawai', brandMr: 'सवाई', category: 'प्रीमियम', nameMr: 'सवाई प्रीमियम चटपट मसाला', nameEn: 'Sawai Premium Chatpat Masala', keywordsEn: 'sawai premium chatpat masala', sizes: ['50gm', '200gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-2', brand: 'Sawai', brandMr: 'सवाई', category: 'प्रीमियम', nameMr: 'सवाई प्रीमियम गोडा मसाला', nameEn: 'Sawai Premium Goda Masala', keywordsEn: 'sawai premium goda masala', sizes: ['50gm', '200gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-3', brand: 'Sawai', brandMr: 'सवाई', category: 'प्रीमियम', nameMr: 'सवाई प्रीमियम काळा मसाला', nameEn: 'Sawai Premium Kala Masala', keywordsEn: 'sawai premium kala masala black', sizes: ['50gm', '200gm'], unitType: 'gram_packs' },
  { id: 'sw-4', brand: 'Sawai', brandMr: 'सवाई', category: 'प्रीमियम', nameMr: 'सवाई प्रीमियम कांदा लसूण मसाला', nameEn: 'Sawai Premium Kanda Lasun Masala', keywordsEn: 'sawai premium kanda lasun masala onion garlic', sizes: ['50gm', '200gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-5', brand: 'Sawai', brandMr: 'सवाई', category: 'प्रीमियम', nameMr: 'सवाई प्रीमियम मिरची पावडर', nameEn: 'Sawai Premium Chilli Powder', keywordsEn: 'sawai premium chilli mirchi red powder', sizes: ['50gm', '200gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-6', brand: 'Sawai', brandMr: 'सवाई', category: 'प्रीमियम', nameMr: 'सवाई प्रीमियम धने पावडर', nameEn: 'Sawai Premium Dhana Powder', keywordsEn: 'sawai premium dhana dhane coriander powder', sizes: ['50gm', '200gm'], unitType: 'gram_packs' },
  { id: 'sw-7', brand: 'Sawai', brandMr: 'सवाई', category: 'प्रीमियम', nameMr: 'सवाई प्रीमियम हळद पावडर', nameEn: 'Sawai Premium Halad Powder', keywordsEn: 'sawai premium halad turmeric powder', sizes: ['50gm', '200gm', '500gm'], unitType: 'gram_packs' },

  // 2. Sunday
  { id: 'sw-8', brand: 'Sawai', brandMr: 'सवाई', category: 'प्रीमियम', nameMr: 'सवाई संडे गरम मसाला', nameEn: 'Sawai Sunday Garam Masala', keywordsEn: 'sawai sunday garam masala', sizes: ['100gm', '200gm', '500gm'], unitType: 'gram_packs' },

  // 3. Kolhapuri
  { id: 'sw-9', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी अख्खा मसूर मसाला', nameEn: 'Sawai Kolhapuri Akkha Masoor Masala', keywordsEn: 'sawai kolhapuri akkha masoor masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sw-10', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी अंडा रस्सा मसाला', nameEn: 'Sawai Kolhapuri Andda Rassa Masala', keywordsEn: 'sawai kolhapuri andda anda egg rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sw-11', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी भरली वांगी मसाला', nameEn: 'Sawai Kolhapuri Bharli Wangi Masala', keywordsEn: 'sawai kolhapuri bharli wangi vangi brinjal masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sw-12', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी चिकन बिर्याणी मसाला', nameEn: 'Sawai Kolhapuri Chicken Biryani Masala', keywordsEn: 'sawai kolhapuri chicken biryani masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-13', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी चिकन रस्सा मसाला', nameEn: 'Sawai Kolhapuri Chicken Rassa Masala', keywordsEn: 'sawai kolhapuri chicken rassa masala', sizes: ['25gm', '200gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-14', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी चिकन सुक्का मसाला', nameEn: 'Sawai Kolhapuri Chicken Sukka Masala', keywordsEn: 'sawai kolhapuri chicken sukka masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-15', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी मिसळ रस्सा मसाला', nameEn: 'Sawai Kolhapuri Misal Rassa Masala', keywordsEn: 'sawai kolhapuri misal rassa masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-16', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी मटण बिर्याणी मसाला', nameEn: 'Sawai Kolhapuri Mutton Biryani Masala', keywordsEn: 'sawai kolhapuri mutton biryani masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-17', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी मटण रस्सा मसाला', nameEn: 'Sawai Kolhapuri Mutton Rassa Masala', keywordsEn: 'sawai kolhapuri mutton rassa masala', sizes: ['25gm', '200gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-18', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी मटण सुक्का मसाला', nameEn: 'Sawai Kolhapuri Mutton Sukka Masala', keywordsEn: 'sawai kolhapuri mutton sukka masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-19', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी पांढरा रस्सा मसाला', nameEn: 'Sawai Kolhapuri Pandhara Rassa Masala', keywordsEn: 'sawai kolhapuri pandhara pandhra white rassa masala', sizes: ['30gm'], unitType: 'gram_packs' },
  { id: 'sw-20', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई कोल्हापुरी तांबडा रस्सा मसाला', nameEn: 'Sawai Kolhapuri Tambada Rassa Masala', keywordsEn: 'sawai kolhapuri tambada tambda red rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },

  // 4. Saoji
  { id: 'sw-21', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई सावजी चिकन रस्सा मसाला', nameEn: 'Sawai Saoji Chicken Rassa Masala', keywordsEn: 'sawai saoji chicken rassa masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-22', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई सावजी मटण रस्सा मसाला', nameEn: 'Sawai Saoji Mutton Rassa Masala', keywordsEn: 'sawai saoji mutton rassa masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },

  // 5. Varhadi
  { id: 'sw-23', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई वऱ्हाडी चिकन रस्सा मसाला', nameEn: 'Sawai Varhadi Chicken Rassa Masala', keywordsEn: 'sawai varhadi chicken rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sw-24', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई वऱ्हाडी मटण रस्सा मसाला', nameEn: 'Sawai Varhadi Mutton Rassa Masala', keywordsEn: 'sawai varhadi mutton rassa masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },

  // 6. Khandeshi
  { id: 'sw-25', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई खानदेशी चिकन रस्सा मसाला', nameEn: 'Sawai Khandeshi Chicken Rassa Masala', keywordsEn: 'sawai khandeshi chicken rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sw-26', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई खानदेशी मटण रस्सा मसाला', nameEn: 'Sawai Khandeshi Mutton Rassa Masala', keywordsEn: 'sawai khandeshi mutton rassa masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-27', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई खानदेशी शेव भाजी मसाला', nameEn: 'Sawai Khandeshi Shev Bhaji Masala', keywordsEn: 'sawai khandeshi shev bhaji shevbhaji masala', sizes: ['25gm'], unitType: 'gram_packs' },

  // 7. Malvani
  { id: 'sw-28', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई मालवणी चिकन रस्सा मसाला', nameEn: 'Sawai Malvani Chicken Rassa Masala', keywordsEn: 'sawai malvani chicken rassa masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-29', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई मालवणी फिश फ्राय मसाला', nameEn: 'Sawai Malvani Fish Fry Masala', keywordsEn: 'sawai malvani fish fry masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-30', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई मालवणी फिश रस्सा मसाला', nameEn: 'Sawai Malvani Fish Rassa Masala', keywordsEn: 'sawai malvani fish rassa curry masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },

  // 8. Mumbai
  { id: 'sw-31', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई मुंबई कोळंबी रस्सा मसाला', nameEn: 'Sawai Mumbai Kolambi Rassa Masala', keywordsEn: 'sawai mumbai kolambi prawns rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sw-32', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई मुंबई पावभाजी मसाला', nameEn: 'Sawai Mumbai Pavbhaji Masala', keywordsEn: 'sawai mumbai pavbhaji pav bhaji masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },

  // 9. Puneri
  { id: 'sw-33', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई पुणेरी मिसळ रस्सा मसाला', nameEn: 'Sawai Puneri Misal Rassa Masala', keywordsEn: 'sawai puneri misal rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },

  // 10. Nashik
  { id: 'sw-34', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई नाशिक मिसळ रस्सा मसाला', nameEn: 'Sawai Nashik Misal Rassa Masala', keywordsEn: 'sawai nashik misal rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },

  // 11. Veg Biryani
  { id: 'sw-35', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई व्हेज बिर्याणी मसाला', nameEn: 'Sawai Veg Biryani Masala', keywordsEn: 'sawai veg biryani masala', sizes: ['25gm'], unitType: 'gram_packs' },

  // Other Special Masalas (Agri, Dhangari, Pickle Masala)
  { id: 'sw-36', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई आगरी मटण रस्सा मसाला', nameEn: 'Sawai Agri Mutton Rassa Masala', keywordsEn: 'sawai agri mutton rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sw-37', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई धनगरी मटण काळवण मसाला', nameEn: 'Sawai Dhangari Mutton Kalwan Masala', keywordsEn: 'sawai dhangari mutton kalwan kalvan masala', sizes: ['25gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-38', brand: 'Sawai', brandMr: 'सवाई', category: 'स्पेशल मसाले', nameMr: 'सवाई आंबा लोणचे मसाला', nameEn: 'Sawai Mango Pickle Masala', keywordsEn: 'sawai mango amba pickle lonche masala', sizes: ['100gm'], unitType: 'gram_packs' },

  // 12. Watan's
  { id: 'sw-39', brand: 'Sawai', brandMr: 'सवाई', category: 'ठेचा व वाटण', nameMr: 'सवाई महाराष्ट्रीयन काळा वाटण', nameEn: 'Sawai Maharashtrian Kal Watan', keywordsEn: 'sawai maharashtrian kal kala watan vatan black paste', sizes: ['50gm'], unitType: 'gram_packs' },
  { id: 'sw-40', brand: 'Sawai', brandMr: 'सवाई', category: 'ठेचा व वाटण', nameMr: 'सवाई महाराष्ट्रीयन लाल वाटण', nameEn: 'Sawai Maharashtrian Lal Watan', keywordsEn: 'sawai maharashtrian lal watan vatan red paste', sizes: ['50gm'], unitType: 'gram_packs' },

  // 13. All Pickles
  { id: 'sw-41', brand: 'Sawai', brandMr: 'सवाई', category: 'लोणचे', nameMr: 'सवाई मिरची लिंबू लोणचे (Jar)', nameEn: 'Sawai Pickle Chilli Lime Jar', keywordsEn: 'sawai pickle chilli lime jar mirchi limbu lonche', sizes: ['200gm', '350gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-42', brand: 'Sawai', brandMr: 'सवाई', category: 'लोणचे', nameMr: 'सवाई हिरवी मिरची लोणचे', nameEn: 'Sawai Pickle Green Chilli', keywordsEn: 'sawai pickle green chilli hirvi mirchi lonche', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'sw-43', brand: 'Sawai', brandMr: 'सवाई', category: 'लोणचे', nameMr: 'सवाई लिंबू लोणचे (Jar)', nameEn: 'Sawai Pickle Lime Jar', keywordsEn: 'sawai pickle lime lemon jar limbu lonche', sizes: ['200gm', '350gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-44', brand: 'Sawai', brandMr: 'सवाई', category: 'लोणचे', nameMr: 'सवाई आंबा लोणचे (Jar)', nameEn: 'Sawai Pickle Mango Jar', keywordsEn: 'sawai pickle mango jar amba aamba lonche', sizes: ['200gm', '350gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-45', brand: 'Sawai', brandMr: 'सवाई', category: 'लोणचे', nameMr: 'सवाई स्पेशल आंबा लोणचे (Jar)', nameEn: 'Sawai Pickle Mango Sp Jar', keywordsEn: 'sawai pickle mango sp special jar amba lonche', sizes: ['1kg'], unitType: 'gram_packs' },
  { id: 'sw-46', brand: 'Sawai', brandMr: 'सवाई', category: 'लोणचे', nameMr: 'सवाई गोड लिंबू लोणचे (Jar)', nameEn: 'Sawai Pickle Sweet Lime Jar', keywordsEn: 'sawai pickle sweet lime lemon jar god limbu lonche', sizes: ['200gm', '350gm', '500gm'], unitType: 'gram_packs' },
  { id: 'sw-47', brand: 'Sawai', brandMr: 'सवाई', category: 'लोणचे', nameMr: 'सवाई गोड आंबा लोणचे (Jar)', nameEn: 'Sawai Pickle Sweet Mango Jar', keywordsEn: 'sawai pickle sweet mango jar god amba lonche', sizes: ['200gm', '350gm', '500gm'], unitType: 'gram_packs' },

  // 14. All Chutney
  { id: 'sw-48', brand: 'Sawai', brandMr: 'सवाई', category: 'चटणी', nameMr: 'सवाई शेंगदाणा चटणी', nameEn: 'Sawai Chutney Groundnut', keywordsEn: 'sawai chutney groundnut peanut shengdana', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sw-49', brand: 'Sawai', brandMr: 'सवाई', category: 'चटणी', nameMr: 'सवाई जवस चटणी', nameEn: 'Sawai Chutney Javas', keywordsEn: 'sawai chutney javas flaxseed', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sw-50', brand: 'Sawai', brandMr: 'सवाई', category: 'चटणी', nameMr: 'सवाई कढीपत्ता चटणी', nameEn: 'Sawai Chutney Kadipatta', keywordsEn: 'sawai chutney kadipatta kadhipatta curry leaves', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sw-51', brand: 'Sawai', brandMr: 'सवाई', category: 'चटणी', nameMr: 'सवाई कारळा चटणी', nameEn: 'Sawai Chutney Karala', keywordsEn: 'sawai chutney karala niger seed', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sw-52', brand: 'Sawai', brandMr: 'सवाई', category: 'चटणी', nameMr: 'सवाई खोबरा लसूण चटणी', nameEn: 'Sawai Chutney Khobara Lasun', keywordsEn: 'sawai chutney khobara lasun coconut garlic', sizes: ['100gm'], unitType: 'gram_packs' },

  // 15. Thecha
  { id: 'sw-53', brand: 'Sawai', brandMr: 'सवाई', category: 'ठेचा व वाटण', nameMr: 'सवाई कोल्हापुरी ठेचा', nameEn: 'Sawai Thecha Kolhapuri', keywordsEn: 'sawai thecha kolhapuri', sizes: ['100gm'], unitType: 'gram_packs' },

  // 16. All Gift Boxes
  { id: 'sw-54', brand: 'Sawai', brandMr: 'सवाई', category: 'गिफ्ट बॉक्स', nameMr: 'सवाई गिफ्ट बॉक्स नॉन-व्हेज लार्ज', nameEn: 'Sawai Gift Box Non Veg Large', keywordsEn: 'sawai gift box non veg nonveg large', sizes: ['1 Box'], unitType: 'flexible' },
  { id: 'sw-55', brand: 'Sawai', brandMr: 'सवाई', category: 'गिफ्ट बॉक्स', nameMr: 'सवाई गिफ्ट बॉक्स नॉन-व्हेज स्मॉल', nameEn: 'Sawai Gift Box Non Veg Small', keywordsEn: 'sawai gift box non veg nonveg small', sizes: ['1 Box'], unitType: 'flexible' },
  { id: 'sw-56', brand: 'Sawai', brandMr: 'सवाई', category: 'गिफ्ट बॉक्स', nameMr: 'सवाई गिफ्ट बॉक्स व्हेज लार्ज', nameEn: 'Sawai Gift Box Veg Large', keywordsEn: 'sawai gift box veg large', sizes: ['1 Box'], unitType: 'flexible' },
  { id: 'sw-57', brand: 'Sawai', brandMr: 'सवाई', category: 'गिफ्ट बॉक्स', nameMr: 'सवाई गिफ्ट बॉक्स व्हेज स्मॉल', nameEn: 'Sawai Gift Box Veg Small', keywordsEn: 'sawai gift box veg small', sizes: ['1 Box'], unitType: 'flexible' },

  // 17. Jeera
  { id: 'sw-58', brand: 'Sawai', brandMr: 'सवाई', category: 'बेसिक मसाले', nameMr: 'सवाई जीरा', nameEn: 'Sawai Jeera', keywordsEn: 'sawai jeera jire cumin', sizes: ['100gm'], unitType: 'gram_packs' },

  // 18. Jeera Powder
  { id: 'sw-59', brand: 'Sawai', brandMr: 'सवाई', category: 'बेसिक मसाले', nameMr: 'सवाई जीरा पावडर', nameEn: 'Sawai Jeera Powder', keywordsEn: 'sawai jeera jire powder cumin', sizes: ['100gm'], unitType: 'gram_packs' },

  // 19. Mohari
  { id: 'sw-60', brand: 'Sawai', brandMr: 'सवाई', category: 'बेसिक मसाले', nameMr: 'सवाई मोहरी', nameEn: 'Sawai Mohari', keywordsEn: 'sawai mohari rai mustard seeds', sizes: ['100gm'], unitType: 'gram_packs' },

  // ── Shreya (18 items) ──────────────────────────────────────────────────────
  { id: 'sh-1', brand: 'Shreya', brandMr: 'श्रेया', category: 'पीठ (Flours)', nameMr: 'श्रेया अनारसे पीठ', nameEn: 'Shreya Anarase Pith', keywordsEn: 'shreya anarase pith flour', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'sh-2', brand: 'Shreya', brandMr: 'श्रेया', category: 'लोणचे (Pickles)', nameMr: 'श्रेया आवळा लोणचे', nameEn: 'Shreya Awala Pickle', keywordsEn: 'shreya awala amla pickle lonche', sizes: ['300gm', '100gm'], unitType: 'gram_packs' },
  { id: 'sh-3', brand: 'Shreya', brandMr: 'श्रेया', category: 'पीठ (Flours)', nameMr: 'श्रेया बेसन लाडू पीठ', nameEn: 'Shreya Besan Ladoo Pith', keywordsEn: 'shreya besan ladoo pith flour', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'sh-4', brand: 'Shreya', brandMr: 'श्रेया', category: 'पीठ (Flours)', nameMr: 'श्रेया चकली पीठ', nameEn: 'Shreya Chakali Pith', keywordsEn: 'shreya chakali pith flour', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'sh-5', brand: 'Shreya', brandMr: 'श्रेया', category: 'लोणचे (Pickles)', nameMr: 'श्रेया लसूण लोणचे', nameEn: 'Shreya Garlic Pickle', keywordsEn: 'shreya garlic lasun pickle lonche', sizes: ['300gm', '100gm'], unitType: 'gram_packs' },
  { id: 'sh-6', brand: 'Shreya', brandMr: 'श्रेया', category: 'पेस्ट व चटणी', nameMr: 'श्रेया आलं लसूण पेस्ट', nameEn: 'Shreya Ginger Garlic Paste', keywordsEn: 'shreya ginger garlic paste ale lasun', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sh-7', brand: 'Shreya', brandMr: 'श्रेया', category: 'ठेचा व खर्डा', nameMr: 'श्रेया हिरवी मिरची खर्डा', nameEn: 'Shreya Green Chilli Kharda', keywordsEn: 'shreya green chilli kharda mirchi', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sh-8', brand: 'Shreya', brandMr: 'श्रेया', category: 'ठेचा व खर्डा', nameMr: 'श्रेया हिरवी मिरची ठेचा', nameEn: 'Shreya Green Chilly Thecha', keywordsEn: 'shreya green chilly thecha mirchi', sizes: ['300gm', '100gm'], unitType: 'gram_packs' },
  { id: 'sh-9', brand: 'Shreya', brandMr: 'श्रेया', category: 'लोणचे (Pickles)', nameMr: 'श्रेया कारले लोणचे', nameEn: 'Shreya Karale Pickle', keywordsEn: 'shreya karale karela pickle lonche', sizes: ['300gm', '100gm'], unitType: 'gram_packs' },
  { id: 'sh-10', brand: 'Shreya', brandMr: 'श्रेया', category: 'पीठ (Flours)', nameMr: 'श्रेया करंजी पीठ', nameEn: 'Shreya Karanji Pith', keywordsEn: 'shreya karanji pith flour', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'sh-11', brand: 'Shreya', brandMr: 'श्रेया', category: 'लोणचे व मुरांबा', nameMr: 'श्रेया आंबा मुरांबा', nameEn: 'Shreya Mango Murraba', keywordsEn: 'shreya mango murraba muramba amba', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sh-12', brand: 'Shreya', brandMr: 'श्रेया', category: 'इतर (Mixes)', nameMr: 'श्रेया पाणीपुरी मिक्स मीठा', nameEn: 'Shreya Panipuri Mix Meetha', keywordsEn: 'shreya panipuri mix meetha sweet', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sh-13', brand: 'Shreya', brandMr: 'श्रेया', category: 'इतर (Mixes)', nameMr: 'श्रेया पाणीपुरी मिक्स तिखा', nameEn: 'Shreya Panipuri Mix Tikha', keywordsEn: 'shreya panipuri mix tikha spicy', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sh-14', brand: 'Shreya', brandMr: 'श्रेया', category: 'लोणचे (Pickles)', nameMr: 'श्रेया हळद लोणचे', nameEn: 'Shreya Turmeric / Halad Pickle', keywordsEn: 'shreya turmeric halad pickle lonche', sizes: ['300gm', '100gm'], unitType: 'gram_packs' },
  { id: 'sh-15', brand: 'Shreya', brandMr: 'श्रेया', category: 'लोणचे (Pickles)', nameMr: 'श्रेया करवंद लोणचे', nameEn: 'Shreya Karwand Pickle', keywordsEn: 'shreya karwand karavand pickle lonche', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sh-16', brand: 'Shreya', brandMr: 'श्रेया', category: 'पीठ (Flours)', nameMr: 'श्रेया शंकरपाळी पीठ', nameEn: 'Shreya Shankar Pali Pith', keywordsEn: 'shreya shankar pali shankarpali pith flour', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'sh-17', brand: 'Shreya', brandMr: 'श्रेया', category: 'पीठ (Flours)', nameMr: 'श्रेया शेव पीठ', nameEn: 'Shreya Shev Pith', keywordsEn: 'shreya shev pith flour', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'sh-18', brand: 'Shreya', brandMr: 'श्रेया', category: 'पेस्ट व चटणी', nameMr: 'श्रेया शेजवान चटणी', nameEn: 'Shreya Shezwan Chutney', keywordsEn: 'shreya shezwan schezwan chutney', sizes: ['100gm'], unitType: 'gram_packs' },

  // ── Sohum (29 items) ───────────────────────────────────────────────────────
  { id: 'so-1', brand: 'Sohum', brandMr: 'सोहम', category: 'पापड व मिरगुंड', nameMr: 'सोहम बटाटा मिरगुंड', nameEn: 'Sohum Batata Mirgund', keywordsEn: 'sohum batata potato mirgund', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-2', brand: 'Sohum', brandMr: 'सोहम', category: 'पीठ (Flours)', nameMr: 'सोहम भोपळा घारगे पीठ', nameEn: 'Sohum Bhopla Gharge Flour', keywordsEn: 'sohum bhopla gharge flour pith', sizes: ['250gm'], unitType: 'gram_packs' },
  { id: 'so-3', brand: 'Sohum', brandMr: 'सोहम', category: 'सत्व व पावडर', nameMr: 'सोहम गहू सत्व', nameEn: 'Sohum Gahu Satva', keywordsEn: 'sohum gahu wheat satva', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-4', brand: 'Sohum', brandMr: 'सोहम', category: 'पीठ (Flours)', nameMr: 'सोहम घावन पीठ', nameEn: 'Sohum Ghavan Flour', keywordsEn: 'sohum ghavan flour pith', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'so-5', brand: 'Sohum', brandMr: 'सोहम', category: 'सत्व व पावडर', nameMr: 'सोहम खारीक पावडर', nameEn: 'Sohum Kharik Powder', keywordsEn: 'sohum kharik powder dry dates', sizes: ['250gm'], unitType: 'gram_packs' },
  { id: 'so-6', brand: 'Sohum', brandMr: 'सोहम', category: 'पीठ (Flours)', nameMr: 'सोहम कुळीथ पीठ', nameEn: 'Sohum Kulith Pith', keywordsEn: 'sohum kulith pith flour horse gram', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-7', brand: 'Sohum', brandMr: 'सोहम', category: 'सत्व व पावडर', nameMr: 'सोहम मेतकूट', nameEn: 'Sohum Metkut', keywordsEn: 'sohum metkut powder', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'so-8', brand: 'Sohum', brandMr: 'सोहम', category: 'पापड व मिरगुंड', nameMr: 'सोहम नाचणी मिरगुंड', nameEn: 'Sohum Nachani Mirgunda', keywordsEn: 'sohum nachani ragi mirgunda', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-9', brand: 'Sohum', brandMr: 'सोहम', category: 'पापड व मिरगुंड', nameMr: 'सोहम नाचणी पापड', nameEn: 'Sohum Nachani Papad', keywordsEn: 'sohum nachani ragi papad', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'so-10', brand: 'Sohum', brandMr: 'सोहम', category: 'सत्व व पावडर', nameMr: 'सोहम नाचणी सत्व S', nameEn: 'Sohum Nachani Satva S', keywordsEn: 'sohum nachani satva s ragi', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-11', brand: 'Sohum', brandMr: 'सोहम', category: 'सत्व व पावडर', nameMr: 'सोहम नाचणी सत्व W', nameEn: 'Sohum Nachani Satva W', keywordsEn: 'sohum nachani satva w ragi', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-12', brand: 'Sohum', brandMr: 'सोहम', category: 'पापड व मिरगुंड', nameMr: 'सोहम पोहा मिरगुंड', nameEn: 'Sohum Poha Mirgund', keywordsEn: 'sohum poha mirgund', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-13', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम राजगिरा लाडू (12 नग)', nameEn: 'Sohum Rajgira Ladoo', keywordsEn: 'sohum rajgira ladoo upwas 12 nos', sizes: ['12 Nos'], unitType: 'flexible' },
  { id: 'so-14', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम राजगिरा पीठ', nameEn: 'Sohum Rajgira Pith', keywordsEn: 'sohum rajgira pith flour upwas', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-15', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम साबुदाणा चकली', nameEn: 'Sohum Sabudana Chakali', keywordsEn: 'sohum sabudana chakali upwas', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-16', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम साबुदाणा पापडी', nameEn: 'Sohum Sabudana Papadi', keywordsEn: 'sohum sabudana papadi papad upwas', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'so-17', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम साबुदाणा पीठ', nameEn: 'Sohum Sabudana Pith', keywordsEn: 'sohum sabudana pith flour upwas', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-18', brand: 'Sohum', brandMr: 'सोहम', category: 'पापड व मिरगुंड', nameMr: 'सोहम सांडगी मिरची', nameEn: 'Sohum Sandgi Mirchi', keywordsEn: 'sohum sandgi mirchi chilli', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'so-19', brand: 'Sohum', brandMr: 'सोहम', category: 'पीठ (Flours)', nameMr: 'सोहम सातू पीठ', nameEn: 'Sohum Sattu Pith', keywordsEn: 'sohum sattu pith flour', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-20', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम शिंगाडा पीठ', nameEn: 'Sohum Shingada Pith', keywordsEn: 'sohum shingada pith flour upwas', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-21', brand: 'Sohum', brandMr: 'सोहम', category: 'पीठ (Flours)', nameMr: 'सोहम सुवासिक मोदक पीठ', nameEn: 'Sohum Suvasik Modak Pith', keywordsEn: 'sohum suvasik modak pith flour', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'so-22', brand: 'Sohum', brandMr: 'सोहम', category: 'पापड व मिरगुंड', nameMr: 'सोहम तांदूळ मिरगुंड', nameEn: 'Sohum Tandul Mirgunda', keywordsEn: 'sohum tandul rice mirgunda', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-23', brand: 'Sohum', brandMr: 'सोहम', category: 'पीठ (Flours)', nameMr: 'सोहम थालीपीठ भाजणी', nameEn: 'Sohum Thalipeeth Flour', keywordsEn: 'sohum thalipeeth bhajani flour pith', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'so-24', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम उपवास डोसा', nameEn: 'Sohum Upwas Dosa', keywordsEn: 'sohum upwas dosa flour', sizes: ['250gm'], unitType: 'gram_packs' },
  { id: 'so-25', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम उपवास पीठ', nameEn: 'Sohum Upwas Flour', keywordsEn: 'sohum upwas flour pith', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'so-26', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम उपवास इडली', nameEn: 'Sohum Upwas Idli', keywordsEn: 'sohum upwas idli flour', sizes: ['250gm'], unitType: 'gram_packs' },
  { id: 'so-27', brand: 'Sohum', brandMr: 'सोहम', category: 'उपवास (Upwas)', nameMr: 'सोहम वरई पीठ', nameEn: 'Sohum Warai Pith', keywordsEn: 'sohum warai varai pith flour upwas', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'so-28', brand: 'Sohum', brandMr: 'सोहम', category: 'पीठ (Flours)', nameMr: 'सोहम ज्वारी पीठ', nameEn: 'Sohum Jwari Pith', keywordsEn: 'sohum jwari jowar pith flour', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'so-29', brand: 'Sohum', brandMr: 'सोहम', category: 'पीठ (Flours)', nameMr: 'सोहम बाजरी पीठ', nameEn: 'Sohum Bajari Pith', keywordsEn: 'sohum bajari bajra pith flour', sizes: ['500gm'], unitType: 'gram_packs' },

  // ── Gajraj (3 items) ───────────────────────────────────────────────────────
  { id: 'gj-1', brand: 'Gajraj', brandMr: 'गजराज', category: 'मसाले (Masalas)', nameMr: 'गजराज बाजार आमटी', nameEn: 'Gajraj Bazaar Aamti', keywordsEn: 'gajraj bazaar aamti amti masala', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'gj-2', brand: 'Gajraj', brandMr: 'गजराज', category: 'मिक्स (Mixes)', nameMr: 'गजराज गुलाबजामुन मिक्स', nameEn: 'Gajraj Gulab Jamun Mix', keywordsEn: 'gajraj gulab jamun jamoon mix', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'gj-3', brand: 'Gajraj', brandMr: 'गजराज', category: 'मसाले (Masalas)', nameMr: 'गजराज तरीलाल मिरची पावडर', nameEn: 'Gajraj Tarrilal Chilli Powder', keywordsEn: 'gajraj tarrilal chilli mirchi powder', sizes: ['100gm', '200gm'], unitType: 'gram_packs' },

  // ── Rasoi Magic (3 items) ──────────────────────────────────────────────────
  { id: 'rm-1', brand: 'Rasoi Magic', brandMr: 'रसोई मॅजिक', category: 'मिक्स (Mixes)', nameMr: 'रसोई मॅजिक मटर पनीर मिक्स', nameEn: 'Rasoi Mutter Paneer Mix', keywordsEn: 'rasoi magic mutter matar paneer mix', sizes: ['45gm'], unitType: 'gram_packs' },
  { id: 'rm-2', brand: 'Rasoi Magic', brandMr: 'रसोई मॅजिक', category: 'मिक्स (Mixes)', nameMr: 'रसोई मॅजिक पनीर बटर मसाला', nameEn: 'Rasoi Paneer Butter Masala', keywordsEn: 'rasoi magic paneer butter masala', sizes: ['45gm'], unitType: 'gram_packs' },
  { id: 'rm-3', brand: 'Rasoi Magic', brandMr: 'रसोई मॅजिक', category: 'मिक्स (Mixes)', nameMr: 'रसोई मॅजिक पनीर टिक्का मिक्स', nameEn: 'Rasoi Paneer Tikka Mix', keywordsEn: 'rasoi magic paneer tikka mix', sizes: ['45gm'], unitType: 'gram_packs' },

  // ── Assal Kokani (2 items) ─────────────────────────────────────────────────
  { id: 'ak-1', brand: 'Assal Kokani', brandMr: 'अस्सल कोकणी', category: 'पीठ (Flours)', nameMr: 'अस्सल कोकणी आंबोळी पीठ', nameEn: 'Assal Kokani Amboli Pith', keywordsEn: 'assal kokani amboli pith flour', sizes: ['500gm'], unitType: 'gram_packs' },
  { id: 'ak-2', brand: 'Assal Kokani', brandMr: 'अस्सल कोकणी', category: 'पीठ (Flours)', nameMr: 'अस्सल कोकणी वडे पीठ', nameEn: 'Assal Kokani Vade Pith', keywordsEn: 'assal kokani vade wade pith flour', sizes: ['500gm'], unitType: 'gram_packs' },

  // ── Syrups (2 items) ───────────────────────────────────────────────────────
  { id: 'sy-1', brand: 'Syrups', brandMr: 'सरबत (Syrups)', category: 'सरबत (Syrups)', nameMr: 'आवळा सरबत', nameEn: 'Syrup Awala', keywordsEn: 'syrup awala amla sarbat', sizes: ['1 Ltr', '500ml'], unitType: 'flexible' },
  { id: 'sy-2', brand: 'Syrups', brandMr: 'सरबत (Syrups)', category: 'सरबत (Syrups)', nameMr: 'कोकम सरबत', nameEn: 'Syrup Kokum', keywordsEn: 'syrup kokum kokam sarbat', sizes: ['1 Ltr', '500ml'], unitType: 'flexible' },
];

/**
 * Merges seed products into an existing catalog list without creating
 * duplicates (matching on either product id or normalized Marathi name).
 */
export function mergeCatalogWithSeed(existingProducts = []) {
  const list = Array.isArray(existingProducts) ? [...existingProducts] : [];
  const seenIds = new Set(list.map((p) => p?.id).filter(Boolean));
  const seenNames = new Set(
    list
      .map((p) => (p?.nameMr || '').trim().toLowerCase())
      .filter(Boolean)
  );

  for (const seedItem of INITIAL_PRODUCTS) {
    const normName = seedItem.nameMr.trim().toLowerCase();
    if (!seenIds.has(seedItem.id) && !seenNames.has(normName)) {
      list.push(seedItem);
      seenIds.add(seedItem.id);
      seenNames.add(normName);
    }
  }

  return list;
}

/**
 * Normalizes a product's packConfigs map and merges default multi-brand products
 * with customer customizations stored in `sawai_catalog_overrides`.
 */
export function mergeCatalogWithOverrides(
  baseProducts = INITIAL_PRODUCTS,
  overrides = DEFAULT_CATALOG_OVERRIDES
) {
  const safeOverrides = {
    addedPacks: overrides?.addedPacks || {},
    customProducts: Array.isArray(overrides?.customProducts)
      ? overrides.customProducts
      : [],
    removedProductIds: Array.isArray(overrides?.removedProductIds)
      ? overrides.removedProductIds
      : [],
  };

  const removedSet = new Set(safeOverrides.removedProductIds);

  const buildPackData = (product) => {
    const rawSizes =
      Array.isArray(product.sizes) && product.sizes.length > 0
        ? product.sizes
        : ['Standard'];
    const extraPacks = Array.isArray(safeOverrides.addedPacks[product.id])
      ? safeOverrides.addedPacks[product.id]
      : [];

    const mergedSizes = [];
    const seenSizeKeys = new Set();
    const packConfigs = {};
    const customPackLabels = new Set();

    rawSizes.forEach((sz) => {
      const label = typeof sz === 'string' ? sz : sz?.label;
      if (!label) return;
      const key = label.trim().toLowerCase();
      if (seenSizeKeys.has(key)) return;
      seenSizeKeys.add(key);
      mergedSizes.push(label);
      const existingCfg = product.packConfigs?.[label];
      packConfigs[label] = buildPackConfig(
        label,
        existingCfg?.inputMode ?? (typeof sz === 'object' ? sz.inputMode : undefined),
        existingCfg?.grams ?? (typeof sz === 'object' ? sz.grams : undefined)
      );
    });

    extraPacks.forEach((pack) => {
      const label = typeof pack === 'string' ? pack : pack?.label;
      if (!label) return;
      const cleanLabel = label.trim();
      const key = cleanLabel.toLowerCase();
      customPackLabels.add(cleanLabel);
      if (seenSizeKeys.has(key)) {
        const existingLabel = mergedSizes.find(
          (s) => s.trim().toLowerCase() === key
        );
        if (existingLabel) {
          packConfigs[existingLabel] = buildPackConfig(
            existingLabel,
            typeof pack === 'object' ? pack.inputMode : undefined,
            typeof pack === 'object' ? pack.grams : undefined
          );
        }
        return;
      }
      seenSizeKeys.add(key);
      mergedSizes.push(cleanLabel);
      packConfigs[cleanLabel] = buildPackConfig(
        cleanLabel,
        typeof pack === 'object' ? pack.inputMode : undefined,
        typeof pack === 'object' ? pack.grams : undefined
      );
    });

    return {
      ...product,
      brand: product.brand || 'Sawai',
      brandMr: product.brandMr || (product.brand === 'Sawai' || !product.brand ? 'सवाई' : product.brand),
      sizes: mergedSizes,
      packConfigs,
      customPackLabels: Array.from(customPackLabels),
    };
  };

  const mergedList = [];
  const seenIds = new Set();

  for (const custom of safeOverrides.customProducts) {
    if (!custom || !custom.id || removedSet.has(custom.id)) continue;
    if (seenIds.has(custom.id)) continue;
    seenIds.add(custom.id);
    mergedList.push(buildPackData({ ...custom, isCustom: true }));
  }

  for (const base of baseProducts) {
    if (!base || !base.id || removedSet.has(base.id)) continue;
    if (seenIds.has(base.id)) continue;
    seenIds.add(base.id);
    mergedList.push(buildPackData(base));
  }

  return mergedList;
}

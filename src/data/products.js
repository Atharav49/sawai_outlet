export const CATALOG_SEED_VERSION = 3;

export const CATEGORIES = [
  'All',
  'सवाई प्रीमियम',
  'सवाई स्पेशल मसाले',
  'चटणी व वाटण',
  'लोणचे व पापड',
  'सोहम',
  'इतर ब्रँड्स',
  'Gift Boxes',
];

export const DEFAULT_SETTINGS = {
  outletName: 'ओम साई किराणा • सवाई आउटलेट',
  whatsappNumber: '918329094957',
};

export const INITIAL_PRODUCTS = [
  { id: 'sw-1', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'सवाई प्रीमियम चटपट मसाला', keywordsEn: 'sawai premium chatpat masala', sizes: ['500gm', '200gm'], unitType: 'gram_packs' },
  { id: 'sw-2', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'सवाई प्रीमियम कांदा लसूण मसाला', keywordsEn: 'sawai premium kanda lasun masala onion garlic', sizes: ['500gm', '200gm'], unitType: 'gram_packs' },
  { id: 'sw-3', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'सवाई प्रीमियम मिरची पावडर', keywordsEn: 'sawai premium mirchi powder chilli red', sizes: ['500gm', '200gm'], unitType: 'gram_packs' },
  { id: 'sw-4', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'सवाई प्रीमियम हळद पावडर', keywordsEn: 'sawai premium halad powder turmeric', sizes: ['500gm', '200gm'], unitType: 'gram_packs' },
  { id: 'sw-5', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'सवाई प्रीमियम गोडा मसाला', keywordsEn: 'sawai premium goda masala', sizes: ['500gm', '200gm'], unitType: 'gram_packs' },
  { id: 'sw-6', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'सवाई प्रीमियम धने पावडर', keywordsEn: 'sawai premium dhane powder coriander', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'sw-7', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'सवाई प्रीमियम काळा मसाला', keywordsEn: 'sawai premium kala masala black', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'sw-8', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'सवाई संडे स्पेशल गरम मसाला', keywordsEn: 'sawai sunday special garam masala', sizes: ['500gm', '200gm'], unitType: 'gram_packs' },
  { id: 'sw-9', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'जीरे पावडर', keywordsEn: 'jire jeera powder cumin', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sw-10', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'जीरे', keywordsEn: 'jire jeera whole cumin', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'sw-11', brand: 'सवाई', category: 'सवाई प्रीमियम', nameMr: 'मोहरी', keywordsEn: 'mohari rai mustard seeds', sizes: ['100gm'], unitType: 'gram_packs' },

  { id: 'sm-1', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी मिसळ मसाला', keywordsEn: 'sawai kolhapuri misal masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-2', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई पुणेरी मिसळ मसाला', keywordsEn: 'sawai puneri misal masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-3', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई नाशिक मिसळ मसाला', keywordsEn: 'sawai nashik misal masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-4', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी अख्खा मसूर मसाला', keywordsEn: 'sawai kolhapuri akkha masoor masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-5', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई व्हेज बिर्याणी मसाला', keywordsEn: 'sawai veg biryani masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-6', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई मुंबई पावभाजी मसाला', keywordsEn: 'sawai mumbai pavbhaji pav bhaji masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-7', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई खान्देशी शेवभाजी मसाला', keywordsEn: 'sawai khandeshi shevbhaji shev bhaji masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-8', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी भरली वांगी मसाला', keywordsEn: 'sawai kolhapuri bharli vangi brinjal masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-9', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई मालवणी फिश रस्सा मसाला', keywordsEn: 'sawai malvani fish rassa curry masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-10', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई मालवणी फिश फ्राय मसाला', keywordsEn: 'sawai malvani fish fry masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-11', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई मालवणी चिकन रस्सा मसाला', keywordsEn: 'sawai malvani chicken rassa masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-12', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई मुंबई कोळंबी रस्सा मसाला', keywordsEn: 'sawai mumbai kolambi prawns rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-13', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई धनगरी मटण कालवण मसाला', keywordsEn: 'sawai dhangari mutton kalvan masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-14', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई आगरी मटण रस्सा मसाला', keywordsEn: 'sawai agri mutton rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-15', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई सावजी मटण रस्सा मसाला', keywordsEn: 'sawai saoji mutton rassa masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-16', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई सावजी चिकन रस्सा मसाला', keywordsEn: 'sawai saoji chicken rassa masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-17', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई वर्हाडी मटण रस्सा', keywordsEn: 'sawai varhadi mutton rassa masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-18', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई वर्हाडी चिकन रस्सा मसाला', keywordsEn: 'sawai varhadi chicken rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-19', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई खान्देशी मटण रस्सा मसाला', keywordsEn: 'sawai khandeshi mutton rassa masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-20', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई खान्देशी चिकन रस्सा मसाला', keywordsEn: 'sawai khandeshi chicken rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-21', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी मटण रस्सा मसाला', keywordsEn: 'sawai kolhapuri mutton rassa masala', sizes: ['500gm', '200gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-22', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी चिकन रस्सा मसाला', keywordsEn: 'sawai kolhapuri chicken rassa masala', sizes: ['500gm', '200gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-23', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी मटण सुक्का मसाला', keywordsEn: 'sawai kolhapuri mutton sukka masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-24', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी चिकन सुक्का मसाला', keywordsEn: 'sawai kolhapuri chicken sukka masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-25', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी मटण बिर्याणी मसाला', keywordsEn: 'sawai kolhapuri mutton biryani masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-26', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी चिकन बिर्याणी मसाला', keywordsEn: 'sawai kolhapuri chicken biryani masala', sizes: ['500gm', '25gm'], unitType: 'gram_packs' },
  { id: 'sm-27', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी अंडा रस्सा मसाला', keywordsEn: 'sawai kolhapuri anda egg rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-28', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी पांढरा रस्सा मसाला', keywordsEn: 'sawai kolhapuri pandhra white rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },
  { id: 'sm-29', brand: 'सवाई', category: 'सवाई स्पेशल मसाले', nameMr: 'सवाई कोल्हापूरी तांबडा रस्सा मसाला', keywordsEn: 'sawai kolhapuri tambada tambda red rassa masala', sizes: ['25gm'], unitType: 'gram_packs' },

  { id: 'cw-1', brand: 'सवाई', category: 'चटणी व वाटण', nameMr: 'सवाई महाराष्ट्रीयन लाल वाटण', keywordsEn: 'sawai maharashtrian lal vatan red paste', sizes: ['50gm'], unitType: 'gram_packs' },
  { id: 'cw-2', brand: 'सवाई', category: 'चटणी व वाटण', nameMr: 'सवाई महाराष्ट्रीयन काळं वाटण', keywordsEn: 'sawai maharashtrian kala vatan black paste', sizes: ['50gm'], unitType: 'gram_packs' },
  { id: 'cw-3', brand: 'सवाई', category: 'चटणी व वाटण', nameMr: 'सवाई लसूण चटणी', keywordsEn: 'sawai lasun garlic chutney', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'cw-4', brand: 'सवाई', category: 'चटणी व वाटण', nameMr: 'सवाई शेंगदाणा चटणी', keywordsEn: 'sawai shengdana peanut groundnut chutney', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'cw-5', brand: 'सवाई', category: 'चटणी व वाटण', nameMr: 'सवाई कढीपत्ता चटणी', keywordsEn: 'sawai kadhipatta curry leaves chutney', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'cw-6', brand: 'सवाई', category: 'चटणी व वाटण', nameMr: 'सवाई कारळं चटणी', keywordsEn: 'sawai karala niger seed chutney', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'cw-7', brand: 'सवाई', category: 'चटणी व वाटण', nameMr: 'सवाई जवस चटणी', keywordsEn: 'sawai javas flaxseed chutney', sizes: ['100gm'], unitType: 'gram_packs' },
  { id: 'cw-8', brand: 'सवाई', category: 'चटणी व वाटण', nameMr: 'सवाई कोल्हापूरी ठेचा', keywordsEn: 'sawai kolhapuri thecha', sizes: ['100gm'], unitType: 'gram_packs' },

  { id: 'lp-1', brand: 'सवाई', category: 'लोणचे व पापड', nameMr: 'सवाई आंबा लोणचे', keywordsEn: 'sawai amba aamba mango lonche pickle', sizes: ['1Kg', '500gm', '350gm', '200gm'], unitType: 'gram_packs' },
  { id: 'lp-2', brand: 'सवाई', category: 'लोणचे व पापड', nameMr: 'सवाई गोड आंबा लोणचे', keywordsEn: 'sawai god amba sweet mango lonche pickle', sizes: ['500gm', '350gm', '200gm'], unitType: 'gram_packs' },
  { id: 'lp-3', brand: 'सवाई', category: 'लोणचे व पापड', nameMr: 'सवाई लिंबू लोणचे', keywordsEn: 'sawai limbu lemon lime lonche pickle', sizes: ['500gm', '350gm', '200gm'], unitType: 'gram_packs' },
  { id: 'lp-4', brand: 'सवाई', category: 'लोणचे व पापड', nameMr: 'सवाई गोड लिंबू लोणचे', keywordsEn: 'sawai god limbu sweet lemon lonche pickle', sizes: ['500gm', '350gm', '200gm'], unitType: 'gram_packs' },
  { id: 'lp-5', brand: 'सवाई', category: 'लोणचे व पापड', nameMr: 'सवाई मिरची लिंबू लोणचे', keywordsEn: 'sawai mirchi limbu chilli lemon lonche pickle', sizes: ['500gm', '350gm', '200gm'], unitType: 'gram_packs' },
  { id: 'lp-6', brand: 'सवाई', category: 'लोणचे व पापड', nameMr: 'सवाई हिरवी मिरची लोणचे', keywordsEn: 'sawai hirvi mirchi green chilli lonche pickle', sizes: ['200gm'], unitType: 'gram_packs' },
  { id: 'lp-7', brand: 'सवाई', category: 'लोणचे व पापड', nameMr: 'सवाई लसूण मिरची उडीद पापड', keywordsEn: 'sawai lasun mirchi udid papad garlic chilli', sizes: ['Standard'], unitType: 'flexible' },
  { id: 'lp-8', brand: 'सवाई', category: 'लोणचे व पापड', nameMr: 'सवाई काळीमीरी उडीद पापड', keywordsEn: 'sawai kalimiri kali miri black pepper udid papad', sizes: ['Standard'], unitType: 'flexible' },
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

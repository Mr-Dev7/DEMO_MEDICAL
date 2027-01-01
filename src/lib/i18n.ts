export type Locale = "en" | "hi";

const dictionary = {
  en: {
    brandSub: "Pharmacy Information Portal",
    demoBanner:
      "DEMONSTRATION DATA: Sample pharmacies, licence numbers, and pharmacist profiles shown here are fictional.",
    navHome: "Home",
    navMedicines: "Medicines",
    navPharmacist: "Pharmacist",
    navDetails: "Pharmacy Details",
    navPriceList: "Price List",
    navAbout: "About",
    navContact: "Contact",
    navAdmin: "Pharmacy Admin",
    heroTitle: "Transparent Pharmacy & Medicine Availability",
    heroSubtitle:
      "Verified store profile, drug licence details, registered pharmacist information, and publicly updated medicine stock availability.",
    searchPlaceholder: "Search by medicine name, generic name, or brand...",
    searchButton: "Search Stock",
    lastUpdated: "Last Stock Published",
    inStock: "In Stock",
    lowStock: "Low Stock",
    outOfStock: "Out of Stock",
    onOrder: "On Order",
    scanQr: "Scan to view pharmacy information",
    noOnlineSales:
      "Informational compliance portal only. Online medicine ordering and prescription uploads are not offered.",
    openingHours: "Opening Hours",
    licenceDetails: "Drug Licence Details",
    registeredPharmacist: "Registered Pharmacist",
    locationAndMap: "Location & Directions",
  },
  hi: {
    brandSub: "फार्मेसी सूचना पोर्टल",
    demoBanner:
      "डेमो डेटा: यहाँ दिखाई गई फार्मेसी, लाइसेंस नंबर और फार्मासिस्ट प्रोफ़ाइल केवल प्रदर्शन के लिए काल्पनिक हैं।",
    navHome: "होम",
    navMedicines: "दवाइयाँ",
    navPharmacist: "फार्मासिस्ट",
    navDetails: "फार्मेसी विवरण",
    navPriceList: "मूल्य सूची",
    navAbout: "हमारे बारे में",
    navContact: "संपर्क",
    navAdmin: "एडमिन लॉगिन",
    heroTitle: "पारदर्शी फार्मेसी एवं दवा उपलब्धता सूचना",
    heroSubtitle:
      "मेडिकल स्टोर का विवरण, ड्रग लाइसेंस जानकारी, पंजीकृत फार्मासिस्ट विवरण और सार्वजनिक रूप से अपडेट की गई दवा स्टॉक स्थिति।",
    searchPlaceholder: "दवा का नाम, जेनेरिक नाम या ब्रांड खोजें...",
    searchButton: "स्टॉक खोजें",
    lastUpdated: "अंतिम स्टॉक अपडेट",
    inStock: "उपलब्ध",
    lowStock: "सीमित स्टॉक",
    outOfStock: "उपलब्ध नहीं",
    onOrder: "ऑर्डर पर",
    scanQr: "फार्मेसी जानकारी देखने के लिए स्कैन करें",
    noOnlineSales:
      "यह केवल सूचना पोर्टल है। यहाँ ऑनलाइन दवा खरीद या प्रिस्क्रिप्शन अपलोड की सुविधा नहीं है।",
    openingHours: "खुलने का समय",
    licenceDetails: "ड्रग लाइसेंस विवरण",
    registeredPharmacist: "पंजीकृत फार्मासिस्ट",
    locationAndMap: "पता एवं मानचित्र",
  },
} as const;

export type DictionaryKey = keyof typeof dictionary.en;

export function t(locale: Locale, key: DictionaryKey): string {
  return dictionary[locale]?.[key] ?? dictionary.en[key];
}

export function normalizeLocale(value?: string | null): Locale {
  return value === "hi" ? "hi" : "en";
}

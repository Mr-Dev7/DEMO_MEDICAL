import { getDefaultPharmacySlug, getAppUrl } from "./env";
import { getPublicPharmacyBySlug, getPublicPriceDisclosures, queryPublicMedicines } from "./dal";
import type { PublicMedicineDTO } from "./inventory";

export interface ResolvedPublicSite {
  pharmacy: {
    id: string;
    slug: string;
    name: string;
    type: string;
    status: string;
    isDemo: boolean;
    priceDisclosureEnabled: boolean;
    lastPublishedAt: string | null;
    tagline: string;
    description: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    phone: string;
    email: string;
    openingHours: string;
    mapUrl: string;
    licenceHolder: string;
    licenceNumber: string;
    licenceType: string;
    licenceAuthority: string;
    licenceValidUntil: string;
    licenceStatus: string;
    pharmacist: {
      fullName: string;
      registrationNumber: string;
      registrationCouncil: string;
      registrationState: string;
      qualification: string;
      photoUrl: string;
      bio: string;
      verificationStatus: string;
    };
    qrTargetUrl: string;
  };
  medicines: PublicMedicineDTO[];
  categories: string[];
  priceDisclosures: Array<{
    id: string;
    manufacturerName: string;
    brandName: string;
    genericName: string;
    strength: string | null;
    packSize: string | null;
    ptr: string;
    ptc: string;
    effectiveDate: string;
    updatedAt: string;
  }>;
  source: "database" | "preview-fallback";
}

const PREVIEW_MEDICINES: PublicMedicineDTO[] = [
  { id: "m1", slug: "paracetamol-500mg-tablet", name: "Paracetamol 500mg Tablet", brandName: "PyroRelief 500", genericName: "Paracetamol", composition: "Paracetamol IP 500mg", categoryName: "Pain & Fever", manufacturerName: "VelanCare Labs (Demo)", dosageForm: "Tablet", strength: "500mg", packSize: "Strip of 15", availabilityStatus: "IN_STOCK", publicQuantity: 50, lastUpdatedAt: new Date().toISOString() },
  { id: "m2", slug: "ibuprofen-400mg-tablet", name: "Ibuprofen 400mg Tablet", brandName: "FlexiPain 400", genericName: "Ibuprofen", composition: "Ibuprofen IP 400mg", categoryName: "Pain & Fever", manufacturerName: "VelanCare Labs (Demo)", dosageForm: "Tablet", strength: "400mg", packSize: "Strip of 10", availabilityStatus: "LOW_STOCK", publicQuantity: 8, lastUpdatedAt: new Date().toISOString() },
  { id: "m3", slug: "amoxicillin-500mg-capsule", name: "Amoxicillin 500mg Capsule", brandName: "AmoShield 500", genericName: "Amoxicillin", composition: "Amoxicillin Trihydrate 500mg", categoryName: "Antibiotics", manufacturerName: "BharatHealth (Demo)", dosageForm: "Capsule", strength: "500mg", packSize: "Strip of 10", availabilityStatus: "IN_STOCK", publicQuantity: 45, lastUpdatedAt: new Date().toISOString() },
  { id: "m4", slug: "azithromycin-500mg-tablet", name: "Azithromycin 500mg Tablet", brandName: "AziClear 500", genericName: "Azithromycin", composition: "Azithromycin IP 500mg", categoryName: "Antibiotics", manufacturerName: "BharatHealth (Demo)", dosageForm: "Tablet", strength: "500mg", packSize: "Strip of 5", availabilityStatus: "OUT_OF_STOCK", publicQuantity: 0, lastUpdatedAt: new Date().toISOString() },
  { id: "m5", slug: "amlodipine-5mg-tablet", name: "Amlodipine 5mg Tablet", brandName: "CardioCalm 5", genericName: "Amlodipine Besylate", composition: "Amlodipine IP 5mg", categoryName: "Cardiac & BP", manufacturerName: "Gomti Pharma (Demo)", dosageForm: "Tablet", strength: "5mg", packSize: "Strip of 10", availabilityStatus: "IN_STOCK", publicQuantity: 50, lastUpdatedAt: new Date().toISOString() },
  { id: "m6", slug: "metformin-500mg-sr", name: "Metformin 500mg SR Tablet", brandName: "GlucoSafe 500 SR", genericName: "Metformin Hydrochloride", composition: "Metformin HCl IP 500mg", categoryName: "Diabetes Care", manufacturerName: "Narmada Remedies (Demo)", dosageForm: "Tablet", strength: "500mg", packSize: "Strip of 15", availabilityStatus: "IN_STOCK", publicQuantity: 50, lastUpdatedAt: new Date().toISOString() },
  { id: "m7", slug: "pantoprazole-40mg-tablet", name: "Pantoprazole 40mg Tablet", brandName: "PantoGuard 40", genericName: "Pantoprazole Sodium", composition: "Pantoprazole IP 40mg", categoryName: "Gastrointestinal", manufacturerName: "Surya Lifesciences (Demo)", dosageForm: "Tablet", strength: "40mg", packSize: "Strip of 15", availabilityStatus: "IN_STOCK", publicQuantity: 50, lastUpdatedAt: new Date().toISOString() },
  { id: "m8", slug: "cetirizine-10mg-tablet", name: "Cetirizine 10mg Tablet", brandName: "AllerFree 10", genericName: "Cetirizine Hydrochloride", composition: "Cetirizine HCl IP 10mg", categoryName: "Respiratory & Allergy", manufacturerName: "Shakti MedTech (Demo)", dosageForm: "Tablet", strength: "10mg", packSize: "Strip of 10", availabilityStatus: "IN_STOCK", publicQuantity: 50, lastUpdatedAt: new Date().toISOString() },
  { id: "m9", slug: "clotrimazole-1-cream", name: "Clotrimazole 1% Cream", brandName: "DermaCare 1%", genericName: "Clotrimazole", composition: "Clotrimazole IP 1% w/w", categoryName: "Dermatology", manufacturerName: "VelanCare Labs (Demo)", dosageForm: "Cream", strength: "1%", packSize: "15g Tube", availabilityStatus: "ON_ORDER", publicQuantity: 0, lastUpdatedAt: new Date().toISOString() },
];

export async function resolvePublicSite(slug?: string): Promise<ResolvedPublicSite> {
  const targetSlug = slug || getDefaultPharmacySlug();
  const appUrl = getAppUrl();
  const dbPharmacy = await getPublicPharmacyBySlug(targetSlug);

  if (dbPharmacy) {
    const [medResult, pdList] = await Promise.all([
      queryPublicMedicines({ pharmacyId: dbPharmacy.id, page: 1, pageSize: 50 }),
      dbPharmacy.priceDisclosureEnabled
        ? getPublicPriceDisclosures(dbPharmacy.id)
        : Promise.resolve([]),
    ]);
    const lic = dbPharmacy.licences[0];
    const ph = dbPharmacy.pharmacists[0];
    const prof = dbPharmacy.profile;

    return {
      source: "database",
      pharmacy: {
        id: dbPharmacy.id,
        slug: dbPharmacy.slug,
        name: dbPharmacy.name,
        type: dbPharmacy.type,
        status: dbPharmacy.status,
        isDemo: dbPharmacy.isDemo,
        priceDisclosureEnabled: dbPharmacy.priceDisclosureEnabled,
        lastPublishedAt: dbPharmacy.lastPublishedAt?.toISOString() ?? null,
        tagline: prof?.tagline || "Transparent medicine availability and verified pharmacy information.",
        description:
          prof?.description ||
          `${dbPharmacy.name} public compliance and medicine stock portal powered by PharmaWeb.`,
        address: prof
          ? [prof.addressLine1, prof.addressLine2, prof.city, prof.state, prof.postalCode]
              .filter(Boolean)
              .join(", ")
          : "Address not yet updated",
        city: prof?.city || "Uttar Pradesh",
        state: prof?.state || "Uttar Pradesh",
        postalCode: prof?.postalCode || "",
        phone: prof?.phone || "Not listed",
        email: prof?.email || "Not listed",
        openingHours: prof?.openingHours || "Contact pharmacy for hours",
        mapUrl: prof?.mapUrl || "",
        licenceHolder: prof?.licenceHolder || "Pending update",
        licenceNumber: lic?.licenceNumber || "Pending update",
        licenceType: lic?.licenceType || "Drug Licence",
        licenceAuthority: lic?.issuingAuthority || "State Licensing Authority",
        licenceValidUntil: lic?.validUntil?.toISOString() || "",
        licenceStatus: lic?.verificationStatus || "PENDING",
        pharmacist: {
          fullName: ph?.fullName || "Pending assignment",
          registrationNumber: ph?.registrationNumber || "Pending update",
          registrationCouncil: ph?.registrationCouncil || "State Pharmacy Council",
          registrationState: ph?.registrationState || "Uttar Pradesh",
          qualification: ph?.qualification || "Registered Pharmacist",
          photoUrl: ph?.photoUrl || "/images/pharmacist-placeholder.svg",
          bio: ph?.bio || "Registered pharmacist overseeing safe dispensing and stock verification.",
          verificationStatus: ph?.verificationStatus || "PENDING",
        },
        qrTargetUrl: dbPharmacy.qrCodes[0]?.targetUrl || `${appUrl}/p/${dbPharmacy.slug}`,
      },
      medicines: medResult.items,
      categories: Array.from(new Set(medResult.items.map((m) => m.categoryName).filter(Boolean) as string[])),
      priceDisclosures: pdList.map((d) => ({
        id: d.id,
        manufacturerName: d.manufacturerName,
        brandName: d.brandName,
        genericName: d.genericName,
        strength: d.strength,
        packSize: d.packSize,
        ptr: d.ptr.toString(),
        ptc: d.ptc.toString(),
        effectiveDate: d.effectiveDate.toISOString(),
        updatedAt: d.updatedAt.toISOString(),
      })),
    };
  }

  // Graceful preview fallback when MySQL is not running in local/offline build environments
  return {
    source: "preview-fallback",
    pharmacy: {
      id: "demo-preview",
      slug: targetSlug,
      name: "Shree Ganesh Medical Store",
      type: "RETAIL",
      status: "ACTIVE",
      isDemo: true,
      priceDisclosureEnabled: false,
      lastPublishedAt: new Date().toISOString(),
      tagline: "Transparent medicine availability and verified pharmacy information.",
      description:
        "Fictional demonstration pharmacy in Lucknow, Uttar Pradesh, showcasing PharmaWeb's public transparency, licence disclosure, and inventory portal.",
      address: "Shop 14, Gomti Nagar Market Complex, Near Patrakarpuram Crossing, Lucknow, Uttar Pradesh, 226010",
      city: "Lucknow",
      state: "Uttar Pradesh",
      postalCode: "226010",
      phone: "+91 522 000 0101",
      email: "contact@shreeganesh-demo.example",
      openingHours: "Mon - Sat: 08:30 AM - 09:30 PM | Sun: 10:00 AM - 06:00 PM",
      mapUrl: "https://maps.google.com/?q=Gomti+Nagar+Lucknow+Uttar+Pradesh",
      licenceHolder: "Ramesh Kumar Verma (Demo)",
      licenceNumber: "DEMO-UP-LKO-20B-00101",
      licenceType: "Form 20 / 21 (Retail Demo)",
      licenceAuthority: "Uttar Pradesh Licensing Authority (Demo Placeholder)",
      licenceValidUntil: "2030-12-31T00:00:00.000Z",
      licenceStatus: "VERIFIED",
      pharmacist: {
        fullName: "Anil Kumar Sharma (Demo)",
        registrationNumber: "DEMO-UPPC-10452",
        registrationCouncil: "UP State Pharmacy Council (Demo Placeholder)",
        registrationState: "Uttar Pradesh",
        qualification: "B.Pharm",
        photoUrl: "/images/pharmacist-placeholder.svg",
        bio: "Fictional registered pharmacist profile created for PharmaWeb platform demonstration.",
        verificationStatus: "VERIFIED",
      },
      qrTargetUrl: `${appUrl}/p/${targetSlug}`,
    },
    medicines: PREVIEW_MEDICINES,
    categories: Array.from(new Set(PREVIEW_MEDICINES.map((m) => m.categoryName).filter(Boolean) as string[])),
    priceDisclosures: [],
  };
}

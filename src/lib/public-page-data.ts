import { getDefaultPharmacySlug, getAppUrl } from "./env";
import { getPublicPharmacyBySlug, getPublicPriceDisclosures, queryPublicMedicines } from "./dal";
import { getDemoState, isDemoDataMode, toDemoPublicMedicineDTO } from "./demo-store";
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
  source: "database" | "demo-store";
}

export async function resolvePublicSite(slug?: string): Promise<ResolvedPublicSite> {
  const targetSlug = slug || getDefaultPharmacySlug();
  const appUrl = getAppUrl();

  if (isDemoDataMode()) {
    const state = getDemoState();
    const pharmacy =
      state.pharmacies.find((p) => p.slug === targetSlug) || state.pharmacies[0];
    const lic = state.licences.find((l) => l.pharmacyId === pharmacy.id && l.isPrimary) ||
      state.licences.find((l) => l.pharmacyId === pharmacy.id);
    const ph = state.pharmacists.find((x) => x.pharmacyId === pharmacy.id && x.isActive && x.isPrimary) ||
      state.pharmacists.find((x) => x.pharmacyId === pharmacy.id && x.isActive);
    const meds = state.inventory
      .filter((i) => i.pharmacyId === pharmacy.id && !i.isArchived && i.isPublicVisible)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(toDemoPublicMedicineDTO);
    const pd = pharmacy.priceDisclosureEnabled
      ? state.priceDisclosures
          .filter((d) => d.pharmacyId === pharmacy.id && d.isPublicVisible)
          .map((d) => ({
            id: d.id,
            manufacturerName: d.manufacturerName,
            brandName: d.brandName,
            genericName: d.genericName,
            strength: d.strength,
            packSize: d.packSize,
            ptr: d.ptr,
            ptc: d.ptc,
            effectiveDate: d.effectiveDate,
            updatedAt: d.updatedAt,
          }))
      : [];

    const prof = pharmacy.profile;
    return {
      source: "demo-store",
      pharmacy: {
        id: pharmacy.id,
        slug: pharmacy.slug,
        name: pharmacy.name,
        type: pharmacy.type,
        status: pharmacy.status,
        isDemo: true,
        priceDisclosureEnabled: pharmacy.priceDisclosureEnabled,
        lastPublishedAt: pharmacy.lastPublishedAt,
        tagline: prof.tagline,
        description: prof.description,
        address: [prof.addressLine1, prof.addressLine2, prof.city, prof.state, prof.postalCode]
          .filter(Boolean)
          .join(", "),
        city: prof.city,
        state: prof.state,
        postalCode: prof.postalCode,
        phone: prof.phone,
        email: prof.email,
        openingHours: prof.openingHours,
        mapUrl: prof.mapUrl || "",
        licenceHolder: prof.licenceHolder,
        licenceNumber: lic?.licenceNumber || "Pending update",
        licenceType: lic?.licenceType || "Drug Licence",
        licenceAuthority: lic?.issuingAuthority || "UP Licensing Authority (Demo)",
        licenceValidUntil: lic?.validUntil || "",
        licenceStatus: lic?.verificationStatus || "PENDING",
        pharmacist: {
          fullName: ph?.fullName || "Pending assignment",
          registrationNumber: ph?.registrationNumber || "Pending update",
          registrationCouncil: ph?.registrationCouncil || "UP State Pharmacy Council (Demo)",
          registrationState: ph?.registrationState || "Uttar Pradesh",
          qualification: ph?.qualification || "Registered Pharmacist",
          photoUrl: ph?.photoUrl || "/images/pharmacist-placeholder.svg",
          bio: ph?.bio || "Registered pharmacist overseeing safe dispensing and stock verification.",
          verificationStatus: ph?.verificationStatus || "PENDING",
        },
        qrTargetUrl: `${appUrl}/p/${pharmacy.slug}`,
      },
      medicines: meds,
      categories: Array.from(new Set(meds.map((m) => m.categoryName).filter(Boolean) as string[])),
      priceDisclosures: pd,
    };
  }

  const dbPharmacy = await getPublicPharmacyBySlug(targetSlug);
  if (!dbPharmacy) {
    throw new Error(`Pharmacy not found: ${targetSlug}`);
  }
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
      description: prof?.description || `${dbPharmacy.name} public compliance portal.`,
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

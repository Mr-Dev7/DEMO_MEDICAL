import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireTenantSession } from "@/lib/api-guard";
import { calculateProfileCompletion, evaluateExpiry, isLowStock } from "@/lib/inventory";
import { getDemoState, isDemoDataMode } from "@/lib/demo-store";

export async function GET(request: Request) {
  const guard = await requireTenantSession(request);
  if ("error" in guard) return guard.error;
  const { pharmacyId } = guard;

  if (isDemoDataMode()) {
    const state = getDemoState();
    const pharmacy = state.pharmacies.find((p) => p.id === pharmacyId);
    if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });

    const items = state.inventory.filter((i) => i.pharmacyId === pharmacyId && !i.isArchived);
    const primaryLicence = state.licences.find((l) => l.pharmacyId === pharmacyId && l.isPrimary) ?? null;
    const primaryPharmacist = state.pharmacists.find((ph) => ph.pharmacyId === pharmacyId && ph.isActive && ph.isPrimary) ?? null;

    const outOfStock = items.filter((i) => i.availabilityStatus === "OUT_OF_STOCK").length;
    const lowStockCount = items.filter(
      (i) => i.availabilityStatus === "LOW_STOCK" || isLowStock(i.internalQuantity, i.lowStockThreshold),
    ).length;

    const completion = calculateProfileCompletion({
      hasProfile: Boolean(pharmacy.profile),
      hasAddress: Boolean(pharmacy.profile.addressLine1 && pharmacy.profile.city),
      hasPhoneAndEmail: Boolean(pharmacy.profile.phone && pharmacy.profile.email),
      hasOpeningHours: Boolean(pharmacy.profile.openingHours),
      hasPrimaryLicence: Boolean(primaryLicence),
      hasPharmacist: Boolean(primaryPharmacist),
      hasPharmacistPhoto: Boolean(primaryPharmacist?.photoUrl),
      hasPublishedStock: Boolean(pharmacy.lastPublishedAt),
    });

    return NextResponse.json({
      mode: "demo",
      pharmacy: {
        id: pharmacy.id,
        name: pharmacy.name,
        slug: pharmacy.slug,
        type: pharmacy.type,
        status: pharmacy.status,
        isDemo: true,
        priceDisclosureEnabled: pharmacy.priceDisclosureEnabled,
        lastPublishedAt: pharmacy.lastPublishedAt,
      },
      metrics: {
        totalMedicines: items.length,
        publiclyAvailable: items.filter((i) => i.isPublicVisible && i.availabilityStatus === "IN_STOCK").length,
        outOfStock,
        lowStockCount,
        expiringSoonCount: items.filter((i) => evaluateExpiry(i.expiryDate).isExpiringSoon).length,
        expiredCount: items.filter((i) => evaluateExpiry(i.expiryDate).isExpired).length,
        licenceVerificationStatus: primaryLicence?.verificationStatus ?? "PENDING",
        pharmacistVerificationStatus: primaryPharmacist?.verificationStatus ?? "PENDING",
      },
      completion,
      statusBreakdown: [
        { name: "In Stock", value: items.filter((i) => i.availabilityStatus === "IN_STOCK").length },
        { name: "Low Stock", value: items.filter((i) => i.availabilityStatus === "LOW_STOCK").length },
        { name: "Out of Stock", value: outOfStock },
        { name: "On Order", value: items.filter((i) => i.availabilityStatus === "ON_ORDER").length },
      ],
      recentPublications: state.publications.filter((p) => p.pharmacyId === pharmacyId).slice(0, 5),
      recentActivity: state.auditLogs.filter((a) => a.pharmacyId === pharmacyId).slice(0, 8),
      notifications: state.notifications.filter((n) => n.pharmacyId === pharmacyId).slice(0, 6),
    });
  }

  const [pharmacy, items, recentLogs, notifications] = await Promise.all([
    prisma.pharmacy.findUnique({
      where: { id: pharmacyId },
      include: {
        profile: true,
        licences: { where: { isPrimary: true } },
        pharmacists: { where: { isActive: true, isPrimary: true } },
        publications: { orderBy: { publishedAt: "desc" }, take: 5 },
      },
    }),
    prisma.inventoryItem.findMany({
      where: { pharmacyId, medicine: { isArchived: false } },
      select: { availabilityStatus: true, internalQuantity: true, lowStockThreshold: true, isPublicVisible: true, expiryDate: true },
    }),
    prisma.auditLog.findMany({
      where: { pharmacyId },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, action: true, entityType: true, actorEmail: true, createdAt: true },
    }),
    prisma.notification.findMany({ where: { pharmacyId }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  if (!pharmacy) return NextResponse.json({ error: "Pharmacy not found." }, { status: 404 });
  const outOfStock = items.filter((i) => i.availabilityStatus === "OUT_OF_STOCK").length;
  const primaryLicence = pharmacy.licences[0] ?? null;
  const primaryPharmacist = pharmacy.pharmacists[0] ?? null;

  return NextResponse.json({
    pharmacy: {
      id: pharmacy.id,
      name: pharmacy.name,
      slug: pharmacy.slug,
      type: pharmacy.type,
      status: pharmacy.status,
      isDemo: pharmacy.isDemo,
      priceDisclosureEnabled: pharmacy.priceDisclosureEnabled,
      lastPublishedAt: pharmacy.lastPublishedAt,
    },
    metrics: {
      totalMedicines: items.length,
      publiclyAvailable: items.filter((i) => i.isPublicVisible && i.availabilityStatus === "IN_STOCK").length,
      outOfStock,
      lowStockCount: items.filter((i) => i.availabilityStatus === "LOW_STOCK" || isLowStock(i.internalQuantity, i.lowStockThreshold)).length,
      expiringSoonCount: items.filter((i) => evaluateExpiry(i.expiryDate).isExpiringSoon).length,
      expiredCount: items.filter((i) => evaluateExpiry(i.expiryDate).isExpired).length,
      licenceVerificationStatus: primaryLicence?.verificationStatus ?? "PENDING",
      pharmacistVerificationStatus: primaryPharmacist?.verificationStatus ?? "PENDING",
    },
    completion: calculateProfileCompletion({
      hasProfile: Boolean(pharmacy.profile),
      hasAddress: Boolean(pharmacy.profile?.addressLine1 && pharmacy.profile?.city),
      hasPhoneAndEmail: Boolean(pharmacy.profile?.phone && pharmacy.profile?.email),
      hasOpeningHours: Boolean(pharmacy.profile?.openingHours),
      hasPrimaryLicence: Boolean(primaryLicence),
      hasPharmacist: Boolean(primaryPharmacist),
      hasPharmacistPhoto: Boolean(primaryPharmacist?.photoUrl),
      hasPublishedStock: Boolean(pharmacy.lastPublishedAt),
    }),
    statusBreakdown: [
      { name: "In Stock", value: items.filter((i) => i.availabilityStatus === "IN_STOCK").length },
      { name: "Low Stock", value: items.filter((i) => i.availabilityStatus === "LOW_STOCK").length },
      { name: "Out of Stock", value: outOfStock },
      { name: "On Order", value: items.filter((i) => i.availabilityStatus === "ON_ORDER").length },
    ],
    recentPublications: pharmacy.publications,
    recentActivity: recentLogs,
    notifications,
  });
}

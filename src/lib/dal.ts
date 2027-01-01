import { prisma } from "./db";
import { toPublicMedicineDTO, type PublicMedicineDTO } from "./inventory";
import type { Prisma, StockAvailabilityStatus } from "@prisma/client";

/**
 * Centralized server-only Data Access Layer (DAL).
 * Strictly separates public allowlisted data from private tenant data.
 */

export async function getPublicPharmacyBySlug(slug: string) {
  try {
    return await prisma.pharmacy.findFirst({
      where: {
        slug,
        deletedAt: null,
        status: { in: ["ACTIVE", "PENDING_VERIFICATION"] },
      },
      select: {
        id: true,
        slug: true,
        name: true,
        type: true,
        status: true,
        brandPrimaryColor: true,
        brandAccentColor: true,
        templateKey: true,
        isDemo: true,
        priceDisclosureEnabled: true,
        lastPublishedAt: true,
        profile: {
          select: {
            tagline: true,
            description: true,
            addressLine1: true,
            addressLine2: true,
            city: true,
            district: true,
            state: true,
            postalCode: true,
            phone: true,
            alternatePhone: true,
            email: true,
            openingHours: true,
            mapUrl: true,
            logoUrl: true,
            licenceHolder: true,
          },
        },
        licences: {
          where: { isPrimary: true },
          select: {
            id: true,
            licenceNumber: true,
            licenceType: true,
            holderName: true,
            issuingAuthority: true,
            validFrom: true,
            validUntil: true,
            verificationStatus: true,
          },
        },
        pharmacists: {
          where: { isActive: true },
          orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
          select: {
            id: true,
            fullName: true,
            registrationNumber: true,
            registrationCouncil: true,
            registrationState: true,
            qualification: true,
            photoUrl: true,
            bio: true,
            verificationStatus: true,
            isPrimary: true,
          },
        },
        qrCodes: {
          select: {
            targetUrl: true,
            label: true,
          },
        },
      },
    });
  } catch {
    return null;
  }
}

export async function listPublicPharmacies() {
  try {
    return await prisma.pharmacy.findMany({
      where: {
        deletedAt: null,
        status: { in: ["ACTIVE", "PENDING_VERIFICATION"] },
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        type: true,
        status: true,
        isDemo: true,
        priceDisclosureEnabled: true,
        lastPublishedAt: true,
        profile: {
          select: {
            city: true,
            state: true,
            addressLine1: true,
            phone: true,
          },
        },
      },
    });
  } catch {
    return [];
  }
}

export interface PublicMedicineQuery {
  pharmacyId: string;
  q?: string;
  category?: string;
  availability?: StockAvailabilityStatus;
  page?: number;
  pageSize?: number;
}

export async function queryPublicMedicines(params: PublicMedicineQuery): Promise<{
  items: PublicMedicineDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: Array<{ name: string; slug: string }>;
}> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 12));

  const where: Prisma.InventoryItemWhereInput = {
    pharmacyId: params.pharmacyId,
    isPublicVisible: true,
    medicine: {
      isArchived: false,
      ...(params.category
        ? {
            category: { slug: params.category },
          }
        : {}),
      ...(params.q
        ? {
            OR: [
              { name: { contains: params.q } },
              { genericName: { contains: params.q } },
              { brandName: { contains: params.q } },
            ],
          }
        : {}),
    },
    ...(params.availability ? { availabilityStatus: params.availability } : {}),
  };

  try {
    const [records, total, categories] = await Promise.all([
      prisma.inventoryItem.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [{ medicine: { name: "asc" } }],
        select: {
          availabilityStatus: true,
          publicQuantity: true,
          lastUpdatedAt: true,
          medicine: {
            select: {
              id: true,
              slug: true,
              name: true,
              brandName: true,
              genericName: true,
              composition: true,
              dosageForm: true,
              strength: true,
              packSize: true,
              category: { select: { name: true } },
              manufacturer: { select: { name: true } },
            },
          },
        },
      }),
      prisma.inventoryItem.count({ where }),
      prisma.medicineCategory.findMany({
        orderBy: { sortOrder: "asc" },
        select: { name: true, slug: true },
      }),
    ]);

    return {
      items: records.map(toPublicMedicineDTO),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      categories,
    };
  } catch {
    return {
      items: [],
      total: 0,
      page,
      pageSize,
      totalPages: 1,
      categories: [],
    };
  }
}

export async function getPublicPriceDisclosures(pharmacyId: string) {
  try {
    return await prisma.priceDisclosure.findMany({
      where: {
        pharmacyId,
        isPublicVisible: true,
      },
      orderBy: [{ brandName: "asc" }],
      select: {
        id: true,
        manufacturerName: true,
        brandName: true,
        genericName: true,
        strength: true,
        packSize: true,
        ptr: true,
        ptc: true,
        effectiveDate: true,
        updatedAt: true,
      },
    });
  } catch {
    return [];
  }
}

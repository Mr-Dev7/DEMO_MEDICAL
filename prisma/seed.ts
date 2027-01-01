import { PrismaClient, PharmacyType, PharmacyStatus, VerificationStatus, StockAvailabilityStatus, PublicationStatus, NotificationType, UserRoleScope } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PERMISSIONS = [
  { code: "platform.manage", description: "Manage Velanture platform settings and tenants" },
  { code: "pharmacy.profile.write", description: "Edit pharmacy profile and details" },
  { code: "licence.write", description: "Manage drug licence records" },
  { code: "pharmacist.write", description: "Manage registered pharmacists" },
  { code: "inventory.read", description: "View private pharmacy inventory" },
  { code: "inventory.write", description: "Create, edit, import, and archive medicines" },
  { code: "stock.publish", description: "Publish public stock updates" },
  { code: "price_disclosure.write", description: "Manage hospital pharmacy PTR/PTC disclosures" },
  { code: "users.manage", description: "Manage tenant users" },
  { code: "audit.read", description: "View audit logs" },
  { code: "reports.read", description: "View and export reports" },
];

const CATEGORIES = [
  { name: "Pain & Fever", slug: "pain-fever", sortOrder: 1 },
  { name: "Antibiotics", slug: "antibiotics", sortOrder: 2 },
  { name: "Cardiac & BP", slug: "cardiac-bp", sortOrder: 3 },
  { name: "Diabetes Care", slug: "diabetes-care", sortOrder: 4 },
  { name: "Gastrointestinal", slug: "gastrointestinal", sortOrder: 5 },
  { name: "Respiratory & Allergy", slug: "respiratory-allergy", sortOrder: 6 },
  { name: "Vitamins & Nutrition", slug: "vitamins-nutrition", sortOrder: 7 },
  { name: "Dermatology", slug: "dermatology", sortOrder: 8 },
];

const MANUFACTURERS = [
  { name: "VelanCare Labs (Demo)", country: "India" },
  { name: "BharatHealth Formulations (Demo)", country: "India" },
  { name: "Narmada Remedies (Demo)", country: "India" },
  { name: "Gomti Pharma Pvt Ltd (Demo)", country: "India" },
  { name: "Shakti MedTech (Demo)", country: "India" },
  { name: "Surya Lifesciences (Demo)", country: "India" },
];

const SAMPLE_MEDICINES = [
  { name: "Paracetamol 500mg Tablet", brandName: "PyroRelief 500", genericName: "Paracetamol", composition: "Paracetamol IP 500mg", category: "pain-fever", form: "Tablet", strength: "500mg", packSize: "Strip of 15", qty: 120, cost: 18.5, mrp: 30.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Ibuprofen 400mg Tablet", brandName: "FlexiPain 400", genericName: "Ibuprofen", composition: "Ibuprofen IP 400mg", category: "pain-fever", form: "Tablet", strength: "400mg", packSize: "Strip of 10", qty: 8, cost: 22.0, mrp: 35.0, status: StockAvailabilityStatus.LOW_STOCK },
  { name: "Amoxicillin 500mg Capsule", brandName: "AmoShield 500", genericName: "Amoxicillin", composition: "Amoxicillin Trihydrate eq. to Amoxicillin 500mg", category: "antibiotics", form: "Capsule", strength: "500mg", packSize: "Strip of 10", qty: 45, cost: 52.0, mrp: 85.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Azithromycin 500mg Tablet", brandName: "AziClear 500", genericName: "Azithromycin", composition: "Azithromycin IP 500mg", category: "antibiotics", form: "Tablet", strength: "500mg", packSize: "Strip of 5", qty: 0, cost: 68.0, mrp: 112.0, status: StockAvailabilityStatus.OUT_OF_STOCK },
  { name: "Amlodipine 5mg Tablet", brandName: "CardioCalm 5", genericName: "Amlodipine Besylate", composition: "Amlodipine IP 5mg", category: "cardiac-bp", form: "Tablet", strength: "5mg", packSize: "Strip of 10", qty: 95, cost: 19.0, mrp: 38.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Telmisartan 40mg Tablet", brandName: "TelmiSure 40", genericName: "Telmisartan", composition: "Telmisartan IP 40mg", category: "cardiac-bp", form: "Tablet", strength: "40mg", packSize: "Strip of 10", qty: 6, cost: 48.0, mrp: 96.0, status: StockAvailabilityStatus.LOW_STOCK },
  { name: "Metformin 500mg SR Tablet", brandName: "GlucoSafe 500 SR", genericName: "Metformin Hydrochloride", composition: "Metformin HCl IP 500mg (Sustained Release)", category: "diabetes-care", form: "Tablet", strength: "500mg", packSize: "Strip of 15", qty: 140, cost: 24.0, mrp: 45.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Glimepiride 1mg Tablet", brandName: "GlycoNorm 1", genericName: "Glimepiride", composition: "Glimepiride IP 1mg", category: "diabetes-care", form: "Tablet", strength: "1mg", packSize: "Strip of 10", qty: 32, cost: 31.0, mrp: 62.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Pantoprazole 40mg Tablet", brandName: "PantoGuard 40", genericName: "Pantoprazole Sodium", composition: "Pantoprazole IP 40mg (Enteric Coated)", category: "gastrointestinal", form: "Tablet", strength: "40mg", packSize: "Strip of 15", qty: 110, cost: 42.0, mrp: 98.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "ORS Electrolyte Powder", brandName: "HydraLife ORS", genericName: "Oral Rehydration Salts", composition: "WHO Formula ORS", category: "gastrointestinal", form: "Sachet", strength: "21.8g", packSize: "Pack of 1 Sachet", qty: 80, cost: 14.0, mrp: 22.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Cetirizine 10mg Tablet", brandName: "AllerFree 10", genericName: "Cetirizine Hydrochloride", composition: "Cetirizine HCl IP 10mg", category: "respiratory-allergy", form: "Tablet", strength: "10mg", packSize: "Strip of 10", qty: 75, cost: 11.0, mrp: 22.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Montelukast + Levocetirizine", brandName: "BreatheEasy M", genericName: "Montelukast & Levocetirizine", composition: "Montelukast 10mg + Levocetirizine 5mg", category: "respiratory-allergy", form: "Tablet", strength: "10mg/5mg", packSize: "Strip of 10", qty: 5, cost: 72.0, mrp: 138.0, status: StockAvailabilityStatus.LOW_STOCK },
  { name: "Cholecalciferol 60000 IU", brandName: "SunVit D3", genericName: "Vitamin D3", composition: "Cholecalciferol IP 60,000 IU", category: "vitamins-nutrition", form: "Sachet", strength: "60000 IU", packSize: "Pack of 4", qty: 28, cost: 58.0, mrp: 120.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "B-Complex + Vitamin C Capsule", brandName: "VitaBoost Plus", genericName: "Vitamin B-Complex with C", composition: "Multivitamin B-Complex + Ascorbic Acid", category: "vitamins-nutrition", form: "Capsule", strength: "Standard", packSize: "Strip of 20", qty: 64, cost: 26.0, mrp: 48.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Clotrimazole 1% Cream", brandName: "DermaCare 1%", genericName: "Clotrimazole", composition: "Clotrimazole IP 1% w/w", category: "dermatology", form: "Cream", strength: "1%", packSize: "15g Tube", qty: 0, cost: 32.0, mrp: 58.0, status: StockAvailabilityStatus.ON_ORDER },
  { name: "Diclofenac Gel 30g", brandName: "JointEase Gel", genericName: "Diclofenac Diethylamine", composition: "Diclofenac Diethylamine 1.16% w/w", category: "pain-fever", form: "Gel", strength: "1.16%", packSize: "30g Tube", qty: 42, cost: 49.0, mrp: 95.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Cefixime 200mg Tablet", brandName: "CefiSure 200", genericName: "Cefixime", composition: "Cefixime Trihydrate IP 200mg", category: "antibiotics", form: "Tablet", strength: "200mg", packSize: "Strip of 10", qty: 18, cost: 74.0, mrp: 129.0, status: StockAvailabilityStatus.IN_STOCK },
  { name: "Omeprazole 20mg Capsule", brandName: "AcidCalm 20", genericName: "Omeprazole", composition: "Omeprazole IP 20mg", category: "gastrointestinal", form: "Capsule", strength: "20mg", packSize: "Strip of 15", qty: 66, cost: 28.0, mrp: 55.0, status: StockAvailabilityStatus.IN_STOCK },
];

async function main() {
  console.log("Seeding PharmaWeb demo database...");

  // 1. Permissions & Roles
  const permRecords = new Map<string, string>();
  for (const p of PERMISSIONS) {
    const rec = await prisma.permission.upsert({
      where: { code: p.code },
      update: { description: p.description },
      create: p,
    });
    permRecords.set(p.code, rec.id);
  }

  const roleDefs: Array<{ name: string; scope: UserRoleScope; description: string; perms: string[] }> = [
    {
      name: "SUPER_ADMIN",
      scope: UserRoleScope.PLATFORM,
      description: "Velanture platform super-administrator",
      perms: PERMISSIONS.map((p) => p.code),
    },
    {
      name: "PHARMACY_OWNER",
      scope: UserRoleScope.TENANT,
      description: "Pharmacy owner with full tenant management access",
      perms: [
        "pharmacy.profile.write",
        "licence.write",
        "pharmacist.write",
        "inventory.read",
        "inventory.write",
        "stock.publish",
        "price_disclosure.write",
        "users.manage",
        "audit.read",
        "reports.read",
      ],
    },
    {
      name: "PHARMACIST",
      scope: UserRoleScope.TENANT,
      description: "Registered pharmacist with inventory and stock publishing access",
      perms: ["inventory.read", "inventory.write", "stock.publish", "reports.read"],
    },
    {
      name: "PHARMACY_STAFF",
      scope: UserRoleScope.TENANT,
      description: "Pharmacy staff with inventory read/write access",
      perms: ["inventory.read", "inventory.write"],
    },
  ];

  const roleRecords = new Map<string, string>();
  for (const def of roleDefs) {
    const role = await prisma.role.upsert({
      where: { name: def.name },
      update: { description: def.description, scope: def.scope },
      create: { name: def.name, description: def.description, scope: def.scope },
    });
    roleRecords.set(def.name, role.id);

    for (const permCode of def.perms) {
      const permissionId = permRecords.get(permCode)!;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId } },
        update: {},
        create: { roleId: role.id, permissionId },
      });
    }
  }

  // 2. Categories & Manufacturers
  const catMap = new Map<string, string>();
  for (const c of CATEGORIES) {
    const rec = await prisma.medicineCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: c.sortOrder },
      create: c,
    });
    catMap.set(c.slug, rec.id);
  }

  const mfgIds: string[] = [];
  for (const m of MANUFACTURERS) {
    const rec = await prisma.manufacturer.upsert({
      where: { name: m.name },
      update: { country: m.country },
      create: m,
    });
    mfgIds.push(rec.id);
  }

  // 3. Super Admin Account (Demo)
  const superAdminPass = await bcrypt.hash("VelantureAdmin@2027", 12);
  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@velanture.example" },
    update: {},
    create: {
      email: "superadmin@velanture.example",
      passwordHash: superAdminPass,
      fullName: "Velanture Platform Admin (Demo)",
      isActive: true,
    },
  });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: superAdmin.id, roleId: roleRecords.get("SUPER_ADMIN")! } },
    update: {},
    create: { userId: superAdmin.id, roleId: roleRecords.get("SUPER_ADMIN")! },
  });

  // 4. Three Fictional UP Pharmacies
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  const pharmacies = [
    {
      slug: "shree-ganesh-medical-lucknow",
      name: "Velanture Demo Medical Store",
      type: PharmacyType.RETAIL,
      status: PharmacyStatus.ACTIVE,
      city: "Lucknow",
      district: "Lucknow",
      addressLine1: "Shop 14, Gomti Nagar Market Complex",
      addressLine2: "Near Patrakarpuram Crossing",
      postalCode: "226010",
      phone: "+91 522 000 0101",
      email: "contact@velanturedemo-medical.example",
      licenceHolder: "Ramesh Kumar Verma (Demo)",
      licenceNumber: "DEMO-UP-LKO-20B-00101",
      pharmacistName: "Anil Kumar Sharma (Demo)",
      pharmacistReg: "DEMO-UPPC-10452",
      qualification: "B.Pharm",
      priceDisclosureEnabled: false,
      ownerEmail: "owner.lucknow@pharmaweb.example",
      ownerName: "Ramesh Kumar Verma",
      brandPrimaryColor: "#047857",
      brandAccentColor: "#0f766e",
    },
    {
      slug: "arogya-care-hospital-varanasi",
      name: "Arogya Care Hospital Pharmacy",
      type: PharmacyType.HOSPITAL,
      status: PharmacyStatus.ACTIVE,
      city: "Varanasi",
      district: "Varanasi",
      addressLine1: "Ground Floor, Block B, Arogya Care Wing",
      addressLine2: "Sigra Main Road",
      postalCode: "221010",
      phone: "+91 542 000 0202",
      email: "pharmacy@arogyacare-demo.example",
      licenceHolder: "Dr. Meena Tiwari (Demo)",
      licenceNumber: "DEMO-UP-VNS-20H-00202",
      pharmacistName: "Priya Srivastava (Demo)",
      pharmacistReg: "DEMO-UPPC-20984",
      qualification: "M.Pharm (Hospital Pharmacy)",
      priceDisclosureEnabled: true,
      ownerEmail: "owner.varanasi@pharmaweb.example",
      ownerName: "Dr. Meena Tiwari",
      brandPrimaryColor: "#065f46",
      brandAccentColor: "#115e59",
    },
    {
      slug: "kisan-seva-pharma-kanpur",
      name: "Kisan Seva Pharma Hub",
      type: PharmacyType.RETAIL,
      status: PharmacyStatus.PENDING_VERIFICATION,
      city: "Kanpur",
      district: "Kanpur Nagar",
      addressLine1: "42/8 Swaroop Nagar Avenue",
      addressLine2: "Opposite District Park",
      postalCode: "208002",
      phone: "+91 512 000 0303",
      email: "info@kisanseva-demo.example",
      licenceHolder: "Suresh Chandra Gupta (Demo)",
      licenceNumber: "DEMO-UP-KNP-20B-00303",
      pharmacistName: "Vivek Mishra (Demo)",
      pharmacistReg: "DEMO-UPPC-31876",
      qualification: "D.Pharm",
      priceDisclosureEnabled: false,
      ownerEmail: "owner.kanpur@pharmaweb.example",
      ownerName: "Suresh Chandra Gupta",
      brandPrimaryColor: "#047857",
      brandAccentColor: "#0d9488",
    },
  ];

  const ownerPass = await bcrypt.hash("DemoPharmacy@2027", 12);

  for (const p of pharmacies) {
    const pharmacy = await prisma.pharmacy.upsert({
      where: { slug: p.slug },
      update: { name: p.name, status: p.status, priceDisclosureEnabled: p.priceDisclosureEnabled },
      create: {
        slug: p.slug,
        name: p.name,
        type: p.type,
        status: p.status,
        isDemo: true,
        priceDisclosureEnabled: p.priceDisclosureEnabled,
        brandPrimaryColor: p.brandPrimaryColor,
        brandAccentColor: p.brandAccentColor,
        lastPublishedAt: new Date(),
      },
    });

    await prisma.pharmacyProfile.upsert({
      where: { pharmacyId: pharmacy.id },
      update: {},
      create: {
        pharmacyId: pharmacy.id,
        tagline: "Transparent medicine availability and verified pharmacy information.",
        description: `${p.name} is a fictional demonstration pharmacy in ${p.city}, Uttar Pradesh, showcasing PharmaWeb's public compliance and inventory transparency platform.`,
        addressLine1: p.addressLine1,
        addressLine2: p.addressLine2,
        city: p.city,
        district: p.district,
        state: "Uttar Pradesh",
        postalCode: p.postalCode,
        phone: p.phone,
        email: p.email,
        openingHours: "Mon - Sat: 08:30 AM - 09:30 PM | Sun: 10:00 AM - 06:00 PM",
        mapUrl: `https://maps.google.com/?q=${encodeURIComponent(`${p.addressLine1}, ${p.city}, Uttar Pradesh`)}`,
        licenceHolder: p.licenceHolder,
      },
    });

    await prisma.pharmacyBranch.upsert({
      where: { pharmacyId_code: { pharmacyId: pharmacy.id, code: "MAIN" } },
      update: {},
      create: {
        pharmacyId: pharmacy.id,
        code: "MAIN",
        name: `${p.name} - Main Branch`,
        addressLine1: p.addressLine1,
        addressLine2: p.addressLine2,
        city: p.city,
        postalCode: p.postalCode,
        phone: p.phone,
        isPrimary: true,
      },
    });

    await prisma.drugLicence.upsert({
      where: { pharmacyId_licenceNumber: { pharmacyId: pharmacy.id, licenceNumber: p.licenceNumber } },
      update: {},
      create: {
        pharmacyId: pharmacy.id,
        licenceNumber: p.licenceNumber,
        licenceType: p.type === PharmacyType.HOSPITAL ? "Form 20 / 21 (Hospital Demo)" : "Form 20 / 21 (Retail Demo)",
        holderName: p.licenceHolder,
        issuingAuthority: "Uttar Pradesh Licensing Authority (Demo Placeholder)",
        validFrom: new Date("2025-01-01"),
        validUntil: new Date("2030-12-31"),
        verificationStatus:
          p.status === PharmacyStatus.ACTIVE ? VerificationStatus.VERIFIED : VerificationStatus.PENDING,
        isPrimary: true,
      },
    });

    await prisma.pharmacist.upsert({
      where: { pharmacyId_registrationNumber: { pharmacyId: pharmacy.id, registrationNumber: p.pharmacistReg } },
      update: {},
      create: {
        pharmacyId: pharmacy.id,
        fullName: p.pharmacistName,
        registrationNumber: p.pharmacistReg,
        registrationCouncil: "UP State Pharmacy Council (Demo Placeholder)",
        registrationState: "Uttar Pradesh",
        qualification: p.qualification,
        photoUrl: "/images/pharmacist-placeholder.svg",
        bio: "Fictional registered pharmacist profile created for PharmaWeb platform demonstration.",
        verificationStatus:
          p.status === PharmacyStatus.ACTIVE ? VerificationStatus.VERIFIED : VerificationStatus.PENDING,
        isActive: true,
        isPrimary: true,
      },
    });

    const owner = await prisma.user.upsert({
      where: { email: p.ownerEmail },
      update: {},
      create: {
        pharmacyId: pharmacy.id,
        email: p.ownerEmail,
        passwordHash: ownerPass,
        fullName: p.ownerName,
        isActive: true,
      },
    });
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: owner.id, roleId: roleRecords.get("PHARMACY_OWNER")! } },
      update: {},
      create: { userId: owner.id, roleId: roleRecords.get("PHARMACY_OWNER")! },
    });

    await prisma.qRCode.upsert({
      where: { pharmacyId: pharmacy.id },
      update: { targetUrl: `${appUrl}/p/${p.slug}` },
      create: {
        pharmacyId: pharmacy.id,
        targetUrl: `${appUrl}/p/${p.slug}`,
        label: "Scan to view pharmacy information",
      },
    });

    // Seed medicines & private inventory
    const pubItemsData: Array<{
      medicineId: string;
      medicineName: string;
      brandName: string;
      genericName: string;
      categoryName: string;
      dosageForm: string;
      strength: string;
      packSize: string;
      availabilityStatus: StockAvailabilityStatus;
      publicQuantity: number | null;
    }> = [];

    for (let i = 0; i < SAMPLE_MEDICINES.length; i++) {
      const m = SAMPLE_MEDICINES[i];
      const medSlug = m.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const med = await prisma.medicine.upsert({
        where: { pharmacyId_slug: { pharmacyId: pharmacy.id, slug: medSlug } },
        update: {},
        create: {
          pharmacyId: pharmacy.id,
          categoryId: catMap.get(m.category) ?? null,
          manufacturerId: mfgIds[i % mfgIds.length],
          slug: medSlug,
          name: m.name,
          brandName: m.brandName,
          genericName: m.genericName,
          composition: m.composition,
          dosageForm: m.form,
          strength: m.strength,
          packSize: m.packSize,
        },
      });

      const existingInv = await prisma.inventoryItem.findFirst({
        where: { pharmacyId: pharmacy.id, medicineId: med.id },
      });
      if (!existingInv) {
        await prisma.inventoryItem.create({
          data: {
            pharmacyId: pharmacy.id,
            medicineId: med.id,
            batchNumber: `DEMO-B${100 + i}`,
            expiryDate: new Date(Date.now() + (i === 1 ? 45 : 365 + i * 20) * 86400000),
            internalQuantity: m.qty,
            lowStockThreshold: 10,
            purchaseCost: m.cost.toFixed(2),
            mrp: m.mrp.toFixed(2),
            availabilityStatus: m.status,
            publicQuantity: m.qty > 0 ? Math.min(m.qty, 50) : 0,
            isPublicVisible: true,
          },
        });
      }

      pubItemsData.push({
        medicineId: med.id,
        medicineName: m.name,
        brandName: m.brandName,
        genericName: m.genericName,
        categoryName: CATEGORIES.find((c) => c.slug === m.category)?.name ?? "General",
        dosageForm: m.form,
        strength: m.strength,
        packSize: m.packSize,
        availabilityStatus: m.status,
        publicQuantity: m.qty > 0 ? Math.min(m.qty, 50) : 0,
      });
    }

    const existingPub = await prisma.stockPublication.findFirst({
      where: { pharmacyId: pharmacy.id },
    });
    if (!existingPub) {
      await prisma.stockPublication.create({
        data: {
          pharmacyId: pharmacy.id,
          publishedById: owner.id,
          status: PublicationStatus.PUBLISHED,
          summary: "Initial demonstration stock publication.",
          totalItems: pubItemsData.length,
          inStockCount: pubItemsData.filter((x) => x.availabilityStatus === "IN_STOCK").length,
          lowStockCount: pubItemsData.filter((x) => x.availabilityStatus === "LOW_STOCK").length,
          outStockCount: pubItemsData.filter((x) => x.availabilityStatus === "OUT_OF_STOCK").length,
          publishedAt: new Date(),
          items: { create: pubItemsData },
        },
      });
    }

    // Conditional PTR/PTC Price Disclosures for Hospital Pharmacy
    if (p.priceDisclosureEnabled) {
      const existingPd = await prisma.priceDisclosure.count({ where: { pharmacyId: pharmacy.id } });
      if (existingPd === 0) {
        await prisma.priceDisclosure.createMany({
          data: SAMPLE_MEDICINES.slice(0, 8).map((m, idx) => ({
            pharmacyId: pharmacy.id,
            manufacturerName: MANUFACTURERS[idx % MANUFACTURERS.length].name,
            brandName: m.brandName,
            genericName: m.genericName,
            strength: m.strength,
            packSize: m.packSize,
            ptr: m.cost.toFixed(2),
            ptc: m.mrp.toFixed(2),
            effectiveDate: new Date("2026-12-01"),
            isPublicVisible: true,
          })),
        });
      }
    }

    const existingNotif = await prisma.notification.count({ where: { pharmacyId: pharmacy.id } });
    if (existingNotif === 0) {
      await prisma.notification.createMany({
        data: [
          {
            pharmacyId: pharmacy.id,
            type: NotificationType.STOCK_UPDATE_REMINDER,
            title: "Weekly Stock Review Reminder",
            message: "Please review and publish updated stock availability if inventory has changed.",
          },
          {
            pharmacyId: pharmacy.id,
            type: NotificationType.EXPIRY_ALERT,
            title: "Upcoming Expiry Alert",
            message: "1 internal batch (FlexiPain 400) is within the 90-day expiry window.",
          },
        ],
      });
    }

    await prisma.auditLog.create({
      data: {
        pharmacyId: pharmacy.id,
        userId: owner.id,
        actorEmail: owner.email,
        action: "SEED_INITIALIZED",
        entityType: "PHARMACY",
        entityId: pharmacy.id,
        metadata: { demo: true, city: p.city },
      },
    });
  }

  console.log("PharmaWeb seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

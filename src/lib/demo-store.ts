import crypto from "crypto";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import type { AppRole, AuthenticatedSession } from "./auth";
import type { PublicMedicineDTO } from "./inventory";
import { slugify } from "./utils";
import type { StockAvailabilityStatus } from "@prisma/client";

/**
 * DEMO MODE DATA LAYER (Replaceable with Prisma / MySQL 8+ when DATABASE_URL is configured).
 * Persists demo state to storage/demo-state.json (gitignored) so Public, Pharmacy Admin,
 * and Velanture Super-Admin share consistent real-time mutations without a live database.
 */

export function isDemoDataMode(): boolean {
  if (process.env.DEMO_MODE === "true") return true;
  if (process.env.DEMO_MODE === "false") return false;
  return !process.env.DATABASE_URL;
}

export interface DemoPharmacy {
  id: string;
  slug: string;
  name: string;
  type: "RETAIL" | "HOSPITAL" | "WHOLESALE";
  status: "ACTIVE" | "INACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED";
  templateKey: string;
  brandPrimaryColor: string;
  brandAccentColor: string;
  isDemo: boolean;
  priceDisclosureEnabled: boolean;
  weeklyReminderEnabled: boolean;
  reminderDayOfWeek: number;
  lastPublishedAt: string | null;
  createdAt: string;
  profile: {
    tagline: string;
    description: string;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    district: string | null;
    state: string;
    postalCode: string;
    phone: string;
    alternatePhone: string | null;
    email: string;
    openingHours: string;
    mapUrl: string | null;
    licenceHolder: string;
  };
}

export interface DemoLicence {
  id: string;
  pharmacyId: string;
  licenceNumber: string;
  licenceType: string;
  holderName: string;
  issuingAuthority: string;
  validFrom: string;
  validUntil: string;
  verificationStatus: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED" | "EXPIRED";
  isPrimary: boolean;
  notes: string | null;
}

export interface DemoPharmacist {
  id: string;
  pharmacyId: string;
  fullName: string;
  registrationNumber: string;
  registrationCouncil: string;
  registrationState: string;
  qualification: string | null;
  photoUrl: string | null;
  bio: string | null;
  verificationStatus: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "REJECTED" | "EXPIRED";
  isActive: boolean;
  isPrimary: boolean;
}

export interface DemoInventoryItem {
  id: string;
  pharmacyId: string;
  slug: string;
  name: string;
  brandName: string;
  genericName: string;
  composition: string | null;
  categoryName: string | null;
  manufacturerName: string | null;
  dosageForm: string | null;
  strength: string | null;
  packSize: string | null;
  // Private fields — NEVER returned to public endpoints
  batchNumber: string | null;
  expiryDate: string | null;
  internalQuantity: number;
  lowStockThreshold: number;
  purchaseCost: string | null;
  mrp: string | null;
  // Public disclosure fields
  availabilityStatus: StockAvailabilityStatus;
  publicQuantity: number | null;
  isPublicVisible: boolean;
  isArchived: boolean;
  notes: string | null;
  lastUpdatedAt: string;
}

export interface DemoPublication {
  id: string;
  pharmacyId: string;
  publishedById: string | null;
  publishedByName: string;
  publishedByEmail: string;
  status: "PUBLISHED";
  summary: string;
  totalItems: number;
  inStockCount: number;
  lowStockCount: number;
  outStockCount: number;
  publishedAt: string;
}

export interface DemoPriceDisclosure {
  id: string;
  pharmacyId: string;
  manufacturerName: string;
  brandName: string;
  genericName: string;
  strength: string | null;
  packSize: string | null;
  ptr: string;
  ptc: string;
  effectiveDate: string;
  isPublicVisible: boolean;
  updatedAt: string;
}

export interface DemoUser {
  id: string;
  pharmacyId: string | null;
  email: string;
  fullName: string;
  phone: string | null;
  passwordHash: string;
  roles: AppRole[];
  isActive: boolean;
  lastLoginAt: string | null;
  failedAttempts: number;
  lockedUntil: string | null;
  createdAt: string;
}

export interface DemoSession {
  id: string;
  userId: string;
  tokenHash: string;
  ipAddress: string;
  userAgent: string | null;
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
}

export interface DemoNotification {
  id: string;
  pharmacyId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DemoAuditLog {
  id: string;
  pharmacyId: string | null;
  userId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface DemoState {
  version: number;
  pharmacies: DemoPharmacy[];
  licences: DemoLicence[];
  pharmacists: DemoPharmacist[];
  inventory: DemoInventoryItem[];
  publications: DemoPublication[];
  priceDisclosures: DemoPriceDisclosure[];
  users: DemoUser[];
  sessions: DemoSession[];
  notifications: DemoNotification[];
  auditLogs: DemoAuditLog[];
  settings: Array<{ id: string; key: string; value: unknown; description?: string; updatedAt: string }>;
}

const ROLE_PERMISSIONS: Record<AppRole, string[]> = {
  SUPER_ADMIN: [
    "platform.manage",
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
  PHARMACY_OWNER: [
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
  PHARMACIST: ["inventory.read", "inventory.write", "stock.publish", "reports.read"],
  PHARMACY_STAFF: ["inventory.read", "inventory.write"],
};

const SAMPLE_MEDICINES: Array<{
  name: string;
  brandName: string;
  genericName: string;
  composition: string;
  category: string;
  form: string;
  strength: string;
  packSize: string;
  qty: number;
  cost: number;
  mrp: number;
  status: StockAvailabilityStatus;
  daysToExpiry: number;
}> = [
  { name: "Paracetamol 500mg Tablet", brandName: "PyroRelief 500", genericName: "Paracetamol", composition: "Paracetamol IP 500mg", category: "Pain & Fever", form: "Tablet", strength: "500mg", packSize: "Strip of 15", qty: 120, cost: 18.5, mrp: 30.0, status: "IN_STOCK", daysToExpiry: 420 },
  { name: "Ibuprofen 400mg Tablet", brandName: "FlexiPain 400", genericName: "Ibuprofen", composition: "Ibuprofen IP 400mg", category: "Pain & Fever", form: "Tablet", strength: "400mg", packSize: "Strip of 10", qty: 8, cost: 22.0, mrp: 35.0, status: "LOW_STOCK", daysToExpiry: 42 },
  { name: "Amoxicillin 500mg Capsule", brandName: "AmoShield 500", genericName: "Amoxicillin", composition: "Amoxicillin Trihydrate 500mg", category: "Antibiotics", form: "Capsule", strength: "500mg", packSize: "Strip of 10", qty: 45, cost: 52.0, mrp: 85.0, status: "IN_STOCK", daysToExpiry: 380 },
  { name: "Azithromycin 500mg Tablet", brandName: "AziClear 500", genericName: "Azithromycin", composition: "Azithromycin IP 500mg", category: "Antibiotics", form: "Tablet", strength: "500mg", packSize: "Strip of 5", qty: 0, cost: 68.0, mrp: 112.0, status: "OUT_OF_STOCK", daysToExpiry: 260 },
  { name: "Amlodipine 5mg Tablet", brandName: "CardioCalm 5", genericName: "Amlodipine Besylate", composition: "Amlodipine IP 5mg", category: "Cardiac & BP", form: "Tablet", strength: "5mg", packSize: "Strip of 10", qty: 95, cost: 19.0, mrp: 38.0, status: "IN_STOCK", daysToExpiry: 500 },
  { name: "Telmisartan 40mg Tablet", brandName: "TelmiSure 40", genericName: "Telmisartan", composition: "Telmisartan IP 40mg", category: "Cardiac & BP", form: "Tablet", strength: "40mg", packSize: "Strip of 10", qty: 6, cost: 48.0, mrp: 96.0, status: "LOW_STOCK", daysToExpiry: 65 },
  { name: "Metformin 500mg SR Tablet", brandName: "GlucoSafe 500 SR", genericName: "Metformin Hydrochloride", composition: "Metformin HCl IP 500mg", category: "Diabetes Care", form: "Tablet", strength: "500mg", packSize: "Strip of 15", qty: 140, cost: 24.0, mrp: 45.0, status: "IN_STOCK", daysToExpiry: 460 },
  { name: "Glimepiride 1mg Tablet", brandName: "GlycoNorm 1", genericName: "Glimepiride", composition: "Glimepiride IP 1mg", category: "Diabetes Care", form: "Tablet", strength: "1mg", packSize: "Strip of 10", qty: 32, cost: 31.0, mrp: 62.0, status: "IN_STOCK", daysToExpiry: 390 },
  { name: "Pantoprazole 40mg Tablet", brandName: "PantoGuard 40", genericName: "Pantoprazole Sodium", composition: "Pantoprazole IP 40mg", category: "Gastrointestinal", form: "Tablet", strength: "40mg", packSize: "Strip of 15", qty: 110, cost: 42.0, mrp: 98.0, status: "IN_STOCK", daysToExpiry: 320 },
  { name: "ORS Electrolyte Powder", brandName: "HydraLife ORS", genericName: "Oral Rehydration Salts", composition: "WHO Formula ORS", category: "Gastrointestinal", form: "Sachet", strength: "21.8g", packSize: "1 Sachet", qty: 80, cost: 14.0, mrp: 22.0, status: "IN_STOCK", daysToExpiry: 540 },
  { name: "Cetirizine 10mg Tablet", brandName: "AllerFree 10", genericName: "Cetirizine Hydrochloride", composition: "Cetirizine HCl IP 10mg", category: "Respiratory & Allergy", form: "Tablet", strength: "10mg", packSize: "Strip of 10", qty: 75, cost: 11.0, mrp: 22.0, status: "IN_STOCK", daysToExpiry: 410 },
  { name: "Montelukast + Levocetirizine", brandName: "BreatheEasy M", genericName: "Montelukast & Levocetirizine", composition: "Montelukast 10mg + Levocetirizine 5mg", category: "Respiratory & Allergy", form: "Tablet", strength: "10mg/5mg", packSize: "Strip of 10", qty: 5, cost: 72.0, mrp: 138.0, status: "LOW_STOCK", daysToExpiry: 280 },
  { name: "Cholecalciferol 60000 IU", brandName: "SunVit D3", genericName: "Vitamin D3", composition: "Cholecalciferol IP 60,000 IU", category: "Vitamins & Nutrition", form: "Sachet", strength: "60000 IU", packSize: "Pack of 4", qty: 28, cost: 58.0, mrp: 120.0, status: "IN_STOCK", daysToExpiry: 370 },
  { name: "Clotrimazole 1% Cream", brandName: "DermaCare 1%", genericName: "Clotrimazole", composition: "Clotrimazole IP 1% w/w", category: "Dermatology", form: "Cream", strength: "1%", packSize: "15g Tube", qty: 0, cost: 32.0, mrp: 58.0, status: "ON_ORDER", daysToExpiry: 400 },
  { name: "Diclofenac Gel 30g", brandName: "JointEase Gel", genericName: "Diclofenac Diethylamine", composition: "Diclofenac Diethylamine 1.16%", category: "Pain & Fever", form: "Gel", strength: "1.16%", packSize: "30g Tube", qty: 42, cost: 49.0, mrp: 95.0, status: "IN_STOCK", daysToExpiry: 350 },
];

const MANUFACTURERS = [
  "VelanCare Labs (Demo)",
  "BharatHealth Formulations (Demo)",
  "Gomti Pharma Pvt Ltd (Demo)",
  "Narmada Remedies (Demo)",
  "Surya Lifesciences (Demo)",
];

function getStateFilePath(): string {
  return path.resolve(process.cwd(), "storage", "demo-state.json");
}

function buildInitialDemoState(): DemoState {
  const now = new Date();
  const nowIso = now.toISOString();

  // Fixed deterministic password hashes for fast initialization (demo credentials only)
  const ownerHash = bcrypt.hashSync("DemoPharmacy@2027", 10);
  const superAdminHash = bcrypt.hashSync("VelantureAdmin@2027", 10);

  const p1Id = "11111111-1111-4111-8111-111111111101";
  const p2Id = "22222222-2222-4222-8222-222222222202";
  const p3Id = "33333333-3333-4333-8333-333333333303";

  const pharmacies: DemoPharmacy[] = [
    {
      id: p1Id,
      slug: "shree-ganesh-medical-lucknow",
      name: "Velanture Demo Medical Store",
      type: "RETAIL",
      status: "ACTIVE",
      templateKey: "emerald-classic",
      brandPrimaryColor: "#047857",
      brandAccentColor: "#0f766e",
      isDemo: true,
      priceDisclosureEnabled: false,
      weeklyReminderEnabled: true,
      reminderDayOfWeek: 1,
      lastPublishedAt: nowIso,
      createdAt: nowIso,
      profile: {
        tagline: "Transparent medicine availability and verified pharmacy information.",
        description: "Fictional retail demonstration pharmacy in Lucknow, Uttar Pradesh showcasing PharmaWeb's public transparency portal.",
        addressLine1: "Shop 14, Gomti Nagar Market Complex",
        addressLine2: "Near Patrakarpuram Crossing",
        city: "Lucknow",
        district: "Lucknow",
        state: "Uttar Pradesh",
        postalCode: "226010",
        phone: "+91 522 000 0101",
        alternatePhone: null,
        email: "contact@velanturedemo-medical.example",
        openingHours: "Mon - Sat: 08:30 AM - 09:30 PM | Sun: 10:00 AM - 06:00 PM",
        mapUrl: "https://maps.google.com/?q=Gomti+Nagar+Lucknow+Uttar+Pradesh",
        licenceHolder: "Ramesh Kumar Verma (Demo)",
      },
    },
    {
      id: p2Id,
      slug: "arogya-care-hospital-varanasi",
      name: "Arogya Care Hospital Pharmacy",
      type: "HOSPITAL",
      status: "ACTIVE",
      templateKey: "clinical-white",
      brandPrimaryColor: "#065f46",
      brandAccentColor: "#115e59",
      isDemo: true,
      priceDisclosureEnabled: true,
      weeklyReminderEnabled: true,
      reminderDayOfWeek: 1,
      lastPublishedAt: nowIso,
      createdAt: nowIso,
      profile: {
        tagline: "Hospital pharmacy transparency with optional PTR/PTC price disclosures.",
        description: "Fictional hospital pharmacy in Varanasi, Uttar Pradesh demonstrating the conditional PTR/PTC disclosure module.",
        addressLine1: "Ground Floor, Block B, Arogya Care Wing",
        addressLine2: "Sigra Main Road",
        city: "Varanasi",
        district: "Varanasi",
        state: "Uttar Pradesh",
        postalCode: "221010",
        phone: "+91 542 000 0202",
        alternatePhone: null,
        email: "pharmacy@arogyacare-demo.example",
        openingHours: "Open 24 Hours (Hospital Wing)",
        mapUrl: "https://maps.google.com/?q=Sigra+Varanasi+Uttar+Pradesh",
        licenceHolder: "Dr. Meena Tiwari (Demo)",
      },
    },
    {
      id: p3Id,
      slug: "kisan-seva-pharma-kanpur",
      name: "Kisan Seva Pharma Hub",
      type: "RETAIL",
      status: "PENDING_VERIFICATION",
      templateKey: "modern-teal",
      brandPrimaryColor: "#047857",
      brandAccentColor: "#0d9488",
      isDemo: true,
      priceDisclosureEnabled: false,
      weeklyReminderEnabled: true,
      reminderDayOfWeek: 2,
      lastPublishedAt: nowIso,
      createdAt: nowIso,
      profile: {
        tagline: "Community pharmacy serving Swaroop Nagar, Kanpur.",
        description: "Fictional demonstration pharmacy awaiting verification in Velanture Super-Admin queue.",
        addressLine1: "42/8 Swaroop Nagar Avenue",
        addressLine2: "Opposite District Park",
        city: "Kanpur",
        district: "Kanpur Nagar",
        state: "Uttar Pradesh",
        postalCode: "208002",
        phone: "+91 512 000 0303",
        alternatePhone: null,
        email: "info@kisanseva-demo.example",
        openingHours: "Mon - Sat: 09:00 AM - 09:00 PM",
        mapUrl: "https://maps.google.com/?q=Swaroop+Nagar+Kanpur+Uttar+Pradesh",
        licenceHolder: "Suresh Chandra Gupta (Demo)",
      },
    },
  ];

  const licences: DemoLicence[] = [
    { id: "lic-0001-lko", pharmacyId: p1Id, licenceNumber: "DEMO-UP-LKO-20B-00101", licenceType: "Form 20 / 21 (Retail Demo)", holderName: "Ramesh Kumar Verma (Demo)", issuingAuthority: "UP Licensing Authority (Demo Placeholder)", validFrom: "2025-01-01T00:00:00.000Z", validUntil: "2030-12-31T00:00:00.000Z", verificationStatus: "VERIFIED", isPrimary: true, notes: null },
    { id: "lic-0002-vns", pharmacyId: p2Id, licenceNumber: "DEMO-UP-VNS-20H-00202", licenceType: "Form 20 / 21 (Hospital Demo)", holderName: "Dr. Meena Tiwari (Demo)", issuingAuthority: "UP Licensing Authority (Demo Placeholder)", validFrom: "2025-01-01T00:00:00.000Z", validUntil: "2030-12-31T00:00:00.000Z", verificationStatus: "VERIFIED", isPrimary: true, notes: null },
    { id: "lic-0003-knp", pharmacyId: p3Id, licenceNumber: "DEMO-UP-KNP-20B-00303", licenceType: "Form 20 / 21 (Retail Demo)", holderName: "Suresh Chandra Gupta (Demo)", issuingAuthority: "UP Licensing Authority (Demo Placeholder)", validFrom: "2025-01-01T00:00:00.000Z", validUntil: "2030-12-31T00:00:00.000Z", verificationStatus: "PENDING", isPrimary: true, notes: null },
  ];

  const pharmacists: DemoPharmacist[] = [
    { id: "ph-0001-lko", pharmacyId: p1Id, fullName: "Anil Kumar Sharma (Demo)", registrationNumber: "DEMO-UPPC-10452", registrationCouncil: "UP State Pharmacy Council (Demo)", registrationState: "Uttar Pradesh", qualification: "B.Pharm", photoUrl: "/images/pharmacist-placeholder.svg", bio: "Fictional registered pharmacist overseeing dispensing and stock verification.", verificationStatus: "VERIFIED", isActive: true, isPrimary: true },
    { id: "ph-0002-vns", pharmacyId: p2Id, fullName: "Priya Srivastava (Demo)", registrationNumber: "DEMO-UPPC-20984", registrationCouncil: "UP State Pharmacy Council (Demo)", registrationState: "Uttar Pradesh", qualification: "M.Pharm (Hospital Pharmacy)", photoUrl: "/images/pharmacist-placeholder.svg", bio: "Fictional hospital pharmacist managing inpatient and outpatient formularies.", verificationStatus: "VERIFIED", isActive: true, isPrimary: true },
    { id: "ph-0003-knp", pharmacyId: p3Id, fullName: "Vivek Mishra (Demo)", registrationNumber: "DEMO-UPPC-31876", registrationCouncil: "UP State Pharmacy Council (Demo)", registrationState: "Uttar Pradesh", qualification: "D.Pharm", photoUrl: "/images/pharmacist-placeholder.svg", bio: "Fictional registered pharmacist profile pending verification.", verificationStatus: "PENDING", isActive: true, isPrimary: true },
  ];

  const inventory: DemoInventoryItem[] = [];
  for (const p of pharmacies) {
    SAMPLE_MEDICINES.forEach((m, idx) => {
      inventory.push({
        id: `${p.id.slice(0, 8)}-inv-${idx + 1}`,
        pharmacyId: p.id,
        slug: slugify(m.name),
        name: m.name,
        brandName: m.brandName,
        genericName: m.genericName,
        composition: m.composition,
        categoryName: m.category,
        manufacturerName: MANUFACTURERS[idx % MANUFACTURERS.length],
        dosageForm: m.form,
        strength: m.strength,
        packSize: m.packSize,
        batchNumber: `DEMO-B${100 + idx}`,
        expiryDate: new Date(now.getTime() + m.daysToExpiry * 86400000).toISOString(),
        internalQuantity: m.qty,
        lowStockThreshold: 10,
        purchaseCost: m.cost.toFixed(2),
        mrp: m.mrp.toFixed(2),
        availabilityStatus: m.status,
        publicQuantity: m.qty > 0 ? Math.min(m.qty, 50) : 0,
        isPublicVisible: true,
        isArchived: false,
        notes: null,
        lastUpdatedAt: nowIso,
      });
    });
  }

  const users: DemoUser[] = [
    { id: "usr-super", pharmacyId: null, email: "superadmin@velanture.example", fullName: "Velanture Platform Admin (Demo)", phone: null, passwordHash: superAdminHash, roles: ["SUPER_ADMIN"], isActive: true, lastLoginAt: null, failedAttempts: 0, lockedUntil: null, createdAt: nowIso },
    { id: "usr-lko", pharmacyId: p1Id, email: "owner.lucknow@pharmaweb.example", fullName: "Ramesh Kumar Verma", phone: "+91 522 000 0101", passwordHash: ownerHash, roles: ["PHARMACY_OWNER"], isActive: true, lastLoginAt: null, failedAttempts: 0, lockedUntil: null, createdAt: nowIso },
    { id: "usr-vns", pharmacyId: p2Id, email: "owner.varanasi@pharmaweb.example", fullName: "Dr. Meena Tiwari", phone: "+91 542 000 0202", passwordHash: ownerHash, roles: ["PHARMACY_OWNER"], isActive: true, lastLoginAt: null, failedAttempts: 0, lockedUntil: null, createdAt: nowIso },
    { id: "usr-knp", pharmacyId: p3Id, email: "owner.kanpur@pharmaweb.example", fullName: "Suresh Chandra Gupta", phone: "+91 512 000 0303", passwordHash: ownerHash, roles: ["PHARMACY_OWNER"], isActive: true, lastLoginAt: null, failedAttempts: 0, lockedUntil: null, createdAt: nowIso },
  ];

  const publications: DemoPublication[] = pharmacies.map((p) => {
    const items = inventory.filter((i) => i.pharmacyId === p.id && !i.isArchived && i.isPublicVisible);
    return {
      id: `pub-${p.id.slice(0, 8)}-init`,
      pharmacyId: p.id,
      publishedById: users.find((u) => u.pharmacyId === p.id)?.id ?? null,
      publishedByName: users.find((u) => u.pharmacyId === p.id)?.fullName ?? "Demo Owner",
      publishedByEmail: users.find((u) => u.pharmacyId === p.id)?.email ?? "demo@example.com",
      status: "PUBLISHED",
      summary: "Initial demonstration stock publication.",
      totalItems: items.length,
      inStockCount: items.filter((i) => i.availabilityStatus === "IN_STOCK").length,
      lowStockCount: items.filter((i) => i.availabilityStatus === "LOW_STOCK").length,
      outStockCount: items.filter((i) => i.availabilityStatus === "OUT_OF_STOCK").length,
      publishedAt: nowIso,
    };
  });

  const priceDisclosures: DemoPriceDisclosure[] = SAMPLE_MEDICINES.slice(0, 8).map((m, idx) => ({
    id: `pd-vns-${idx + 1}`,
    pharmacyId: p2Id,
    manufacturerName: MANUFACTURERS[idx % MANUFACTURERS.length],
    brandName: m.brandName,
    genericName: m.genericName,
    strength: m.strength,
    packSize: m.packSize,
    ptr: m.cost.toFixed(2),
    ptc: m.mrp.toFixed(2),
    effectiveDate: "2026-12-01T00:00:00.000Z",
    isPublicVisible: true,
    updatedAt: nowIso,
  }));

  const notifications: DemoNotification[] = pharmacies.flatMap((p) => [
    {
      id: `notif-${p.id.slice(0, 8)}-1`,
      pharmacyId: p.id,
      type: "STOCK_UPDATE_REMINDER",
      title: "Weekly Stock Review Reminder (Demo)",
      message: "Review and publish updated stock availability if inventory has changed.",
      isRead: false,
      createdAt: nowIso,
    },
    {
      id: `notif-${p.id.slice(0, 8)}-2`,
      pharmacyId: p.id,
      type: "EXPIRY_ALERT",
      title: "Upcoming Expiry Alert",
      message: "2 internal batches (FlexiPain 400, TelmiSure 40) are within the 90-day expiry window.",
      isRead: false,
      createdAt: nowIso,
    },
  ]);

  const auditLogs: DemoAuditLog[] = [
    {
      id: crypto.randomUUID(),
      pharmacyId: p1Id,
      userId: "usr-lko",
      actorEmail: "owner.lucknow@pharmaweb.example",
      action: "DEMO_STATE_INITIALIZED",
      entityType: "PHARMACY",
      entityId: p1Id,
      ipAddress: "127.0.0.1",
      createdAt: nowIso,
    },
  ];

  return {
    version: 1,
    pharmacies,
    licences,
    pharmacists,
    inventory,
    publications,
    priceDisclosures,
    users,
    sessions: [],
    notifications,
    auditLogs,
    settings: [
      {
        id: "set-mode",
        key: "platform.mode",
        value: { demoMode: true, persistence: "file-backed-json" },
        description: "Demo persistence configuration (no live MySQL connected)",
        updatedAt: nowIso,
      },
    ],
  };
}

let cachedState: DemoState | null = null;

export function getDemoState(): DemoState {
  const filePath = getStateFilePath();
  if (fs.existsSync(filePath)) {
    try {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.pharmacies)) {
        cachedState = parsed;
        return parsed;
      }
    } catch {
      // Fall through to rebuild
    }
  }
  if (cachedState) return cachedState;
  const fresh = buildInitialDemoState();
  saveDemoState(fresh);
  return fresh;
}

export function saveDemoState(state: DemoState): void {
  cachedState = state;
  try {
    const filePath = getStateFilePath();
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Non-fatal in read-only environments; keeps in-memory cache
  }
}

export function resetDemoState(): DemoState {
  const fresh = buildInitialDemoState();
  saveDemoState(fresh);
  return fresh;
}

export function resolveDemoSession(tokenHash: string): AuthenticatedSession | null {
  const state = getDemoState();
  const sess = state.sessions.find((s) => s.tokenHash === tokenHash);
  if (!sess || sess.revokedAt || new Date(sess.expiresAt) <= new Date()) {
    return null;
  }
  const user = state.users.find((u) => u.id === sess.userId);
  if (!user || !user.isActive) return null;

  const pharmacy = user.pharmacyId ? state.pharmacies.find((p) => p.id === user.pharmacyId) : null;
  const perms = new Set<string>();
  for (const r of user.roles) {
    for (const p of ROLE_PERMISSIONS[r] || []) perms.add(p);
  }

  return {
    sessionId: sess.id,
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    pharmacyId: user.pharmacyId,
    pharmacySlug: pharmacy?.slug ?? null,
    pharmacyName: pharmacy?.name ?? null,
    roles: user.roles,
    permissions: Array.from(perms),
  };
}

export function appendDemoAudit(entry: Omit<DemoAuditLog, "id" | "createdAt">): void {
  const state = getDemoState();
  const sanitizedMeta = entry.metadata
    ? Object.fromEntries(
        Object.entries(entry.metadata).map(([k, v]) => [
          k,
          /password|token|secret|hash/i.test(k) ? "[REDACTED]" : v,
        ]),
      )
    : undefined;
  state.auditLogs.unshift({
    id: crypto.randomUUID(),
    ...entry,
    metadata: sanitizedMeta,
    createdAt: new Date().toISOString(),
  });
  if (state.auditLogs.length > 300) state.auditLogs.length = 300;
  saveDemoState(state);
}

export function toDemoPublicMedicineDTO(item: DemoInventoryItem): PublicMedicineDTO {
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    brandName: item.brandName,
    genericName: item.genericName,
    composition: item.composition,
    categoryName: item.categoryName,
    manufacturerName: item.manufacturerName,
    dosageForm: item.dosageForm,
    strength: item.strength,
    packSize: item.packSize,
    availabilityStatus: item.availabilityStatus,
    publicQuantity: item.publicQuantity,
    lastUpdatedAt: item.lastUpdatedAt,
  };
}

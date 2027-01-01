import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(180),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(180),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Invalid reset token").max(256),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters")
    .max(128)
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number"),
});

export const pharmacyProfileSchema = z.object({
  name: z.string().trim().min(2).max(200),
  tagline: z.string().trim().max(220).optional().nullable(),
  description: z.string().trim().max(2500).optional().nullable(),
  addressLine1: z.string().trim().min(3).max(255),
  addressLine2: z.string().trim().max(255).optional().nullable(),
  city: z.string().trim().min(2).max(100),
  district: z.string().trim().max(100).optional().nullable(),
  state: z.string().trim().min(2).max(100).default("Uttar Pradesh"),
  postalCode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  phone: z.string().trim().min(7).max(30),
  alternatePhone: z.string().trim().max(30).optional().nullable(),
  email: z.string().trim().email().max(180),
  openingHours: z.string().trim().min(3).max(1000),
  mapUrl: z
    .string()
    .trim()
    .url("Must be a valid URL")
    .refine((v) => v.startsWith("https://") || v.startsWith("http://"), "Use http/https URL")
    .optional()
    .nullable()
    .or(z.literal("")),
  licenceHolder: z.string().trim().min(2).max(180),
});

export const drugLicenceSchema = z.object({
  licenceNumber: z.string().trim().min(3).max(120),
  licenceType: z.string().trim().min(2).max(100),
  holderName: z.string().trim().min(2).max(180),
  issuingAuthority: z.string().trim().min(3).max(200),
  validFrom: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid start date"),
  validUntil: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid expiry date"),
  isPrimary: z.boolean().default(false),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const pharmacistSchema = z.object({
  fullName: z.string().trim().min(2).max(180),
  registrationNumber: z.string().trim().min(3).max(120),
  registrationCouncil: z.string().trim().min(3).max(180),
  registrationState: z.string().trim().min(2).max(100).default("Uttar Pradesh"),
  qualification: z.string().trim().max(150).optional().nullable(),
  bio: z.string().trim().max(1500).optional().nullable(),
  isActive: z.boolean().default(true),
  isPrimary: z.boolean().default(true),
});

export const availabilityStatusEnum = z.enum([
  "IN_STOCK",
  "LOW_STOCK",
  "OUT_OF_STOCK",
  "ON_ORDER",
]);

export const inventoryCreateSchema = z.object({
  name: z.string().trim().min(2).max(200),
  brandName: z.string().trim().min(1).max(180),
  genericName: z.string().trim().min(2).max(220),
  composition: z.string().trim().max(1000).optional().nullable(),
  categoryName: z.string().trim().min(2).max(100).optional().nullable(),
  manufacturerName: z.string().trim().max(180).optional().nullable(),
  dosageForm: z.string().trim().max(80).optional().nullable(),
  strength: z.string().trim().max(80).optional().nullable(),
  packSize: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(1500).optional().nullable(),
  batchNumber: z.string().trim().max(80).optional().nullable(),
  expiryDate: z
    .string()
    .optional()
    .nullable()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), "Invalid expiry date"),
  internalQuantity: z.coerce.number().int().min(0).max(1000000),
  lowStockThreshold: z.coerce.number().int().min(0).max(100000).default(10),
  purchaseCost: z.coerce.number().min(0).max(1000000).optional().nullable(),
  mrp: z.coerce.number().min(0).max(1000000).optional().nullable(),
  availabilityStatus: availabilityStatusEnum,
  publicQuantity: z.coerce.number().int().min(0).max(1000000).optional().nullable(),
  isPublicVisible: z.boolean().default(true),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const inventoryUpdateSchema = inventoryCreateSchema.partial();

export const priceDisclosureSchema = z.object({
  manufacturerName: z.string().trim().min(2).max(180),
  brandName: z.string().trim().min(1).max(180),
  genericName: z.string().trim().min(2).max(220),
  strength: z.string().trim().max(80).optional().nullable(),
  packSize: z.string().trim().max(80).optional().nullable(),
  ptr: z.coerce.number().positive("PTR must be positive").max(1000000),
  ptc: z.coerce.number().positive("PTC must be positive").max(1000000),
  effectiveDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid effective date"),
  isPublicVisible: z.boolean().default(true),
});

export const stockPublishSchema = z.object({
  summary: z.string().trim().max(1000).optional(),
  confirmAccuracy: z.boolean().refine((v) => v === true, {
    message: "Please confirm the stock details are accurate before publishing.",
  }),
});

export const createPharmacySchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers, and hyphens"),
  type: z.enum(["RETAIL", "HOSPITAL", "WHOLESALE"]).default("RETAIL"),
  city: z.string().trim().min(2).max(100),
  addressLine1: z.string().trim().min(3).max(255),
  postalCode: z.string().trim().regex(/^\d{6}$/),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email().max(180),
  licenceHolder: z.string().trim().min(2).max(180),
  priceDisclosureEnabled: z.boolean().default(false),
  templateKey: z.string().trim().min(2).max(80).default("emerald-classic"),
  ownerName: z.string().trim().min(2).max(160).optional(),
  ownerEmail: z.string().trim().email().max(180).optional(),
  ownerPassword: z.string().min(10).max(128).optional(),
});

export const createUserSchema = z.object({
  email: z.string().trim().email().max(180),
  fullName: z.string().trim().min(2).max(160),
  phone: z.string().trim().max(30).optional().nullable(),
  password: z.string().min(10).max(128),
  roleName: z.enum(["PHARMACY_OWNER", "PHARMACY_STAFF", "PHARMACIST"]),
});

export const verificationDecisionSchema = z.object({
  entityType: z.enum(["PHARMACY", "LICENCE", "PHARMACIST"]),
  entityId: z.string().uuid(),
  pharmacyId: z.string().uuid(),
  status: z.enum(["VERIFIED", "REJECTED", "UNDER_REVIEW", "PENDING"]),
  reviewNotes: z.string().trim().max(1000).optional(),
});

export const pharmacySettingsSchema = z.object({
  weeklyReminderEnabled: z.boolean(),
  reminderDayOfWeek: z.coerce.number().int().min(0).max(6),
  priceDisclosureEnabled: z.boolean(),
  brandPrimaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  brandAccentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  templateKey: z.string().trim().min(2).max(80),
});

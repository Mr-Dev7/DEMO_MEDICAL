# Database Schema

Engine: **MySQL 8+** managed with **Prisma ORM 6**.
Schema file: [prisma/schema.prisma](file:///d:/Webora/Medical%20Store%20Demo/pharmaweb-platform/prisma/schema.prisma)
Initial SQL migration: [migration.sql](file:///d:/Webora/Medical%20Store%20Demo/pharmaweb-platform/prisma/migrations/20270102000000_init/migration.sql)

## Normalized Models (24 Core Tables)

- **Tenant & Profile:** `Pharmacy`, `PharmacyBranch`, `PharmacyProfile`, `DrugLicence`, `Pharmacist`, `PharmacistDocument`
- **Auth & RBAC:** `User`, `Role`, `Permission`, `RolePermission`, `UserRole`, `Session`, `PasswordResetToken`
- **Catalog & Inventory:** `MedicineCategory`, `Manufacturer`, `Medicine`, `InventoryItem`, `StockPublication`, `StockPublicationItem`, `PriceDisclosure`
- **Governance & Operations:** `Verification`, `QRCode`, `Notification`, `AuditLog`, `SystemSetting`

## Key Design Decisions

- **Identifiers:** UUID primary keys on all entity tables.
- **Monetary Precision:** `Decimal(12, 2)` for `purchaseCost`, `mrp`, `ptr`, and `ptc` (never IEEE-754 floats).
- **Indexing:** Composite indexes on `(pharmacyId, availabilityStatus)`, `(pharmacyId, isPublicVisible)`, `(pharmacyId, expiryDate)`, `(pharmacyId, isArchived)`, and `(pharmacyId, createdAt)`.
- **Soft Deletion:** `deletedAt` on `Pharmacy` and `User`; `isArchived` on `Medicine` to preserve immutable stock publication history.
- **Sessions:** Only SHA-256 `tokenHash` values are stored in `Session` and `PasswordResetToken`; raw opaque tokens exist solely in `HttpOnly` cookies or reset links.

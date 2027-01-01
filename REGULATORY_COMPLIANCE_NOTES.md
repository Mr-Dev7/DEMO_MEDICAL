# Regulatory Compliance Notes

PharmaWeb is built as a **configurable informational pharmacy platform**. It is **not** advertised as government-approved or government-certified.

## Implemented Configurable Modules
- Pharmacy identification & address display.
- Drug licence record details & validity dates.
- Licence holder information.
- Registered pharmacist name, registration number, council, and photograph.
- Public medicine stock availability (excluding private batch/procurement data).
- Explicit stock-publication workflow with timestamps and audit history.
- Weekly stock-update reminders (configurable).
- Unique pharmacy QR code & A4/A5 poster generator.
- Conditional hospital pharmacy PTR/PTC price-disclosure module (`priceDisclosureEnabled` toggle per tenant).

## Mandatory Verification Before Claiming Legal Compliance
Before representing any deployment as compliant with a specific state or central directive:
1. Verify the original signed UP FSDA circular (or applicable state authority circular).
2. Verify any subsequent amendments or clarifications.
3. Confirm exact stock disclosure granularity required.
4. Confirm website/domain/hosting expectations.
5. Confirm pharmacist photo and registration display requirements.
6. Confirm applicability of hospital pharmacy PTR/PTC disclosures.
7. Record the source URL/document reference and verification date.

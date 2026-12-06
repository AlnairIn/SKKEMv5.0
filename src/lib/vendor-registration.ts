/**
 * Vendor Registration (FM/PU/17): single source of truth for the payload field names.
 * Used by the form (src/components/forms/VendorRegistrationForm.tsx) and by the API route
 * (src/app/api/vendor-registration/route.ts), which only forwards keys listed here.
 *
 * If Power Automate expects extra evaluation fields (e.g. after BankDetails),
 * add them to `evaluationGroups` below and they flow through the form and the API automatically.
 */

export const companyKeys = [
  "RegisteredCompanyName",
  "ParentCompany",
  "Affiliates",
  "CRNumber",
  "VATNumber",
  "BuildingNo",
  "Street",
  "SecondaryNo",
  "PostalCode",
  "City",
  "District",
  "Country",
  "Website",
  "CompanyEmail",
  "PhoneNo",
  "FaxNo",
  "YearEstablished",
  "EmployeeCount",
  "BusinessType",
  "BusinessTypeOther",
] as const;

export const contactKeys = ["Position", "ContactName", "Email", "PhoneNo"] as const;
export const customerKeys = ["Rank", "CustomerName", "BusinessPct", "StartYear"] as const;

export const requiredCompanyKeys = [
  "RegisteredCompanyName",
  "CRNumber",
  "VATNumber",
  "CompanyEmail",
  "PhoneNo",
] as const;

export const businessTypes = [
  "Manufacturer",
  "Distributor / Trader",
  "Service provider",
  "Contractor",
  "Consultant",
  "Other",
] as const;

export type EvalField = {
  key: string;
  label: string;
  kind: "text" | "textarea" | "yesno";
  /** yesno only: adds a companion `${key}_Ref` text field (certificate / document reference). */
  ref?: boolean;
  /** adds a second input on the same row, stored under its own key (e.g. a vendor ID, or a certificate expiry date). */
  companion?: { key: string; placeholder: string; type?: "text" | "date"; label?: string };
  hint?: string;
  /** mandatory in the wizard and enforced by the API. */
  required?: boolean;
};

/** Certificate + percentage + expiry date triples (Local content, Saudization). */
export const certificatePairs = [
  { cert: "LocalContent_Cert", pct: "LocalContent_Pct", expiry: "LocalContent_Cert_Ref", label: "Local content" },
  { cert: "Saudization_Cert", pct: "Saudization_Pct", expiry: "Saudization_Cert_Ref", label: "Saudization" },
] as const;

/** Line one: certificate dropdown. Line two: percentage + certificate expiry date. */
const certificateFields = (p: (typeof certificatePairs)[number]): EvalField[] => [
  { key: p.cert, label: `${p.label} certificate`, kind: "yesno" },
  {
    key: p.pct,
    label: `${p.label} percentage`,
    kind: "text",
    hint: "e.g. 55",
    companion: { key: p.expiry, type: "date", placeholder: "Expiry date", label: `${p.label} certificate expiry date` },
  },
];

export type EvalGroup = { id: string; title: string; description?: string; fields: EvalField[] };

export const evaluationGroups: EvalGroup[] = [
  {
    id: "approvals",
    title: "Approvals & scope",
    fields: [
      { key: "ProductsOrServices", label: "Products / services you supply", kind: "textarea" },
      { key: "IndustriesSupplied", label: "Industries supplied", kind: "text" },
      { key: "ApprovedByAramco", label: "Approved vendor of Saudi Aramco?", kind: "yesno", companion: { key: "AramcoVendID", placeholder: "Aramco vendor ID" } },
      { key: "ApprovedBySabic", label: "Approved vendor of SABIC?", kind: "yesno", companion: { key: "SabicVendID", placeholder: "SABIC vendor ID" } },
      { key: "OtherApproval", label: "Other entity approvals", kind: "text", hint: "Other company or government approvals" },
      { key: "ApprovalDetails", label: "Approval details", kind: "text", hint: "Entity, approval number, validity" },
    ],
  },
  {
    id: "service-hse",
    title: "HSE: service vendors",
    description: "Complete if you provide services or labour.",
    fields: [
      { key: "Service_ISO45001", label: "ISO 45001 certified", kind: "yesno", ref: true },
      { key: "Service_SafetyManual", label: "Safety manual", kind: "yesno", ref: true },
      { key: "Service_SafetyPolicy", label: "Safety policy", kind: "yesno", ref: true },
      { key: "Service_SafetyTraining", label: "Safety training programme", kind: "yesno", ref: true },
      { key: "Service_HSEOfficer", label: "Dedicated HSE officer", kind: "yesno", ref: false, companion: { key: "Service_HSEOfficer_Ref", placeholder: "If yes, how many persons?" }  },
    ],
  },
  {
    id: "equipment",
    title: "HSE: equipment & facility",
    description: "Complete if you supply equipment or operate a facility.",
    fields: [
      { key: "Equip_ISO45001", label: "ISO 45001 certified", kind: "yesno", ref: true },
      { key: "Equip_HandlingManual", label: "Equipment handling manual", kind: "yesno", ref: true },
      { key: "Equip_SafetyStandard", label: "Equipment safety standard", kind: "yesno", ref: true },
      { key: "Equip_ServiceCenter", label: "Service centre", kind: "yesno", ref: false, companion: { key: "Equip_ServiceCenter_Ref", placeholder: "If yes, please enter contact number" } },
      { key: "Equip_ServiceCenter_Loc", label: "Service centre location", kind: "text" },
    ],
  },
  {
    id: "quality",
    title: "Quality & management systems",
    fields: [
      { key: "Mgmt_ISO9001", label: "ISO 9001 certified", kind: "yesno", ref: true },
      { key: "Mgmt_QualityManual", label: "Quality manual", kind: "yesno", ref: true },
      { key: "Mgmt_QualityPolicy", label: "Quality policy", kind: "yesno", ref: true },
      { key: "Mgmt_OtherCertPolicy", label: "Other certification", kind: "yesno", ref: true },
      { key: "Mgmt_SOP", label: "Standard operating procedures", kind: "yesno", ref: true },
    ],
  },
  {
    id: "local-content",
    title: "Local content",
    fields: certificateFields(certificatePairs[0]),
  },
  {
    id: "saudization",
    title: "Saudization",
    fields: certificateFields(certificatePairs[1]),
  },
  {
    id: "commercial",
    title: "Commercial & banking",
    description: "All fields are required except the IBAN.",
    fields: [
      { key: "PaymentTerms", label: "Payment terms", kind: "text", hint: "e.g. Net 60 days", required: true },
      { key: "BenName", label: "Beneficiary name", kind: "text", required: true },
      { key: "BankName", label: "Bank name", kind: "text", required: true },
      { key: "BankIBAN", label: "IBAN", kind: "text", hint: "e.g. SA00 0000 0000 0000 0000 0000" },
      { key: "BankAcc", label: "Account number", kind: "text", required: true },
      { key: "BankSwiftCode", label: "SWIFT code", kind: "text", required: true },
      { key: "BankAdd", label: "Bank address", kind: "textarea", required: true },
    ],
  },
  {
    id: "signoff",
    title: "Sign-off",
    fields: [{ key: "PreparedBy_Supplier", label: "Submit by (name and position)", kind: "text" }],
  },
];

/** Every evaluation key the API accepts (includes the `_Ref` companions). */
export const evaluationKeys: string[] = evaluationGroups.flatMap((g) =>
  g.fields.flatMap((f) => [f.key, ...(f.ref ? [`${f.key}_Ref`] : []), ...(f.companion ? [f.companion.key] : [])]),
);

/** Evaluation keys that must be filled in (enforced by the wizard and by the API). */
export const requiredEvaluationKeys: string[] = evaluationGroups.flatMap((g) => g.fields.filter((f) => f.required).map((f) => f.key));

/** Internal SharePoint columns: always sent empty, never taken from the public form. */
export const internalEvaluationKeys = ["ReviewNotes"] as const;

export const VENDOR_CONTACT_EMAIL = "Procurement@saudikkem.com";

/** Supporting documents (uploaded with the form, sent to Power Automate as base64 in `documents`). */
export const documentSlots = [
  { key: "CR", label: "Commercial Registration (CR) certificate", multiple: false, required: true },
  { key: "VAT", label: "VAT certificate", multiple: false, required: true },
  { key: "NationalAddress", label: "National Address", multiple: false, required: true },
  { key: "IBAN", label: "Bank IBAN Certificate", multiple: false, required: true },
  { key: "ISO", label: "ISO certificates", multiple: true, required: false },
  { key: "Other", label: "Company Profile & Other supporting documents", multiple: true, required: false },
] as const;

export const documentKeys: string[] = documentSlots.map((d) => d.key);
export const requiredDocumentKeys: string[] = documentSlots.filter((d) => d.required).map((d) => d.key);
export const ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png"] as const;
export const MAX_FILE_BYTES = 3 * 1024 * 1024; // per file
export const MAX_TOTAL_BYTES = 4 * 1024 * 1024; // all files together (hosting request limit is ~4.5-6 MB incl. base64)
export const MAX_FILES = 10;

/** Uploaded file as sent to Power Automate. base64Content has no "data:...;base64," prefix.
 *  The slot (CR, VAT, ...) is the fileName prefix, e.g. "CR_certificate.pdf". */
export type VendorDocument = { fileName: string; contentType: string; base64Content: string };

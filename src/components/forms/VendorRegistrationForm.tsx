"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import {
  ALLOWED_EXTENSIONS,
  MAX_FILES,
  MAX_FILE_BYTES,
  MAX_TOTAL_BYTES,
  VENDOR_CONTACT_EMAIL,
  businessTypes,
  certificatePairs,
  companyKeys,
  contactKeys,
  documentSlots,
  evaluationGroups,
  evaluationKeys,
  requiredCompanyKeys,
  type EvalField,
  type VendorDocument,
} from "@/lib/vendor-registration";

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const TOTAL_STEPS = 6;
const MAX_CONTACTS = 6;
const MAX_CUSTOMERS = 5;

const STEPS = [
  { title: "Company information", short: "Company" },
  { title: "Contact details", short: "Contacts" },
  { title: "Top 5 customers", short: "Customers" },
  { title: "Approvals, HSE & quality", short: "Evaluation" },
  { title: "Local content, Saudization, banking & sign-off", short: "Banking" },
  { title: "Supporting documents & review", short: "Documents" },
] as const;

/** Evaluation groups shown on step 4. Every other group (including any added later) lands on step 5. */
const STEP4_GROUPS = new Set(["approvals", "service-hse", "equipment", "quality"]);

/** Required in the form (red asterisk) although the API only enforces `requiredCompanyKeys`. */
const EXTRA_REQUIRED = ["YearEstablished", "EmployeeCount"];

/** localStorage draft */
const DRAFT_KEY = "k-kem-fm-pu-17-draft-v1";
const DRAFT_VERSION = 1;
const DRAFT_TTL_MS = 30 * 24 * 60 * 60 * 1000; // ignore drafts older than 30 days
const SAVE_DELAY_MS = 400;
/** Evaluation keys that are never written to the draft. Add e.g. "BankIBAN", "BankAcc" to keep bank data off shared computers. */
const DRAFT_SKIP_KEYS: string[] = [];

/* ------------------------------------------------------------------ */
/* Types & helpers                                                     */
/* ------------------------------------------------------------------ */

type Dict = Record<string, string>;
type ContactRow = { id: number } & Record<(typeof contactKeys)[number], string>;
type CustomerRow = { id: number; CustomerName: string; BusinessPct: string; StartYear: string };
type FormValues = { company: Dict; contacts: ContactRow[]; customers: CustomerRow[]; evaluation: Dict };
type Status = "idle" | "sending" | "sent";

const g = (o: Dict, k: string) => o[k] ?? "";

let rowSeq = 0;
const nextRowId = () => ++rowSeq;
const blankContact = (): ContactRow => ({ id: nextRowId(), Position: "", ContactName: "", Email: "", PhoneNo: "" });
const blankCustomer = (): CustomerRow => ({ id: nextRowId(), CustomerName: "", BusinessPct: "", StartYear: "" });

const blankValues = (): FormValues => ({
  company: { ...Object.fromEntries(companyKeys.map((k) => [k, ""])), Country: "Saudi Arabia" },
  contacts: [blankContact()],
  customers: [blankCustomer()],
  evaluation: Object.fromEntries(evaluationKeys.map((k) => [k, ""])),
});

const stripIds = (v: FormValues) => ({
  company: v.company,
  contacts: v.contacts.map(({ id: _id, ...r }) => r),
  customers: v.customers.map(({ id: _id, ...r }) => r),
  evaluation: v.evaluation,
});
const BLANK_JSON = JSON.stringify(stripIds(blankValues()));

const fieldKeysOf = (f: EvalField) => [f.key, ...(f.ref ? [`${f.key}_Ref`] : []), ...(f.companion ? [f.companion.key] : [])];
const yesNoKeys = new Set(evaluationGroups.flatMap((g2) => g2.fields.filter((f) => f.kind === "yesno").map((f) => f.key)));
/** Evaluation keys that hold a date (certificate expiry dates). */
const dateKeys = new Set(evaluationGroups.flatMap((grp) => grp.fields.flatMap((f) => (f.companion?.type === "date" ? [f.companion.key] : []))));
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const todayIso = () => new Date().toISOString().slice(0, 10);
const groupsForStep = (step: 4 | 5) => evaluationGroups.filter((grp) => (step === 4) === STEP4_GROUPS.has(grp.id));
const stepOfEvalKey = (key: string): 4 | 5 | undefined => {
  for (const grp of evaluationGroups) if (grp.fields.some((f) => fieldKeysOf(f).includes(key))) return STEP4_GROUPS.has(grp.id) ? 4 : 5;
  return undefined;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;
const IBAN_RE = /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/; // same rule as the API route
const normIban = (s: string) => s.replace(/\s+/g, "").toUpperCase();
const maskIban = (s: string) => {
  const n = normIban(s);
  return n.length > 8 ? `${n.slice(0, 4)} •••• ${n.slice(-4)}` : n;
};
const isPlainNumber = (s: string) => /^\d+(\.\d+)?$/.test(s);
const REQUIRED_MSG = "This field is required";

const fmtSize = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

/* ------------------------------------------------------------------ */
/* Validation (per step)                                               */
/* ------------------------------------------------------------------ */

function validateStep(step: number, v: FormValues, files: Record<string, File[]>): Dict {
  const err: Dict = {};
  const year = new Date().getFullYear();

  if (step === 1) {
    const c = v.company;
    for (const k of [...requiredCompanyKeys, ...EXTRA_REQUIRED]) if (!g(c, k).trim()) err[`co_${k}`] = REQUIRED_MSG;
    if (g(c, "CompanyEmail") && !EMAIL_RE.test(g(c, "CompanyEmail").trim())) err.co_CompanyEmail ??= "Enter a valid email address";
    for (const k of ["PhoneNo", "FaxNo"]) {
      if (g(c, k).trim() && !PHONE_RE.test(g(c, k).trim())) err[`co_${k}`] ??= "Enter a valid phone number, e.g. +966 13 344 8522";
    }
    const y = g(c, "YearEstablished").trim();
    if (y && (!/^\d{4}$/.test(y) || Number(y) < 1800 || Number(y) > year)) err.co_YearEstablished ??= `Enter a 4-digit year (1800 to ${year})`;
    const n = g(c, "EmployeeCount").trim();
    if (n && (!/^\d+$/.test(n) || Number(n) < 1)) err.co_EmployeeCount ??= "Enter a whole number of employees";
    const w = g(c, "Website").trim();
    if (w && !/^\S+\.\S+$/.test(w)) err.co_Website = "Enter a valid website, e.g. www.example.com";
    if (g(c, "BusinessType") === "Other" && !g(c, "BusinessTypeOther").trim()) err.co_BusinessTypeOther = "Please specify your business type";
  }

  if (step === 2) {
    const used = (r: ContactRow) => contactKeys.some((k) => r[k].trim());
    v.contacts.forEach((r) => {
      if (!used(r)) {
        if (v.contacts.length > 1) err[`ct_${r.id}`] = "This contact is empty. Fill it in or remove it.";
        return;
      }
      if (!r.ContactName.trim()) err[`ct_${r.id}_ContactName`] = "Contact name is required";
      if (!r.Email.trim() && !r.PhoneNo.trim()) err[`ct_${r.id}_Email`] = "Add an email or a phone number";
      if (r.Email.trim() && !EMAIL_RE.test(r.Email.trim())) err[`ct_${r.id}_Email`] = "Enter a valid email address";
      if (r.PhoneNo.trim() && !PHONE_RE.test(r.PhoneNo.trim())) err[`ct_${r.id}_PhoneNo`] = "Enter a valid phone number";
    });
    if (!v.contacts.some(used)) {
      err.contacts = "Add at least one contact person.";
      const first = v.contacts[0];
      if (first) err[`ct_${first.id}_ContactName`] = "Contact name is required";
    }
  }

  if (step === 3) {
    let sum = 0;
    v.customers.forEach((r) => {
      const any = [r.CustomerName, r.BusinessPct, r.StartYear].some((x) => x.trim());
      if (!any) {
        if (v.customers.length > 1) err[`cu_${r.id}`] = "This customer is empty. Fill it in or remove it.";
        return;
      }
      if (!r.CustomerName.trim()) err[`cu_${r.id}_CustomerName`] = "Customer name is required";
      const p = r.BusinessPct.trim();
      if (p) {
        if (!isPlainNumber(p) || Number(p) > 100) err[`cu_${r.id}_BusinessPct`] = "Enter a number from 0 to 100";
        else sum += Number(p);
      }
      const sy = r.StartYear.trim();
      if (sy && (!/^\d{4}$/.test(sy) || Number(sy) < 1900 || Number(sy) > year)) err[`cu_${r.id}_StartYear`] = "Enter a 4-digit year";
    });
    if (sum > 100) err.customers = `The percentages add up to ${Math.round(sum * 10) / 10}%. They should not exceed 100%.`;
  }

  if (step === 4 || step === 5) {
    const e = v.evaluation;
    for (const grp of groupsForStep(step)) {
      for (const f of grp.fields) if (f.required && !g(e, f.key).trim()) err[`ev_${f.key}`] = REQUIRED_MSG;
    }
    if (step === 5) {
      const iban = g(e, "BankIBAN").trim(); // optional, but must be well-formed when given
      if (iban && !IBAN_RE.test(normIban(iban))) err.ev_BankIBAN = "Check the IBAN. It starts with the country code, e.g. SA followed by digits.";
      for (const p of certificatePairs) {
        const pct = g(e, p.pct).trim();
        if (pct && (!isPlainNumber(pct) || Number(pct) > 100)) err[`ev_${p.pct}`] = "Enter a number from 0 to 100, without the % sign";
        const d = g(e, p.expiry).trim();
        if (d && !ISO_DATE_RE.test(d)) err[`ev_${p.expiry}`] = "Enter a valid date";
        else if (!d && g(e, p.cert) === "Yes") err[`ev_${p.expiry}`] = `Enter the expiry date of the ${p.label} certificate`;
      }
    }
  }

  if (step === 6) {
    for (const slot of documentSlots) {
      if (slot.required && !(files[slot.key] ?? []).length) err[`doc_${slot.key}`] = `${slot.label} is required`;
    }
  }

  return err;
}

const firstInvalidStep = (v: FormValues, files: Record<string, File[]>) => {
  for (let s = 1; s <= TOTAL_STEPS; s++) {
    const e = validateStep(s, v, files);
    if (Object.keys(e).length) return { step: s, errors: e };
  }
  return null;
};

/* ------------------------------------------------------------------ */
/* localStorage draft                                                  */
/* ------------------------------------------------------------------ */

type RestoredDraft = { values: FormValues; step: number; maxStep: number; fileNames: string[] };

const str = (x: unknown, max = 2000) => (typeof x === "string" ? x.slice(0, max) : "");
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function removeDraft() {
  try {
    if (typeof window !== "undefined") window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** Reads the draft and merges it into the CURRENT field list, so stale drafts can never break new or renamed fields. */
function loadDraft(): RestoredDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Record<string, unknown> | null;
    if (!d || typeof d !== "object" || d.v !== DRAFT_VERSION || typeof d.savedAt !== "number" || Date.now() - d.savedAt > DRAFT_TTL_MS) {
      removeDraft();
      return null;
    }
    const base = blankValues();
    const dc = (d.company && typeof d.company === "object" ? d.company : {}) as Record<string, unknown>;
    const de = (d.evaluation && typeof d.evaluation === "object" ? d.evaluation : {}) as Record<string, unknown>;

    const company: Dict = { ...base.company };
    for (const k of companyKeys) if (typeof dc[k] === "string") company[k] = str(dc[k]);
    if (!(businessTypes as readonly string[]).includes(g(company, "BusinessType"))) company.BusinessType = "";
    if (company.BusinessType !== "Other") company.BusinessTypeOther = "";

    const evaluation: Dict = { ...base.evaluation };
    for (const k of evaluationKeys) {
      if (DRAFT_SKIP_KEYS.includes(k)) continue;
      let val = str(de[k]);
      if (yesNoKeys.has(k) && !["", "Yes", "No"].includes(val)) val = ""; // field type changed since the draft was saved
      if (dateKeys.has(k) && val && !ISO_DATE_RE.test(val)) val = ""; // e.g. this key used to hold free text
      evaluation[k] = val;
    }

    const contacts: ContactRow[] = (Array.isArray(d.contacts) ? d.contacts : []).slice(0, MAX_CONTACTS).map((r: unknown) => {
      const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
      return { id: nextRowId(), Position: str(o.Position, 200), ContactName: str(o.ContactName, 200), Email: str(o.Email, 200), PhoneNo: str(o.PhoneNo, 50) };
    });
    const customers: CustomerRow[] = (Array.isArray(d.customers) ? d.customers : []).slice(0, MAX_CUSTOMERS).map((r: unknown) => {
      const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
      return { id: nextRowId(), CustomerName: str(o.CustomerName, 200), BusinessPct: str(o.BusinessPct, 10), StartYear: str(o.StartYear, 4) };
    });

    const step = clamp(Number(d.step) || 1, 1, TOTAL_STEPS);
    const maxStep = clamp(Number(d.maxStep) || step, step, TOTAL_STEPS);
    const fileNames = (Array.isArray(d.fileNames) ? d.fileNames : []).filter((x): x is string => typeof x === "string").slice(0, MAX_FILES).map((x) => x.slice(0, 150));

    return {
      values: { company, evaluation, contacts: contacts.length ? contacts : [blankContact()], customers: customers.length ? customers : [blankCustomer()] },
      step,
      maxStep,
      fileNames,
    };
  } catch {
    removeDraft(); // corrupted JSON
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Presentational pieces                                               */
/* ------------------------------------------------------------------ */

const labelCls = "text-sm font-medium text-slate-700";
const invalidCls = "!border-red-500 !bg-red-50 ring-2 ring-red-200";

function Section({
  n,
  title,
  description,
  headingRef,
  children,
}: {
  n: number;
  title: string;
  description?: string;
  headingRef?: React.Ref<HTMLHeadingElement>;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-900 text-sm font-semibold text-brand-300">{n}</span>
        <div>
          <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold text-navy-800 outline-none">
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  required,
  type = "text",
  wide,
  hint,
  error,
  inputMode,
  autoComplete,
  maxLength = 500,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
  wide?: boolean;
  hint?: string;
  error?: string;
  inputMode?: "numeric" | "decimal" | "tel" | "email" | "url" | "text";
  autoComplete?: string;
  maxLength?: number;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={`f-${id}`} className={labelCls}>
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      <input
        id={`f-${id}`}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={hint}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `e-${id}` : undefined}
        className={`input mt-1 ${error ? invalidCls : ""}`}
      />
      {error && (
        <p id={`e-${id}`} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function EvalRow({ f, evaluation, onChange, errors }: { f: EvalField; evaluation: Dict; onChange: (key: string, value: string) => void; errors: Dict }) {
  const err = errors[`ev_${f.key}`];
  const star = f.required ? <span className="text-red-600"> *</span> : null;

  if (f.kind === "yesno") {
    const second = f.ref
      ? { name: `${f.key}_Ref`, placeholder: "Certificate / document ref. & validity" }
      : f.companion
        ? { name: f.companion.key, placeholder: f.companion.placeholder }
        : null;
    return (
      <div className="grid items-end gap-3 border-t border-slate-100 pt-4 first:border-0 first:pt-0 sm:grid-cols-[1fr_8rem_1fr]">
        <span className={labelCls}>
          {f.label}
          {star}
        </span>
        <label className="sr-only" htmlFor={`f-ev_${f.key}`}>
          {f.label}
        </label>
        <select id={`f-ev_${f.key}`} value={g(evaluation, f.key)} onChange={(e) => onChange(f.key, e.target.value)} className="input">
          <option value="">Select</option>
          <option value="Yes">Yes</option>
          <option value="No">No</option>
        </select>
        {second ? (
          <>
            <label className="sr-only" htmlFor={`f-ev_${second.name}`}>
              {f.label}: {second.placeholder}
            </label>
            <input
              id={`f-ev_${second.name}`}
              value={g(evaluation, second.name)}
              onChange={(e) => onChange(second.name, e.target.value)}
              maxLength={500}
              placeholder={second.placeholder}
              className="input"
            />
          </>
        ) : (
          <span />
        )}
      </div>
    );
  }

  const cls = `input mt-1 ${err ? invalidCls : ""}`;
  const errP = (id: string, msg?: string) =>
    msg ? (
      <p id={`e-${id}`} className="mt-1 text-xs font-medium text-red-600">
        {msg}
      </p>
    ) : null;

  // Line with a second input (percentage + expiry date)
  if (f.companion && f.kind === "text") {
    const c = f.companion;
    const cErr = errors[`ev_${c.key}`];
    const dateVal = g(evaluation, c.key);
    const isDate = c.type === "date";
    return (
      <div className="grid gap-3 border-t border-slate-100 pt-4 first:border-0 first:pt-0 sm:grid-cols-[1fr_8rem_1fr] sm:items-start">
        <label htmlFor={`f-ev_${f.key}`} className={`${labelCls} sm:pt-2.5`}>
          {f.label}
          {star}
        </label>
        <div>
          <input
            id={`f-ev_${f.key}`}
            value={g(evaluation, f.key)}
            onChange={(e) => onChange(f.key, e.target.value)}
            maxLength={500}
            placeholder={f.hint}
            inputMode="decimal"
            aria-invalid={err ? true : undefined}
            aria-describedby={err ? `e-ev_${f.key}` : undefined}
            className={`input ${err ? invalidCls : ""}`}
          />
          {errP(`ev_${f.key}`, err)}
        </div>
        <div>
          <input
            id={`f-ev_${c.key}`}
            type={isDate ? "date" : "text"}
            value={dateVal}
            onChange={(e) => onChange(c.key, e.target.value)}
            maxLength={isDate ? 10 : 500}
            placeholder={c.placeholder}
            aria-label={c.label ?? c.placeholder}
            aria-invalid={cErr ? true : undefined}
            aria-describedby={`h-ev_${c.key}`}
            className={`input ${cErr ? invalidCls : ""}`}
          />
          {cErr ? (
            errP(`ev_${c.key}`, cErr)
          ) : (
            <p id={`h-ev_${c.key}`} className={`mt-1 text-xs ${isDate && dateVal && dateVal < todayIso() ? "font-medium text-amber-700" : "text-slate-500"}`}>
              {isDate && dateVal && dateVal < todayIso() ? "This date has passed. Please check it." : (c.label ?? c.placeholder)}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-slate-100 pt-4 first:border-0 first:pt-0">
      <label htmlFor={`f-ev_${f.key}`} className={`${labelCls} block`}>
        {f.label}
        {star}
      </label>
      {f.kind === "textarea" ? (
        <textarea
          id={`f-ev_${f.key}`}
          value={g(evaluation, f.key)}
          onChange={(e) => onChange(f.key, e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder={f.hint}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `e-ev_${f.key}` : undefined}
          className={cls}
        />
      ) : (
        <input
          id={`f-ev_${f.key}`}
          value={g(evaluation, f.key)}
          onChange={(e) => onChange(f.key, e.target.value)}
          maxLength={500}
          placeholder={f.hint}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `e-ev_${f.key}` : undefined}
          className={cls}
        />
      )}
      {errP(`ev_${f.key}`, err)}
    </div>
  );
}

function ReviewBlock({ title, step, onEdit, children }: { title: string; step: number; onEdit: (s: number) => void; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-navy-800">{title}</h4>
        <button type="button" onClick={() => onEdit(step)} className="text-sm font-semibold text-brand-700 hover:text-brand-800">
          Edit
        </button>
      </div>
      <div className="text-sm text-slate-700">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The wizard                                                          */
/* ------------------------------------------------------------------ */

export default function VendorRegistrationForm() {
  // One unified state: stepping back and forth never loses anything (steps only change what is rendered).
  const [values, setValues] = useState<FormValues>(blankValues);
  const [files, setFiles] = useState<Record<string, File[]>>({});
  const [step, setStep] = useState(1);
  const [maxStep, setMaxStep] = useState(1);
  const [errors, setErrors] = useState<Dict>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [alertTick, setAlertTick] = useState(0);
  const [fileError, setFileError] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [submissionId, setSubmissionId] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [restored, setRestored] = useState<{ fileNames: string[] } | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const topRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const didMount = useRef(false);
  const skipScroll = useRef(false);
  const errorsRef = useRef<Dict>({});
  errorsRef.current = errors;
  const latest = useRef({ values, step, maxStep, files, status });
  latest.current = { values, step, maxStep, files, status };

  /* ---- restore the draft once, after mount (never during SSR/hydration) ---- */
  useEffect(() => {
    const d = loadDraft();
    if (d) {
      if (d.step !== 1) skipScroll.current = true; // restoring must not scroll the page
      setValues(d.values);
      setStep(d.step);
      setMaxStep(d.maxStep);
      setRestored({ fileNames: d.fileNames });
    }
    setHydrated(true);
  }, []);

  /* ---- save the draft (debounced; also when the tab is hidden or closed) ---- */
  const persist = useCallback(() => {
    const { values: v, step: s, maxStep: m, files: f, status: st } = latest.current;
    if (st !== "idle" || typeof window === "undefined") return;
    const fileNames = Object.entries(f).flatMap(([slot, list]) => list.map((x) => `${slot}_${x.name}`));
    try {
      if (JSON.stringify(stripIds(v)) === BLANK_JSON && s === 1 && fileNames.length === 0) {
        window.localStorage.removeItem(DRAFT_KEY); // nothing worth keeping
        setSavedAt(null);
        return;
      }
      const evaluation = Object.fromEntries(Object.entries(v.evaluation).filter(([k]) => !DRAFT_SKIP_KEYS.includes(k)));
      const { contacts, customers } = stripIds(v);
      const now = Date.now();
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ v: DRAFT_VERSION, savedAt: now, step: s, maxStep: m, company: v.company, contacts, customers, evaluation, fileNames }),
      ); // files themselves are never stored: only their names, so we can ask the vendor to re-attach them
      setSavedAt(now);
    } catch {
      /* private mode or quota exceeded: the draft is a convenience, the form keeps working */
    }
  }, []);

  useEffect(() => {
    if (!hydrated || status !== "idle") return;
    const t = setTimeout(persist, SAVE_DELAY_MS);
    return () => clearTimeout(t);
  }, [hydrated, status, values, step, maxStep, files, persist]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") persist();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", persist);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", persist);
    };
  }, [persist]);

  /* ---- focus / scroll management ---- */
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    if (skipScroll.current) {
      skipScroll.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (alertTick === 0) return;
    alertRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    const first = Object.keys(errorsRef.current)
      .map((id) => document.getElementById(`f-${id}`))
      .find((el): el is HTMLElement => !!el);
    first?.focus({ preventScroll: true });
  }, [alertTick]);

  useEffect(() => {
    if (status === "sent") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [status]);

  /* ---- state updaters ---- */
  const clearError = (id: string) =>
    setErrors((e) => {
      if (!(id in e)) return e;
      const { [id]: _drop, ...rest } = e;
      return rest;
    });

  const setCompany = (k: string, val: string) => {
    setValues((v) => ({ ...v, company: { ...v.company, [k]: val } }));
    clearError(`co_${k}`);
    setServerError(null);
  };
  const setEval = (k: string, val: string) => {
    setValues((v) => ({ ...v, evaluation: { ...v.evaluation, [k]: val } }));
    clearError(`ev_${k}`);
    setServerError(null);
  };
  const setContact = (id: number, k: (typeof contactKeys)[number], val: string) => {
    setValues((v) => ({ ...v, contacts: v.contacts.map((r) => (r.id === id ? { ...r, [k]: val } : r)) }));
    clearError(`ct_${id}_${k}`);
    clearError(`ct_${id}`);
    clearError("contacts");
  };
  const setCustomer = (id: number, k: "CustomerName" | "BusinessPct" | "StartYear", val: string) => {
    setValues((v) => ({ ...v, customers: v.customers.map((r) => (r.id === id ? { ...r, [k]: val } : r)) }));
    clearError(`cu_${id}_${k}`);
    clearError(`cu_${id}`);
    clearError("customers");
  };

  const goTo = (n: number) => {
    setServerError(null);
    setErrors({});
    setStep(n);
    setMaxStep((m) => Math.max(m, n));
  };
  const showErrors = (e: Dict) => {
    setErrors(e);
    setAlertTick((t) => t + 1);
  };

  function next() {
    const e = validateStep(step, values, files);
    if (Object.keys(e).length) return showErrors(e);
    goTo(step + 1);
  }
  const jumpTo = (n: number) => {
    if (n === step || n > maxStep) return; // forward only to steps already reached
    goTo(n);
  };

  /* ---- files ---- */
  function addFiles(slotKey: string, multiple: boolean, picked: FileList | null) {
    if (!picked || picked.length === 0) return;
    const incoming = Array.from(picked);
    const bad = incoming.find((f) => !(ALLOWED_EXTENSIONS as readonly string[]).includes(f.name.split(".").pop()?.toLowerCase() ?? ""));
    if (bad) return setFileError(`"${bad.name}" is not allowed. Upload PDF, JPG or PNG files only.`);
    const big = incoming.find((f) => f.size > MAX_FILE_BYTES);
    if (big) return setFileError(`"${big.name}" is larger than ${MAX_FILE_BYTES / 1024 / 1024} MB. Please compress it.`);
    const nextFiles = { ...files, [slotKey]: multiple ? [...(files[slotKey] ?? []), ...incoming] : incoming.slice(0, 1) };
    const all = Object.values(nextFiles).flat();
    if (all.length > MAX_FILES) return setFileError(`You can upload up to ${MAX_FILES} files.`);
    if (all.reduce((n, f) => n + f.size, 0) > MAX_TOTAL_BYTES)
      return setFileError(`Total upload size must stay under ${MAX_TOTAL_BYTES / 1024 / 1024} MB. Please compress or remove files.`);
    setFileError("");
    clearError(`doc_${slotKey}`);
    setFiles(nextFiles);
  }
  const removeFile = (slotKey: string, i: number) => {
    setFileError("");
    setFiles((f) => ({ ...f, [slotKey]: (f[slotKey] ?? []).filter((_, j) => j !== i) }));
  };

  /* ---- reset ---- */
  function resetAll() {
    removeDraft();
    setValues(blankValues());
    setFiles({});
    setStep(1);
    setMaxStep(1);
    setErrors({});
    setServerError(null);
    setFileError("");
    setRestored(null);
    setSavedAt(null);
    setConfirmReset(false);
    setStatus("idle");
    setSubmissionId("");
  }

  /* ---- submit ---- */
  async function submit() {
    // Re-check every step: the vendor may have jumped around or edited an earlier step.
    const bad = firstInvalidStep(values, files);
    if (bad) {
      setStep(bad.step);
      return showErrors(bad.errors);
    }

    setStatus("sending");
    setServerError(null);
    setErrors({});

    let documents: VendorDocument[] = [];
    try {
      documents = await Promise.all(
        Object.entries(files).flatMap(([slot, list]) =>
          list.map(async (f) => ({
            fileName: `${slot}_${f.name}`, // <Slot>_<original name>: Power Automate reads the prefix
            contentType: f.type || "application/octet-stream",
            base64Content: await toBase64(f),
          })),
        ),
      );
    } catch {
      setStatus("idle");
      setServerError("One of your files could not be read. Please re-select it and try again.");
      return setAlertTick((t) => t + 1);
    }

    const trim = (d: Dict) => Object.fromEntries(Object.entries(d).map(([k, x]) => [k, x.trim()]));
    const company = trim(values.company);
    if (company.BusinessType !== "Other") company.BusinessTypeOther = "";
    const evaluation = trim(values.evaluation);

    const payload = {
      botcheck: String(new FormData(formRef.current ?? undefined).get("botcheck") ?? ""),
      company,
      contacts: values.contacts
        .filter((r) => contactKeys.some((k) => r[k].trim()))
        .map(({ Position, ContactName, Email, PhoneNo }) => ({ Position: Position.trim(), ContactName: ContactName.trim(), Email: Email.trim(), PhoneNo: PhoneNo.trim() })),
      topCustomers: values.customers
        .filter((r) => [r.CustomerName, r.BusinessPct, r.StartYear].some((x) => x.trim()))
        .map((r, i) => ({ Rank: String(i + 1), CustomerName: r.CustomerName.trim(), BusinessPct: r.BusinessPct.trim(), StartYear: r.StartYear.trim() })),
      evaluation,
      documents,
    };

    try {
      const res = await fetch("/api/vendor-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        setStatus("idle"); // data stays in state, so nothing the vendor typed is lost
        const msg: string = json.message ?? `Something went wrong. Please try again or contact ${VENDOR_CONTACT_EMAIL}.`;
        const f: string | undefined = typeof json.field === "string" ? json.field : undefined;
        let target: number | undefined;
        let fieldId = "";
        if (f && (companyKeys as readonly string[]).includes(f)) {
          target = 1;
          fieldId = `co_${f}`;
        } else if (f && evaluationKeys.includes(f)) {
          target = stepOfEvalKey(f);
          fieldId = `ev_${f}`;
        } else if (f === "documents") target = 6;
        if (target) setStep(target);
        setErrors(fieldId ? { [fieldId]: msg } : {});
        setServerError(msg);
        setAlertTick((t) => t + 1);
        return;
      }
      removeDraft();
      setSavedAt(null);
      setSubmissionId(typeof json.SubmissionID === "string" || typeof json.SubmissionID === "number" ? String(json.SubmissionID) : "");
      setStatus("sent");
    } catch {
      setStatus("idle");
      setServerError(`Network error. Everything you entered is still here. Please try again or contact ${VENDOR_CONTACT_EMAIL}.`);
      setAlertTick((t) => t + 1);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // Enter in a field moves to the next step; only step 6 submits
    if (status === "sending") return;
    if (step < TOTAL_STEPS) next();
    else void submit();
  }

  /* ---- success ---- */
  if (status === "sent") {
    return (
      <div role="status" className="mx-auto max-w-xl rounded-xl border border-brand-100 bg-brand-50 p-10 text-center">
        <CheckCircle2 className="mx-auto text-brand-600" size={44} aria-hidden />
        <h2 className="mt-4 text-2xl font-semibold text-navy-800">Registration submitted</h2>
        <p className="mt-2 text-slate-700">
          Thank you. Our Procurement team will review your details and contact you at the email address you provided.
        </p>
        {submissionId && (
          <p className="mt-4 text-sm text-slate-600">
            Your reference: <span className="rounded bg-white px-2 py-1 font-mono font-semibold text-navy-800">{submissionId}</span>
            <br />
            Please keep it when contacting us.
          </p>
        )}
        <button type="button" onClick={resetAll} className="btn-outline-dark mt-6">
          Register another company
        </button>
      </div>
    );
  }

  /* ---- render helpers ---- */
  const errorCount = Object.keys(errors).length;
  const answered = [...yesNoKeys].filter((k) => g(values.evaluation, k)).length;
  const attached = Object.entries(files).flatMap(([slot, list]) => list.map((f) => ({ slot, f })));
  const savedLabel = savedAt ? new Date(savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-6">
      {/* honeypot field for basic bot filtering (read on submit, never shown) */}
      <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      {/* progress */}
      <div ref={topRef} className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <ol className="hidden grid-cols-6 gap-2 sm:grid" aria-label="Registration progress">
          {STEPS.map((s, i) => {
            const n = i + 1;
            const done = n < step || (n <= maxStep && n !== step);
            const current = n === step;
            const reachable = n <= maxStep && !current;
            return (
              <li key={s.short} className="min-w-0">
                <button
                  type="button"
                  onClick={() => jumpTo(n)}
                  disabled={!reachable}
                  aria-current={current ? "step" : undefined}
                  className="flex w-full flex-col items-center gap-1.5 text-center disabled:cursor-default"
                >
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-full text-sm font-semibold transition-colors ${
                      current ? "bg-brand-600 text-white ring-4 ring-brand-100" : done ? "bg-navy-900 text-brand-300" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {done && !current ? <Check size={16} aria-hidden /> : n}
                  </span>
                  <span className={`truncate text-xs font-medium ${current ? "text-navy-800" : "text-slate-500"}`}>{s.short}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="sm:hidden">
          <p className="text-sm font-semibold text-navy-800">
            Step {step} of {TOTAL_STEPS}: {STEPS[step - 1]?.short}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200" aria-hidden>
            <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${(step / TOTAL_STEPS) * 100}%` }} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>{savedLabel ? `Draft saved on this device at ${savedLabel}` : "Your progress is saved on this device as you type."}</span>
          {confirmReset ? (
            <span className="flex items-center gap-3">
              <span className="font-medium text-slate-700">Clear everything you entered?</span>
              <button type="button" onClick={resetAll} className="font-semibold text-red-600 hover:text-red-700">
                Yes, clear
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="font-semibold text-slate-600 hover:text-slate-800">
                Cancel
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-red-600">
              <RotateCcw size={12} aria-hidden /> Clear draft / reset form
            </button>
          )}
        </div>
      </div>

      {restored && (
        <div role="status" className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-navy-800">
          <CheckCircle2 className="mt-0.5 shrink-0 text-brand-600" size={18} aria-hidden />
          <p className="flex-1">
            We restored your saved draft. Text fields were restored, but files cannot be saved in the browser, so please re-attach your supporting documents on
            Step 6.
            {restored.fileNames.length > 0 && <span className="mt-1 block text-slate-600">Previously attached: {restored.fileNames.join(", ")}</span>}
          </p>
          <button type="button" onClick={() => setRestored(null)} aria-label="Dismiss" className="text-slate-500 hover:text-slate-800">
            <X size={16} aria-hidden />
          </button>
        </div>
      )}

      {(errorCount > 0 || serverError) && (
        <div ref={alertRef} role="alert" className="flex scroll-mt-24 items-start gap-3 rounded-xl border-2 border-amber-400 bg-amber-50 p-4 text-amber-900">
          <AlertTriangle className="mt-0.5 shrink-0" size={22} aria-hidden />
          <div>
            <p className="font-semibold">{serverError ? (errors.co_CRNumber ? "Registration not accepted" : "We could not submit your registration") : "Please check this step"}</p>
            <p className="mt-0.5 text-sm">
              {serverError ?? `${errorCount} ${errorCount === 1 ? "item needs" : "items need"} your attention. The fields are highlighted below.`}
            </p>
          </div>
        </div>
      )}

      {/* ---------------- Step 1 ---------------- */}
      {step === 1 && (
        <Section n={1} title={STEPS[0].title} headingRef={headingRef}>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id="co_RegisteredCompanyName" label="Registered company name" required wide value={g(values.company, "RegisteredCompanyName")} onChange={(v) => setCompany("RegisteredCompanyName", v)} error={errors.co_RegisteredCompanyName} autoComplete="organization" />
            <TextField id="co_ParentCompany" label="Parent company" value={g(values.company, "ParentCompany")} onChange={(v) => setCompany("ParentCompany", v)} />
            <TextField id="co_Affiliates" label="Affiliates" value={g(values.company, "Affiliates")} onChange={(v) => setCompany("Affiliates", v)} />
            <TextField id="co_CRNumber" label="Commercial Registration (CR) number" required value={g(values.company, "CRNumber")} onChange={(v) => setCompany("CRNumber", v)} error={errors.co_CRNumber} inputMode="numeric" />
            <TextField id="co_VATNumber" label="VAT number" required value={g(values.company, "VATNumber")} onChange={(v) => setCompany("VATNumber", v)} error={errors.co_VATNumber} inputMode="numeric" />
            <TextField id="co_Website" label="Website" hint="www.example.com" value={g(values.company, "Website")} onChange={(v) => setCompany("Website", v)} error={errors.co_Website} inputMode="url" autoComplete="url" />
            <TextField id="co_CompanyEmail" label="Company email" type="email" required value={g(values.company, "CompanyEmail")} onChange={(v) => setCompany("CompanyEmail", v)} error={errors.co_CompanyEmail} inputMode="email" autoComplete="email" />
            <TextField id="co_PhoneNo" label="Phone number" type="tel" required value={g(values.company, "PhoneNo")} onChange={(v) => setCompany("PhoneNo", v)} error={errors.co_PhoneNo} inputMode="tel" autoComplete="tel" />
            <TextField id="co_FaxNo" label="Fax number" type="tel" value={g(values.company, "FaxNo")} onChange={(v) => setCompany("FaxNo", v)} error={errors.co_FaxNo} inputMode="tel" />
            <TextField id="co_YearEstablished" label="Year established" required hint="e.g. 2005" value={g(values.company, "YearEstablished")} onChange={(v) => setCompany("YearEstablished", v)} error={errors.co_YearEstablished} inputMode="numeric" maxLength={4} />
            <TextField id="co_EmployeeCount" label="Number of employees" required value={g(values.company, "EmployeeCount")} onChange={(v) => setCompany("EmployeeCount", v)} error={errors.co_EmployeeCount} inputMode="numeric" maxLength={7} />
            <div>
              <label htmlFor="f-co_BusinessType" className={labelCls}>
                Business type
              </label>
              <select id="f-co_BusinessType" value={g(values.company, "BusinessType")} onChange={(e) => setCompany("BusinessType", e.target.value)} className="input mt-1">
                <option value="">Select</option>
                {businessTypes.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            {g(values.company, "BusinessType") === "Other" && (
              <TextField id="co_BusinessTypeOther" label="Please specify" value={g(values.company, "BusinessTypeOther")} onChange={(v) => setCompany("BusinessTypeOther", v)} error={errors.co_BusinessTypeOther} />
            )}
          </div>

          <h3 className="mt-8 text-base font-semibold text-navy-800">National address</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField id="co_BuildingNo" label="Building number" value={g(values.company, "BuildingNo")} onChange={(v) => setCompany("BuildingNo", v)} inputMode="numeric" />
            <TextField id="co_Street" label="Street" value={g(values.company, "Street")} onChange={(v) => setCompany("Street", v)} autoComplete="address-line1" />
            <TextField id="co_SecondaryNo" label="Secondary number" value={g(values.company, "SecondaryNo")} onChange={(v) => setCompany("SecondaryNo", v)} inputMode="numeric" />
            <TextField id="co_PostalCode" label="Postal code" value={g(values.company, "PostalCode")} onChange={(v) => setCompany("PostalCode", v)} inputMode="numeric" autoComplete="postal-code" />
            <TextField id="co_City" label="City" value={g(values.company, "City")} onChange={(v) => setCompany("City", v)} autoComplete="address-level2" />
            <TextField id="co_District" label="District" value={g(values.company, "District")} onChange={(v) => setCompany("District", v)} />
            <TextField id="co_Country" label="Country" value={g(values.company, "Country")} onChange={(v) => setCompany("Country", v)} autoComplete="country-name" />
          </div>
        </Section>
      )}

      {/* ---------------- Step 2 ---------------- */}
      {step === 2 && (
        <Section n={2} title={STEPS[1].title} description="Add the people we should contact about your registration and orders. At least one contact is required." headingRef={headingRef}>
          {errors.contacts && <p className="mb-3 text-sm font-medium text-red-600">{errors.contacts}</p>}
          <div className="space-y-4">
            {values.contacts.map((c, i) => (
              <div key={c.id} className={`rounded-lg border bg-slate-50/60 p-4 ${errors[`ct_${c.id}`] ? "border-red-400" : "border-slate-200"}`}>
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-navy-800">Contact {i + 1}</p>
                  {values.contacts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setValues((v) => ({ ...v, contacts: v.contacts.filter((r) => r.id !== c.id) }))}
                      className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                      aria-label={`Remove contact ${i + 1}`}
                    >
                      <Trash2 size={14} aria-hidden /> Remove
                    </button>
                  )}
                </div>
                {errors[`ct_${c.id}`] && <p className="mb-3 text-sm font-medium text-red-600">{errors[`ct_${c.id}`]}</p>}
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField id={`ct_${c.id}_Position`} label="Position" value={c.Position} onChange={(v) => setContact(c.id, "Position", v)} maxLength={200} />
                  <TextField id={`ct_${c.id}_ContactName`} label="Contact name" value={c.ContactName} onChange={(v) => setContact(c.id, "ContactName", v)} error={errors[`ct_${c.id}_ContactName`]} maxLength={200} />
                  <TextField id={`ct_${c.id}_Email`} label="Email" type="email" value={c.Email} onChange={(v) => setContact(c.id, "Email", v)} error={errors[`ct_${c.id}_Email`]} inputMode="email" maxLength={200} />
                  <TextField id={`ct_${c.id}_PhoneNo`} label="Phone number" type="tel" value={c.PhoneNo} onChange={(v) => setContact(c.id, "PhoneNo", v)} error={errors[`ct_${c.id}_PhoneNo`]} inputMode="tel" maxLength={50} />
                </div>
              </div>
            ))}
          </div>
          {values.contacts.length < MAX_CONTACTS && (
            <button type="button" onClick={() => setValues((v) => ({ ...v, contacts: [...v.contacts, blankContact()] }))} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800">
              <Plus size={16} aria-hidden /> Add contact
            </button>
          )}
        </Section>
      )}

      {/* ---------------- Step 3 ---------------- */}
      {step === 3 && (
        <Section n={3} title={STEPS[2].title} description="Your main customers, ranked by share of business. Up to 5 customers; you may leave this blank if it does not apply." headingRef={headingRef}>
          {errors.customers && <p className="mb-3 text-sm font-medium text-red-600">{errors.customers}</p>}
          <div className="space-y-4">
            {values.customers.map((c, i) => (
              <div key={c.id} className={`rounded-lg border bg-slate-50/60 p-4 ${errors[`cu_${c.id}`] ? "border-red-400" : "border-slate-200"}`}>
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-navy-800">Customer #{i + 1}</p>
                  {values.customers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setValues((v) => ({ ...v, customers: v.customers.filter((r) => r.id !== c.id) }))}
                      className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                      aria-label={`Remove customer ${i + 1}`}
                    >
                      <Trash2 size={14} aria-hidden /> Remove
                    </button>
                  )}
                </div>
                {errors[`cu_${c.id}`] && <p className="mb-3 text-sm font-medium text-red-600">{errors[`cu_${c.id}`]}</p>}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <TextField id={`cu_${c.id}_CustomerName`} label="Customer name" value={c.CustomerName} onChange={(v) => setCustomer(c.id, "CustomerName", v)} error={errors[`cu_${c.id}_CustomerName`]} maxLength={200} />
                  </div>
                  <TextField id={`cu_${c.id}_BusinessPct`} label="% of your business" hint="e.g. 25" value={c.BusinessPct} onChange={(v) => setCustomer(c.id, "BusinessPct", v)} error={errors[`cu_${c.id}_BusinessPct`]} inputMode="decimal" maxLength={10} />
                  <TextField id={`cu_${c.id}_StartYear`} label="Customer since (year)" hint="e.g. 2018" value={c.StartYear} onChange={(v) => setCustomer(c.id, "StartYear", v)} error={errors[`cu_${c.id}_StartYear`]} inputMode="numeric" maxLength={4} />
                </div>
              </div>
            ))}
          </div>
          {values.customers.length < MAX_CUSTOMERS && (
            <button type="button" onClick={() => setValues((v) => ({ ...v, customers: [...v.customers, blankCustomer()] }))} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800">
              <Plus size={16} aria-hidden /> Add customer
            </button>
          )}
        </Section>
      )}

      {/* ---------------- Steps 4 and 5 ---------------- */}
      {(step === 4 || step === 5) && (
        <Section
          n={step}
          title={STEPS[step - 1]?.title ?? ""}
          description={step === 4 ? "Select Yes or No and give a certificate or document reference and validity where you have one." : "Complete the local content, Saudization, payment and banking details, then sign off. Fields marked * are required."}
          headingRef={headingRef}
        >
          <div className="space-y-8">
            {groupsForStep(step as 4 | 5).map((grp) => (
              <div key={grp.id}>
                <h3 className="text-base font-semibold text-navy-800">{grp.title}</h3>
                {grp.description && <p className="mt-0.5 text-sm text-slate-600">{grp.description}</p>}
                <div className="mt-4 space-y-4 rounded-lg border border-slate-200 p-4">
                  {grp.fields.map((f) => (
                    <EvalRow key={f.key} f={f} evaluation={values.evaluation} onChange={setEval} errors={errors} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* ---------------- Step 6 ---------------- */}
      {step === 6 && (
        <>
          <Section n={6} title={STEPS[5].title} description={`PDF, JPG or PNG. Up to ${MAX_FILE_BYTES / 1024 / 1024} MB per file and ${MAX_TOTAL_BYTES / 1024 / 1024} MB in total. Documents marked * are required.`} headingRef={headingRef}>
            {restored && restored.fileNames.length > 0 && attached.length === 0 && (
              <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Please attach your files again: {restored.fileNames.join(", ")}</p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {documentSlots.map((slot) => {
                const list = files[slot.key] ?? [];
                return (
                  <div key={slot.key} className="rounded-lg border border-slate-200 p-4">
                    <p className={labelCls}>
                      {slot.label}
                      {slot.required && <span className="text-red-600"> *</span>}
                    </p>
                    <label className={`mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed px-3 py-4 ${errors[`doc_${slot.key}`] ? "border-red-500 bg-red-50" : "border-slate-300"} text-sm font-medium text-brand-700 transition-colors hover:border-brand-400 hover:bg-brand-50 focus-within:outline focus-within:outline-2 focus-within:outline-brand-400`}>
                      <UploadCloud size={18} aria-hidden />
                      {list.length && !slot.multiple ? "Replace file" : slot.multiple ? "Choose files" : "Choose file"}
                      <input
                        id={`f-doc_${slot.key}`}
                        type="file"
                        multiple={slot.multiple}
                        accept=".pdf,.jpg,.jpeg,.png"
                        className="sr-only"
                        onChange={(e) => {
                          addFiles(slot.key, slot.multiple, e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {errors[`doc_${slot.key}`] && <p className="mt-2 text-xs font-medium text-red-600">{errors[`doc_${slot.key}`]}</p>}
                    {list.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {list.map((f, i) => (
                          <li key={`${f.name}-${i}`} className="flex items-center gap-2 rounded-md bg-slate-50 px-2.5 py-1.5 text-sm text-slate-700">
                            <FileText size={15} className="shrink-0 text-brand-600" aria-hidden />
                            <span className="min-w-0 flex-1 truncate">{f.name}</span>
                            <span className="shrink-0 text-xs text-slate-500">{fmtSize(f.size)}</span>
                            <button type="button" onClick={() => removeFile(slot.key, i)} aria-label={`Remove ${f.name}`} className="shrink-0 text-slate-400 hover:text-red-600">
                              <X size={15} aria-hidden />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
            {fileError && (
              <p role="alert" className="mt-3 text-sm font-medium text-red-600">
                {fileError}
              </p>
            )}
          </Section>

          <section className="card p-6 sm:p-8" aria-labelledby="review-heading">
            <h2 id="review-heading" className="text-xl font-semibold text-navy-800">
              Review before you submit
            </h2>
            <p className="mt-1 text-sm text-slate-600">Check the key details below. Use Edit to go back to any step; nothing you entered is lost.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <ReviewBlock title="Company" step={1} onEdit={goTo}>
                <dl className="space-y-0.5">
                  <div><dt className="inline text-slate-500">Name: </dt><dd className="inline">{g(values.company, "RegisteredCompanyName") || "-"}</dd></div>
                  <div><dt className="inline text-slate-500">CR / VAT: </dt><dd className="inline">{g(values.company, "CRNumber") || "-"} / {g(values.company, "VATNumber") || "-"}</dd></div>
                  <div><dt className="inline text-slate-500">Email: </dt><dd className="inline">{g(values.company, "CompanyEmail") || "-"}</dd></div>
                  <div><dt className="inline text-slate-500">Phone: </dt><dd className="inline">{g(values.company, "PhoneNo") || "-"}</dd></div>
                  <div><dt className="inline text-slate-500">Location: </dt><dd className="inline">{[g(values.company, "City"), g(values.company, "Country")].filter(Boolean).join(", ") || "-"}</dd></div>
                </dl>
              </ReviewBlock>
              <ReviewBlock title="Contacts" step={2} onEdit={goTo}>
                {values.contacts.filter((r) => r.ContactName.trim()).map((r) => (
                  <p key={r.id}>{r.ContactName}{r.Position ? `, ${r.Position}` : ""}</p>
                ))}
                {!values.contacts.some((r) => r.ContactName.trim()) && <p className="text-slate-500">None added</p>}
              </ReviewBlock>
              <ReviewBlock title="Top customers" step={3} onEdit={goTo}>
                {values.customers.filter((r) => r.CustomerName.trim()).map((r) => (
                  <p key={r.id}>{r.CustomerName}{r.BusinessPct ? ` (${r.BusinessPct}%)` : ""}</p>
                ))}
                {!values.customers.some((r) => r.CustomerName.trim()) && <p className="text-slate-500">None added</p>}
              </ReviewBlock>
              <ReviewBlock title="Approvals, HSE & quality" step={4} onEdit={goTo}>
                <p>{answered} of {yesNoKeys.size} Yes/No questions answered</p>
                <p>Aramco approved: {g(values.evaluation, "ApprovedByAramco") || "-"}</p>
                <p>SABIC approved: {g(values.evaluation, "ApprovedBySabic") || "-"}</p>
              </ReviewBlock>
              <ReviewBlock title="Local content & banking" step={5} onEdit={goTo}>
                {certificatePairs.map((p) => (
                  <p key={p.cert}>
                    {p.label}: {g(values.evaluation, p.cert) || "-"}
                    {g(values.evaluation, p.pct) ? `, ${g(values.evaluation, p.pct)}%` : ""}
                    {g(values.evaluation, p.expiry) ? `, expires ${g(values.evaluation, p.expiry)}` : ""}
                  </p>
                ))}
                <p>Payment terms: {g(values.evaluation, "PaymentTerms") || "-"}</p>
                <p>Bank: {g(values.evaluation, "BankName") || "-"}</p>
                <p>IBAN: {g(values.evaluation, "BankIBAN") ? maskIban(g(values.evaluation, "BankIBAN")) : "-"}</p>
                <p>Submitted by: {g(values.evaluation, "PreparedBy_Supplier") || "-"}</p>
              </ReviewBlock>
              <div className="rounded-lg border border-slate-200 p-4">
                <h4 className="mb-2 text-sm font-semibold text-navy-800">Documents</h4>
                <ul className="space-y-0.5 text-sm text-slate-700">
                  {documentSlots.map((s) => {
                    const n = (files[s.key] ?? []).length;
                    return (
                      <li key={s.key} className="flex justify-between gap-3">
                        <span>{s.label}</span>
                        <span className={n ? "font-medium text-brand-700" : s.required ? "font-medium text-red-600" : "text-slate-500"}>
                          {n ? `${n} attached` : s.required ? "Required: not attached" : "Not attached"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </section>
        </>
      )}

      {/* navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-md text-sm text-slate-600">
          Form FM/PU/17 Rev 03. Fields marked <span className="text-red-600">*</span> are required. By submitting you confirm the information is accurate.
          Questions? {VENDOR_CONTACT_EMAIL}
        </p>
        <div className="flex items-center gap-3">
          {step > 1 && (
            <button type="button" onClick={() => goTo(step - 1)} disabled={status === "sending"} className="btn-outline-dark">
              <ArrowLeft size={16} aria-hidden /> Previous
            </button>
          )}
          {step < TOTAL_STEPS ? (
            <button type="submit" className="btn-primary">
              Next <ArrowRight size={16} aria-hidden />
            </button>
          ) : (
            <button type="submit" disabled={status === "sending"} className="btn-primary disabled:opacity-60">
              {status === "sending" && <Loader2 className="animate-spin" size={16} aria-hidden />}
              {status === "sending" ? "Submitting..." : "Submit registration"}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

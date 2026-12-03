"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, FileText, Loader2, Plus, Trash2, UploadCloud, X } from "lucide-react";
import {
  ALLOWED_EXTENSIONS,
  MAX_FILES,
  MAX_FILE_BYTES,
  MAX_TOTAL_BYTES,
  VENDOR_CONTACT_EMAIL,
  documentSlots,
  type VendorDocument,
  businessTypes,
  companyKeys,
  evaluationGroups,
  evaluationKeys,
  type EvalField,
} from "@/lib/vendor-registration";

type Status = "idle" | "sending" | "sent" | "error";
type ContactRow = { id: number; Position: string; ContactName: string; Email: string; PhoneNo: string };
type CustomerRow = { id: number; CustomerName: string; BusinessPct: string; StartYear: string };

const MAX_CONTACTS = 6;
const MAX_CUSTOMERS = 5;

const fmtSize = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

const labelCls = "text-sm font-medium text-slate-700";
const invalidCls = "!border-red-500 !bg-red-50 ring-2 ring-red-200";

function Section({ n, title, description, children }: { n: number; title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="card p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-900 text-sm font-semibold text-brand-300">{n}</span>
        <div>
          <h2 className="text-xl font-semibold text-navy-800">{title}</h2>
          {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Field({
  name,
  label,
  ns = "co",
  required,
  type = "text",
  defaultValue,
  wide,
  hint,
  invalid,
  inputMode,
  autoComplete,
}: {
  name: string;
  label: string;
  ns?: "co" | "ev";
  required?: boolean;
  type?: string;
  defaultValue?: string;
  wide?: boolean;
  hint?: string;
  invalid?: boolean;
  inputMode?: "numeric" | "tel" | "email" | "url" | "text";
  autoComplete?: string;
}) {
  return (
    <label className={`${labelCls} ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      {required && <span className="text-red-600"> *</span>}
      <input
        name={`${ns}_${name}`}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={hint}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={500}
        aria-invalid={invalid || undefined}
        className={`input mt-1 ${invalid ? invalidCls : ""}`}
      />
    </label>
  );
}

function EvalRow({ f, invalid }: { f: EvalField; invalid?: boolean }) {
  if (f.kind === "yesno") {
    const second = f.ref
      ? { name: `${f.key}_Ref`, placeholder: "Certificate / document ref. & validity" }
      : f.companion
        ? { name: f.companion.key, placeholder: f.companion.placeholder }
        : null;
    return (
      <div className="grid items-end gap-3 border-t border-slate-100 pt-4 first:border-0 first:pt-0 sm:grid-cols-[1fr_8rem_1fr]">
        <span className={labelCls}>{f.label}</span>
        <label className="sr-only" htmlFor={`ev_${f.key}`}>
          {f.label}
        </label>
        <select id={`ev_${f.key}`} name={`ev_${f.key}`} defaultValue="" className="input">
          <option value="">Select</option>
          <option value="Yes">Yes</option>
          <option value="No">No</option>
        </select>
        {second ? (
          <>
            <label className="sr-only" htmlFor={`ev_${second.name}`}>
              {f.label}: {second.placeholder}
            </label>
            <input id={`ev_${second.name}`} name={`ev_${second.name}`} maxLength={500} placeholder={second.placeholder} className="input" />
          </>
        ) : (
          <span />
        )}
      </div>
    );
  }
  const cls = `input mt-1 ${invalid ? invalidCls : ""}`;
  return (
    <label className={`${labelCls} block border-t border-slate-100 pt-4 first:border-0 first:pt-0`}>
      {f.label}
      {f.kind === "textarea" ? (
        <textarea name={`ev_${f.key}`} rows={3} maxLength={2000} placeholder={f.hint} className={cls} />
      ) : (
        <input name={`ev_${f.key}`} maxLength={500} placeholder={f.hint} aria-invalid={invalid || undefined} className={cls} />
      )}
    </label>
  );
}

export default function VendorRegistrationForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [invalidField, setInvalidField] = useState("");
  const [businessType, setBusinessType] = useState("");
  const nextId = useRef(2);
  const bannerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [files, setFiles] = useState<Record<string, File[]>>({});
  const [fileError, setFileError] = useState("");
  const [contacts, setContacts] = useState<ContactRow[]>([{ id: 1, Position: "", ContactName: "", Email: "", PhoneNo: "" }]);
  const [customers, setCustomers] = useState<CustomerRow[]>([{ id: 1, CustomerName: "", BusinessPct: "", StartYear: "" }]);

  useEffect(() => {
    if (status === "error") {
      bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (invalidField) ((formRef.current?.elements.namedItem(`co_${invalidField}`) ?? formRef.current?.elements.namedItem(`ev_${invalidField}`)) as HTMLElement | null)?.focus({ preventScroll: true });
    }
    if (status === "sent") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [status, invalidField]);

  const updateContact = (id: number, k: keyof Omit<ContactRow, "id">, v: string) =>
    setContacts((rows) => rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)));
  const updateCustomer = (id: number, k: keyof Omit<CustomerRow, "id">, v: string) =>
    setCustomers((rows) => rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)));

  function addFiles(slotKey: string, multiple: boolean, picked: FileList | null) {
    if (!picked || picked.length === 0) return;
    const incoming = Array.from(picked);
    const bad = incoming.find((f) => !(ALLOWED_EXTENSIONS as readonly string[]).includes(f.name.split(".").pop()?.toLowerCase() ?? ""));
    if (bad) return setFileError(`"${bad.name}" is not allowed. Upload PDF, JPG or PNG files only.`);
    const big = incoming.find((f) => f.size > MAX_FILE_BYTES);
    if (big) return setFileError(`"${big.name}" is larger than ${MAX_FILE_BYTES / 1024 / 1024} MB. Please compress it.`);
    const next = { ...files, [slotKey]: multiple ? [...(files[slotKey] ?? []), ...incoming] : incoming.slice(0, 1) };
    const all = Object.values(next).flat();
    if (all.length > MAX_FILES) return setFileError(`You can upload up to ${MAX_FILES} files.`);
    if (all.reduce((n, f) => n + f.size, 0) > MAX_TOTAL_BYTES)
      return setFileError(`Total upload size must stay under ${MAX_TOTAL_BYTES / 1024 / 1024} MB. Please compress or remove files.`);
    setFileError("");
    setFiles(next);
  }
  const removeFile = (slotKey: string, i: number) => {
    setFileError("");
    setFiles((f) => ({ ...f, [slotKey]: (f[slotKey] ?? []).filter((_, j) => j !== i) }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setMessage("");
    setInvalidField("");

    const fd = new FormData(e.currentTarget);
    const val = (k: string) => String(fd.get(k) ?? "").trim();

    const company = Object.fromEntries(companyKeys.map((k) => [k, val(`co_${k}`)]));
    if (company.BusinessType !== "Other") company.BusinessTypeOther = "";
    const evaluation = Object.fromEntries(evaluationKeys.map((k) => [k, val(`ev_${k}`)]));

    let documents: VendorDocument[] = [];
    try {
      documents = await Promise.all(
        Object.entries(files).flatMap(([slot, list]) =>
          list.map(async (f) => ({
            fileName: `${slot}_${f.name}`, // slot prefix tells the team which document it is
            contentType: f.type || "application/octet-stream",
            base64Content: await toBase64(f),
          })),
        ),
      );
    } catch {
      setMessage("One of your files could not be read. Please re-select it and try again.");
      setStatus("error");
      return;
    }

    const payload = {
      botcheck: val("botcheck"),
      company,
      contacts: contacts.map(({ Position, ContactName, Email, PhoneNo }) => ({ Position, ContactName, Email, PhoneNo })),
      topCustomers: customers.map(({ CustomerName, BusinessPct, StartYear }, i) => ({
        Rank: String(i + 1),
        CustomerName,
        BusinessPct,
        StartYear,
      })),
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
        setMessage(json.message ?? `Something went wrong. Please try again or contact ${VENDOR_CONTACT_EMAIL}.`);
        setInvalidField(json.field ?? "");
        setStatus("error");
        return;
      }
      setStatus("sent");
    } catch {
      setMessage(`Network error. Your details are still on this page. Please try again or contact ${VENDOR_CONTACT_EMAIL}.`);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="mx-auto max-w-xl rounded-xl border border-brand-100 bg-brand-50 p-10 text-center">
        <CheckCircle2 className="mx-auto text-brand-600" size={44} aria-hidden />
        <h2 className="mt-4 text-2xl font-semibold text-navy-800">Registration submitted</h2>
        <p className="mt-2 text-slate-700">
          Thank you. Our Procurement team will review your details and contact you at the email address you provided.
        </p>
      </div>
    );
  }

  const inv = (k: string) => invalidField === k;

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onChange={(e) => {
        const n = (e.target as unknown as HTMLInputElement).name;
        if (invalidField && (n === `co_${invalidField}` || n === `ev_${invalidField}`)) setInvalidField("");
      }}
      className="space-y-6"
    >
      {/* honeypot field for basic bot filtering */}
      <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      {status === "error" && (
        <div
          ref={bannerRef}
          role="alert"
          className="flex items-start gap-3 rounded-xl border-2 border-amber-400 bg-amber-50 p-4 text-amber-900"
        >
          <AlertTriangle className="mt-0.5 shrink-0" size={22} aria-hidden />
          <div>
            <p className="font-semibold">{invalidField === "CRNumber" ? "Registration not accepted" : "Please check your submission"}</p>
            <p className="mt-0.5 text-sm">{message}</p>
          </div>
        </div>
      )}

      <Section n={1} title="Company information">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="RegisteredCompanyName" label="Registered company name" required wide invalid={inv("RegisteredCompanyName")} autoComplete="organization" />
          <Field name="ParentCompany" label="Parent company" />
          <Field name="Affiliates" label="Affiliates" />
          <Field
            name="CRNumber"
            label="Commercial Registration (CR) number"
            required
            invalid={inv("CRNumber")}
            inputMode="numeric"
          />
          <Field name="VATNumber" label="VAT number" required invalid={inv("VATNumber")} inputMode="numeric" />
          <Field name="Website" label="Website" type="text" hint="www.example.com" inputMode="url" autoComplete="url" />
          <Field name="CompanyEmail" label="Company email" type="email" required invalid={inv("CompanyEmail")} inputMode="email" autoComplete="email" />
          <Field name="PhoneNo" label="Phone number" type="tel" required invalid={inv("PhoneNo")} inputMode="tel" autoComplete="tel" />
          <Field name="FaxNo" label="Fax number" type="tel" inputMode="tel" />
          <Field name="YearEstablished" label="Year established" required inputMode="numeric" hint="e.g. 2005" />
          <Field name="EmployeeCount" label="Number of employees" required inputMode="numeric" />
          <label className={labelCls}>
            Business type
            <select
              name="co_BusinessType"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="input mt-1"
            >
              <option value="">Select</option>
              {businessTypes.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>
          {businessType === "Other" && <Field name="BusinessTypeOther" label="Please specify" />}
        </div>
      </Section>

      <Section n={2} title="National address">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="BuildingNo" label="Building number" inputMode="numeric" />
          <Field name="Street" label="Street" autoComplete="address-line1" />
          <Field name="SecondaryNo" label="Secondary number" inputMode="numeric" />
          <Field name="PostalCode" label="Postal code" inputMode="numeric" autoComplete="postal-code" />
          <Field name="City" label="City" autoComplete="address-level2" />
          <Field name="District" label="District" />
          <Field name="Country" label="Country" defaultValue="Saudi Arabia" autoComplete="country-name" />
        </div>
      </Section>

      <Section n={3} title="Key contacts" description="Add the people we should contact about your registration and orders.">
        <div className="space-y-4">
          {contacts.map((c, i) => (
            <div key={c.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-navy-800">Contact {i + 1}</p>
                {contacts.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setContacts((rows) => rows.filter((r) => r.id !== c.id))}
                    className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                    aria-label={`Remove contact ${i + 1}`}
                  >
                    <Trash2 size={14} aria-hidden /> Remove
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={labelCls}>
                  Position
                  <input value={c.Position} onChange={(e) => updateContact(c.id, "Position", e.target.value)} maxLength={200} className="input mt-1" />
                </label>
                <label className={labelCls}>
                  Contact name
                  <input value={c.ContactName} onChange={(e) => updateContact(c.id, "ContactName", e.target.value)} maxLength={200} className="input mt-1" />
                </label>
                <label className={labelCls}>
                  Email
                  <input type="email" value={c.Email} onChange={(e) => updateContact(c.id, "Email", e.target.value)} maxLength={200} className="input mt-1" />
                </label>
                <label className={labelCls}>
                  Phone number
                  <input type="tel" value={c.PhoneNo} onChange={(e) => updateContact(c.id, "PhoneNo", e.target.value)} maxLength={50} className="input mt-1" />
                </label>
              </div>
            </div>
          ))}
        </div>
        {contacts.length < MAX_CONTACTS && (
          <button
            type="button"
            onClick={() =>
              setContacts((rows) => [...rows, { id: nextId.current++, Position: "", ContactName: "", Email: "", PhoneNo: "" }])
            }
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            <Plus size={16} aria-hidden /> Add contact
          </button>
        )}
      </Section>

      <Section n={4} title="Top 5 customers" description="Your main customers, ranked by share of business.">
        <div className="space-y-4">
          {customers.map((c, i) => (
            <div key={c.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-navy-800">Customer #{i + 1}</p>
                {customers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setCustomers((rows) => rows.filter((r) => r.id !== c.id))}
                    className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                    aria-label={`Remove customer ${i + 1}`}
                  >
                    <Trash2 size={14} aria-hidden /> Remove
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className={`${labelCls} sm:col-span-3`}>
                  Customer name
                  <input value={c.CustomerName} onChange={(e) => updateCustomer(c.id, "CustomerName", e.target.value)} maxLength={200} className="input mt-1" />
                </label>
                <label className={labelCls}>
                  % of your business
                  <input value={c.BusinessPct} onChange={(e) => updateCustomer(c.id, "BusinessPct", e.target.value)} inputMode="decimal" maxLength={10} placeholder="e.g. 25" className="input mt-1" />
                </label>
                <label className={labelCls}>
                  Customer since (year)
                  <input value={c.StartYear} onChange={(e) => updateCustomer(c.id, "StartYear", e.target.value)} inputMode="numeric" maxLength={4} placeholder="e.g. 2018" className="input mt-1" />
                </label>
              </div>
            </div>
          ))}
        </div>
        {customers.length < MAX_CUSTOMERS && (
          <button
            type="button"
            onClick={() => setCustomers((rows) => [...rows, { id: nextId.current++, CustomerName: "", BusinessPct: "", StartYear: "" }])}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            <Plus size={16} aria-hidden /> Add customer
          </button>
        )}
      </Section>

      <Section n={5} title="Vendor evaluation" description="Select Yes or No and give a certificate or document reference where you have one.">
        <div className="space-y-8">
          {evaluationGroups.map((g) => (
            <div key={g.id}>
              <h3 className="text-base font-semibold text-navy-800">{g.title}</h3>
              {g.description && <p className="mt-0.5 text-sm text-slate-600">{g.description}</p>}
              <div className="mt-4 space-y-4 rounded-lg border border-slate-200 p-4">
                {g.fields.map((f) => (
                  <EvalRow key={f.key} f={f} invalid={inv(f.key)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section n={6} title="Supporting documents" description={`PDF, JPG or PNG. Up to ${MAX_FILE_BYTES / 1024 / 1024} MB per file and ${MAX_TOTAL_BYTES / 1024 / 1024} MB in total.`}>
        <div className="grid gap-4 sm:grid-cols-2">
          {documentSlots.map((slot) => {
            const list = files[slot.key] ?? [];
            return (
              <div key={slot.key} className="rounded-lg border border-slate-200 p-4">
                <p className={labelCls}>{slot.label}</p>
                <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-3 py-4 text-sm font-medium text-brand-700 transition-colors hover:border-brand-400 hover:bg-brand-50 focus-within:outline focus-within:outline-2 focus-within:outline-brand-400">
                  <UploadCloud size={18} aria-hidden />
                  {list.length && !slot.multiple ? "Replace file" : slot.multiple ? "Choose files" : "Choose file"}
                  <input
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

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-sm text-slate-600">
          Form FM/PU/17 Rev 03. Fields marked <span className="text-red-600">*</span> are required. By submitting you confirm the information is
          accurate. Questions? {VENDOR_CONTACT_EMAIL}
        </p>
        <button type="submit" disabled={status === "sending"} className="btn-primary disabled:opacity-60">
          {status === "sending" && <Loader2 className="animate-spin" size={16} aria-hidden />}
          {status === "sending" ? "Submitting..." : "Submit registration"}
        </button>
      </div>
    </form>
  );
}

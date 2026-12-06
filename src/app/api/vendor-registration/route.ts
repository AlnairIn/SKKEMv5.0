import { NextResponse } from "next/server";
import {
  ALLOWED_EXTENSIONS,
  MAX_FILES,
  MAX_FILE_BYTES,
  MAX_TOTAL_BYTES,
  VENDOR_CONTACT_EMAIL,
  type VendorDocument,
  certificatePairs,
  companyKeys,
  contactKeys,
  customerKeys,
  documentSlots,
  evaluationKeys,
  internalEvaluationKeys,
  requiredCompanyKeys,
  requiredDocumentKeys,
  requiredEvaluationKeys,
} from "@/lib/vendor-registration";

export const runtime = "nodejs";
export const maxDuration = 60;

const FALLBACK = `We could not submit your registration right now. Please try again later or contact ${VENDOR_CONTACT_EMAIL}.`;
const DUPLICATE = `A vendor with this CR number is already registered. Please check the CR number or contact ${VENDOR_CONTACT_EMAIL}.`;
const REJECTED = "Your registration could not be accepted. Please review the details and try again.";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_LEN = 2000;
const MAX_ROWS = 10;

type Dict = Record<string, string>;

const clean = (v: unknown): string =>
  typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, MAX_LEN) : "";

/** Copies only whitelisted keys, so nothing unexpected is forwarded to Power Automate. */
function pick(src: unknown, keys: readonly string[]): Dict {
  const obj = src && typeof src === "object" ? (src as Record<string, unknown>) : {};
  return Object.fromEntries(keys.map((k) => [k, clean(obj[k])]));
}

function rows(src: unknown, keys: readonly string[]): Dict[] {
  if (!Array.isArray(src)) return [];
  return src
    .slice(0, MAX_ROWS)
    .map((r) => pick(r, keys))
    .filter((r) => Object.values(r).some(Boolean));
}

/** Validates uploaded documents; returns the clean list or an error message. */
function documentsFrom(src: unknown): { ok: true; list: VendorDocument[] } | { ok: false; message: string } {
  if (!Array.isArray(src) || src.length === 0) return { ok: true, list: [] };
  if (src.length > MAX_FILES) return { ok: false, message: `You can upload up to ${MAX_FILES} files.` };
  let total = 0;
  const list: VendorDocument[] = [];
  for (const d of src) {
    const o = (d && typeof d === "object" ? d : {}) as Record<string, unknown>;
    const fileName = (typeof o.fileName === "string" ? o.fileName : "").replace(/[^\w.\- ()]/g, "_").slice(0, 150);
    const contentType = typeof o.contentType === "string" ? o.contentType.slice(0, 100) : "application/octet-stream";
    // Accept a data-URL prefix if one slipped through, but always forward the bare base64.
    const base64Content = (typeof o.base64Content === "string" ? o.base64Content : "").replace(/^data:[^,]*,/, "");
    const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
    if (!fileName || !base64Content) return { ok: false, message: "One of the uploaded files is invalid." };
    if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
      return { ok: false, message: `"${fileName}" is not allowed. Upload PDF, JPG or PNG files only.` };
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64Content)) return { ok: false, message: `"${fileName}" could not be read.` };
    const bytes = Math.floor((base64Content.length * 3) / 4);
    if (bytes > MAX_FILE_BYTES) return { ok: false, message: `"${fileName}" is larger than ${MAX_FILE_BYTES / 1024 / 1024} MB.` };
    total += bytes;
    if (total > MAX_TOTAL_BYTES) return { ok: false, message: `Total upload size is over ${MAX_TOTAL_BYTES / 1024 / 1024} MB. Please compress or remove files.` };
    list.push({ fileName, contentType, base64Content });
  }
  return { ok: true, list };
}

function fail(status: number, message: string, field?: string) {
  return NextResponse.json({ success: false, message, ...(field ? { field } : {}) }, { status });
}

/** Reads a short, human-readable message out of the flow's response body, if there is one. */
async function flowMessage(res: Response): Promise<string> {
  const text = await res.text().catch(() => "");
  if (!text) return "";
  let msg: unknown = text;
  try {
    const j = JSON.parse(text);
    msg = j?.message ?? j?.error?.message ?? j?.error ?? "";
  } catch {
    /* plain text body */
  }
  return typeof msg === "string" && msg.length > 0 && msg.length <= 300 ? msg : "";
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid request.");
  }

  // Honeypot: real visitors never fill this. Pretend success so bots learn nothing.
  if (typeof body.botcheck === "string" && body.botcheck.trim() !== "") {
    return NextResponse.json({ success: true, message: "Registration submitted." });
  }

  const company = pick(body.company, companyKeys);
  if (company.Website && !/^https?:\/\//i.test(company.Website)) {
    company.Website = `https://${company.Website}`;
  }
  const contacts = rows(body.contacts, contactKeys);
  // Rank is ignored when deciding whether a row is empty; it is assigned afterwards (1, 2, 3...) to the rows that remain.
  const topCustomers = rows(body.topCustomers, customerKeys.filter((k) => k !== "Rank")).map((r, i) => ({ Rank: String(i + 1), ...r }));
  const evaluation = pick(body.evaluation, evaluationKeys);
  for (const k of internalEvaluationKeys) evaluation[k] = ""; // internal columns are never taken from the public form
  if (evaluation.BankIBAN) evaluation.BankIBAN = evaluation.BankIBAN.replace(/\s+/g, "").toUpperCase();

  for (const k of requiredCompanyKeys) {
    if (!company[k]) return fail(400, "Please complete all required fields.", k);
  }
  for (const k of requiredEvaluationKeys) {
    if (!evaluation[k]) return fail(400, "Please complete all required fields.", k);
  }
  for (const p of certificatePairs) {
    const d = evaluation[p.expiry];
    if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) return fail(400, "Please enter a valid certificate expiry date.", p.expiry);
  }
  if (!EMAIL_RE.test(company.CompanyEmail)) {
    return fail(400, "Please enter a valid company email address.", "CompanyEmail");
  }
  if (contacts.some((c) => c.Email && !EMAIL_RE.test(c.Email))) {
    return fail(400, "Please check the email address of each contact.");
  }

  if (evaluation.BankIBAN && !/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(evaluation.BankIBAN)) {
    return fail(400, "Please check the IBAN. It should start with the country code, e.g. SA followed by digits.", "BankIBAN");
  }

  const docs = documentsFrom(body.documents);
  if (!docs.ok) return fail(400, docs.message, "documents");
  for (const slot of requiredDocumentKeys) {
    // the slot is the file-name prefix, e.g. "CR_certificate.pdf"
    if (!docs.list.some((d) => d.fileName.startsWith(`${slot}_`))) {
      const label = documentSlots.find((x) => x.key === slot)?.label ?? slot;
      return fail(400, `Please attach the required document: ${label}.`, "documents");
    }
  }

  const url = process.env.POWER_AUTOMATE_VENDOR_WEBHOOK_URL;
  if (!url) {
    console.error("Vendor registration: POWER_AUTOMATE_VENDOR_WEBHOOK_URL is not set");
    return fail(503, FALLBACK);
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 55_000);
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company, contacts, topCustomers, evaluation, documents: docs.list }),
      cache: "no-store",
      signal: ctrl.signal,
    });
  } catch (err) {
    console.error("Vendor registration: webhook request failed", err instanceof Error ? err.message : err);
    return fail(502, FALLBACK);
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 200 || res.status === 202) {
    // If the flow's Response action returns JSON with a SubmissionID, pass it on so the vendor can quote it.
    let SubmissionID = "";
    try {
      const j = JSON.parse(await res.text());
      const v = j?.SubmissionID ?? j?.submissionId;
      if (typeof v === "string" || typeof v === "number") SubmissionID = String(v).slice(0, 100);
    } catch {
      /* empty or non-JSON body (e.g. a plain 202) */
    }
    return NextResponse.json({ success: true, message: "Registration submitted successfully.", ...(SubmissionID ? { SubmissionID } : {}) });
  }

  if (res.status === 409 || res.status === 400) {
    const msg = await flowMessage(res);
    return fail(res.status, msg || (res.status === 409 ? DUPLICATE : REJECTED), "CRNumber");
  }

  // Log the status only (never the payload or URL: both contain private data).
  console.error("Vendor registration: unexpected webhook status", res.status);
  return fail(502, FALLBACK);
}

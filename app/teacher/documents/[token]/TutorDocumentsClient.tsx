"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { ThemeToggle } from "@/components/clone/Header";
import { DOCUMENT_KINDS, type DocumentKind } from "@/lib/tutorDocumentKinds";

type TutorDocumentItem = {
  id: string;
  kind: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
};

type TutorInfo = {
  fullName: string;
  email: string | null;
  whatsappNumber: string;
  dateOfBirth: string;
  gender: string;
  alternatePhone: string;
  fullAddress: string;
  aadhaarNumber: string;
  collegeName: string;
  graduationYear: string;
  qualificationMarks: string;
  documentsSubmittedAt: string | null;
  documents: TutorDocumentItem[];
};

const DETAIL_KEYS = [
  "dateOfBirth",
  "gender",
  "alternatePhone",
  "fullAddress",
  "aadhaarNumber",
  "collegeName",
  "graduationYear",
  "qualificationMarks",
] as const;

type DetailKey = (typeof DETAIL_KEYS)[number];

const ACCEPTED_TYPES = "application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp";
const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_MIME = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white";

const labelClass = "mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200";

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function TutorDocumentsClient({ token, tutor }: { token: string; tutor: TutorInfo }) {
  const [details, setDetails] = useState<Record<DetailKey, string>>(() => ({
    dateOfBirth: tutor.dateOfBirth,
    gender: tutor.gender,
    alternatePhone: tutor.alternatePhone,
    fullAddress: tutor.fullAddress,
    aadhaarNumber: tutor.aadhaarNumber,
    collegeName: tutor.collegeName,
    graduationYear: tutor.graduationYear,
    qualificationMarks: tutor.qualificationMarks,
  }));
  const [documents, setDocuments] = useState<TutorDocumentItem[]>(tutor.documents);
  const [submittedAt, setSubmittedAt] = useState<string | null>(tutor.documentsSubmittedAt);

  const [savingDetails, setSavingDetails] = useState(false);
  const [detailsMessage, setDetailsMessage] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  const [uploadingKind, setUploadingKind] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  const missingRequired = useMemo(
    () =>
      DOCUMENT_KINDS.filter(
        (k) => k.required && !documents.some((doc) => doc.kind === k.value)
      ).map((k) => k.label),
    [documents]
  );
  const hasAadhaarNumber = details.aadhaarNumber.trim().length > 0;

  function updateDetail(key: DetailKey, value: string) {
    setDetails((prev) => ({ ...prev, [key]: value }));
    if (detailsMessage) setDetailsMessage(null);
  }

  async function saveDetails(showFeedback: boolean) {
    setDetailsMessage(null);
    const res = await fetch(`/api/tutor-documents/${token}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(details),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (showFeedback) {
        setDetailsMessage({ type: "error", text: data.error || "Failed to save details." });
      }
      return false;
    }
    if (showFeedback) {
      setDetailsMessage({ type: "ok", text: "Your details are saved." });
    }
    return true;
  }

  async function onSaveDetails() {
    setSavingDetails(true);
    try {
      await saveDetails(true);
    } catch {
      setDetailsMessage({ type: "error", text: "Server connection failed. Please try again." });
    } finally {
      setSavingDetails(false);
    }
  }

  async function onUploadFiles(kind: DocumentKind, input: HTMLInputElement) {
    const files = Array.from(input.files || []);
    input.value = "";
    if (files.length === 0) return;

    setUploadError("");
    setSubmitMessage(null);
    setUploadingKind(kind);
    try {
      for (const file of files) {
        if (!ALLOWED_MIME.has(file.type)) {
          setUploadError(`${file.name}: upload a PDF, JPG, PNG or WebP file.`);
          continue;
        }
        if (file.size > MAX_BYTES) {
          setUploadError(`${file.name}: file is larger than 4 MB.`);
          continue;
        }
        const form = new FormData();
        form.append("kind", kind);
        form.append("file", file);
        const res = await fetch(`/api/tutor-documents/${token}/upload`, {
          method: "POST",
          body: form,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setUploadError(`${file.name}: ${data.error || "Upload failed."}`);
          continue;
        }
        setDocuments((prev) => [...prev, data.document as TutorDocumentItem]);
      }
    } catch {
      setUploadError("Server connection failed while uploading. Please try again.");
    } finally {
      setUploadingKind(null);
    }
  }

  async function onDeleteDocument(doc: TutorDocumentItem) {
    setUploadError("");
    setSubmitMessage(null);
    setDeletingId(doc.id);
    try {
      const res = await fetch(`/api/tutor-documents/${token}/documents/${doc.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setUploadError(data.error || "Failed to remove the file.");
        return;
      }
      setDocuments((prev) => prev.filter((item) => item.id !== doc.id));
    } catch {
      setUploadError("Server connection failed. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  async function onSubmitForVerification() {
    setSubmitMessage(null);
    setSubmitting(true);
    try {
      const saved = await saveDetails(false);
      if (!saved) {
        setSubmitMessage({
          type: "error",
          text: "Could not save your details. Check the fields and try again.",
        });
        return;
      }
      const res = await fetch(`/api/tutor-documents/${token}/submit`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitMessage({ type: "error", text: data.error || "Submission failed. Try again." });
        return;
      }
      setSubmittedAt(data.documentsSubmittedAt || new Date().toISOString());
      setSubmitMessage({
        type: "ok",
        text: "Submitted! Our team will review your details and documents and contact you on WhatsApp.",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitMessage({ type: "error", text: "Server connection failed. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      data-dashboard="true"
      className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 lg:grid lg:grid-cols-[340px_1fr]"
    >
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Bangalore Tuition Hub"
            width={48}
            height={48}
            className="h-11 w-11 rounded-xl object-contain"
          />
          <span className="text-lg font-bold">Bangalore Tuition Hub</span>
        </Link>
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-200">
            Tutor verification
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-white">
            One last step to get your Verified badge.
          </h1>
          <ul className="mt-8 space-y-4 text-sm text-indigo-100">
            {[
              "Add your personal and academic details",
              "Upload Aadhaar and Class 10 / 12 marksheets",
              "Our team reviews everything privately",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-indigo-200/80">
          This page is private. Please do not share this link with anyone.
        </p>
      </aside>

      <div className="min-h-screen px-4 py-5 sm:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 lg:invisible">
            <img
              src="/logo.png"
              alt="Bangalore Tuition Hub"
              width={48}
              height={48}
              className="h-9 w-9 rounded-xl object-contain"
            />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Bangalore Tuition Hub
            </span>
          </Link>
          <ThemeToggle buttonClassName="relative flex h-9 w-9 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white" />
        </div>

        <main className="mx-auto max-w-2xl animate-fadeIn py-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
            Tutor verification
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Hello, {tutor.fullName.split(" ")[0]}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Please complete these details and upload the documents below. Only our verification
            team can see them.
          </p>

          {submittedAt && !submitMessage && (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <p>
                Documents submitted on <strong>{formatDate(submittedAt)}</strong>. You can still
                update your details or files below if anything needs to change.
              </p>
            </div>
          )}

          {submitMessage && (
            <div
              role="status"
              className={`mt-5 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
                submitMessage.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                  : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              }`}
            >
              {submitMessage.type === "ok" ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              )}
              <p className="font-medium">{submitMessage.text}</p>
            </div>
          )}

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Personal &amp; academic details
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  These are kept private and used only for verification.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="doc-dob" className={labelClass}>
                  Date of birth
                </label>
                <input
                  id="doc-dob"
                  type="date"
                  value={details.dateOfBirth}
                  onChange={(e) => updateDetail("dateOfBirth", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="doc-gender" className={labelClass}>
                  Gender
                </label>
                <select
                  id="doc-gender"
                  value={details.gender}
                  onChange={(e) => updateDetail("gender", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label htmlFor="doc-aadhaar" className={labelClass}>
                  Aadhaar number <span className="text-rose-500">*</span>
                </label>
                <input
                  id="doc-aadhaar"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="12-digit Aadhaar number"
                  value={details.aadhaarNumber}
                  onChange={(e) => updateDetail("aadhaarNumber", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="doc-alt-phone" className={labelClass}>
                  Alternate phone number
                </label>
                <input
                  id="doc-alt-phone"
                  type="tel"
                  placeholder="For emergencies / parents"
                  value={details.alternatePhone}
                  onChange={(e) => updateDetail("alternatePhone", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="doc-address" className={labelClass}>
                  Full address
                </label>
                <textarea
                  id="doc-address"
                  rows={3}
                  placeholder="House / flat, street, area, city, PIN code"
                  value={details.fullAddress}
                  onChange={(e) => updateDetail("fullAddress", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="doc-college" className={labelClass}>
                  College / university
                </label>
                <input
                  id="doc-college"
                  type="text"
                  placeholder="e.g. Bangalore University"
                  value={details.collegeName}
                  onChange={(e) => updateDetail("collegeName", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="doc-grad-year" className={labelClass}>
                  Graduation year
                </label>
                <input
                  id="doc-grad-year"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 2023"
                  value={details.graduationYear}
                  onChange={(e) => updateDetail("graduationYear", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="doc-marks" className={labelClass}>
                  Qualification / marks
                </label>
                <input
                  id="doc-marks"
                  type="text"
                  placeholder="e.g. B.Sc Mathematics – 82% / CGPA 8.4"
                  value={details.qualificationMarks}
                  onChange={(e) => updateDetail("qualificationMarks", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {detailsMessage && (
              <p
                role={detailsMessage.type === "error" ? "alert" : "status"}
                className={`mt-4 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
                  detailsMessage.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                    : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                }`}
              >
                {detailsMessage.text}
              </p>
            )}

            <button
              type="button"
              onClick={onSaveDetails}
              disabled={savingDetails}
              className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              {savingDetails ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {savingDetails ? "Saving..." : "Save details"}
            </button>
          </section>

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                <Upload className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Documents</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  PDF, JPG, PNG or WebP · up to 4 MB per file
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {DOCUMENT_KINDS.map((kind) => {
                const docs = documents.filter((doc) => doc.kind === kind.value);
                const isUploading = uploadingKind === kind.value;
                return (
                  <div
                    key={kind.value}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                          {kind.label}
                          {kind.required ? (
                            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                              Required
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              Optional
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{kind.hint}</p>
                      </div>
                      <label
                        className={`inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20 ${
                          uploadingKind !== null ? "pointer-events-none opacity-60" : ""
                        }`}
                      >
                        {isUploading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Upload className="h-4 w-4" />
                        )}
                        {isUploading ? "Uploading..." : docs.length ? "Add another" : "Upload file"}
                        <input
                          type="file"
                          className="sr-only"
                          accept={ACCEPTED_TYPES}
                          multiple
                          disabled={uploadingKind !== null}
                          onChange={(e) => onUploadFiles(kind.value, e.currentTarget)}
                        />
                      </label>
                    </div>

                    {docs.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {docs.map((doc) => (
                          <li
                            key={doc.id}
                            className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/60"
                          >
                            <FileText className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-300" />
                            <span className="min-w-0 flex-1 truncate text-slate-800 dark:text-slate-200">
                              {doc.fileName}
                            </span>
                            <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                              {formatSize(doc.size)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteDocument(doc)}
                              disabled={deletingId === doc.id}
                              aria-label={`Remove ${doc.fileName}`}
                              className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:hover:bg-rose-500/10 dark:hover:text-rose-300 cursor-pointer"
                            >
                              {deletingId === doc.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {uploadError && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                {uploadError}
              </p>
            )}
          </section>

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            {(missingRequired.length > 0 || !hasAadhaarNumber) && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                <p className="font-semibold">Still needed before you can submit:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {!hasAadhaarNumber && <li>Aadhaar number (in personal details)</li>}
                  {missingRequired.map((label) => (
                    <li key={label}>{label} upload</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={onSubmitForVerification}
              disabled={submitting || !!uploadingKind || missingRequired.length > 0 || !hasAadhaarNumber}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {submitting
                ? "Submitting..."
                : submittedAt
                  ? "Submit updated documents"
                  : "Submit for verification"}
            </button>
            <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
              Your details are saved automatically when you submit.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}

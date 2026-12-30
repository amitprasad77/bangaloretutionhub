"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  LogOut,
  Search,
  ShieldX,
  Users,
} from "lucide-react";
import { documentKindLabel } from "@/lib/tutorDocumentKinds";

export type AdminTutorDocument = {
  id: string;
  kind: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
};

export type AdminTutor = {
  id: string;
  fullName: string;
  whatsappNumber: string;
  email: string | null;
  teachingExperience: string;
  qualification: string | null;
  subjects: string[];
  boards: string[];
  preferredAreas: string[];
  teachingMode: string;
  availability: string | null;
  status: string;
  createdAt: string;
  documentToken: string | null;
  documentsSubmittedAt: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  alternatePhone: string | null;
  fullAddress: string | null;
  aadhaarNumber: string | null;
  collegeName: string | null;
  graduationYear: string | null;
  qualificationMarks: string | null;
  documents: AdminTutorDocument[];
};

const STATUS_META: Record<string, { label: string; className: string }> = {
  verified: {
    label: "Verified",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30",
  },
  new: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30",
  },
  contacted: {
    label: "Contacted",
    className: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/30",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/30",
  },
};

const MODE_LABELS: Record<string, string> = {
  home: "At home",
  online: "Online",
  both: "Home + online",
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminTutorsPanel({
  initialTutors,
  adminEmail,
}: {
  initialTutors: AdminTutor[];
  adminEmail: string;
}) {
  const [tutors, setTutors] = useState(initialTutors);
  const [filter, setFilter] = useState<"all" | "new" | "verified" | "rejected">("all");
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [linkingId, setLinkingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const counts = useMemo(
    () => ({
      all: tutors.length,
      new: tutors.filter((t) => t.status === "new" || t.status === "contacted").length,
      verified: tutors.filter((t) => t.status === "verified").length,
      rejected: tutors.filter((t) => t.status === "rejected").length,
    }),
    [tutors]
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tutors.filter((t) => {
      if (filter === "new" && t.status !== "new" && t.status !== "contacted") return false;
      if (filter === "verified" && t.status !== "verified") return false;
      if (filter === "rejected" && t.status !== "rejected") return false;
      if (!needle) return true;
      return [t.fullName, t.email || "", t.whatsappNumber, ...t.subjects, ...t.preferredAreas]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [tutors, filter, query]);

  async function updateStatus(id: string, status: string) {
    setPendingId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/tutors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to update tutor.");
        return;
      }
      setTutors((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: data.tutor.status } : t))
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setPendingId(null);
    }
  }

  async function copyUploadLink(tutor: AdminTutor) {
    setLinkingId(tutor.id);
    setError("");
    try {
      let token = tutor.documentToken;
      if (!token) {
        const res = await fetch(`/api/admin/tutors/${tutor.id}/document-link`, {
          method: "POST",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error || "Unable to create upload link.");
          return;
        }
        token = data.token as string;
        const createdToken = token;
        setTutors((prev) =>
          prev.map((t) => (t.id === tutor.id ? { ...t, documentToken: createdToken } : t))
        );
      }
      const url = `${window.location.origin}/teacher/documents/${token}`;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedId(tutor.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === tutor.id ? null : prev));
      }, 2500);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLinkingId(null);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
            Admin panel
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Tutor verification</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Signed in as {adminEmail}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/enquiries"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Users className="h-4 w-4" /> Parent enquiries
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <ExternalLink className="h-4 w-4" /> View site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      </header>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", `All (${counts.all})`],
              ["new", `Pending (${counts.new})`],
              ["verified", `Verified (${counts.verified})`],
              ["rejected", `Rejected (${counts.rejected})`],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                filter === value
                  ? "border-slate-900 bg-slate-900 text-white dark:border-blue-500 dark:bg-blue-600"
                  : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, subject..."
            aria-label="Search tutors"
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <div className="mt-6 space-y-4">
        {visible.map((tutor) => {
          const meta = STATUS_META[tutor.status] || STATUS_META.new;
          const busy = pendingId === tutor.id;
          return (
            <article
              key={tutor.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold">{tutor.fullName}</h2>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.className}`}
                    >
                      {tutor.status === "verified" ? (
                        <BadgeCheck className="h-3.5 w-3.5" />
                      ) : tutor.status === "rejected" ? (
                        <ShieldX className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {meta.label}
                    </span>
                  </div>
                  <div className="mt-2 grid gap-1.5 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">WhatsApp:</span>{" "}
                      {tutor.whatsappNumber}
                    </p>
                    <p className="break-all">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Email:</span>{" "}
                      {tutor.email || "Not provided"}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Experience:</span>{" "}
                      {tutor.teachingExperience}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Qualification:</span>{" "}
                      {tutor.qualification || "Not provided"}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Mode:</span>{" "}
                      {MODE_LABELS[tutor.teachingMode] || tutor.teachingMode}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Joined:</span>{" "}
                      {formatDate(tutor.createdAt)}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    {tutor.subjects.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                      >
                        {s}
                      </span>
                    ))}
                    {tutor.preferredAreas.map((a) => (
                      <span
                        key={a}
                        className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {a}
                      </span>
                    ))}
                  </div>

                  {(() => {
                    const extraDetails: Array<[string, string | null]> = [
                      ["Date of birth", tutor.dateOfBirth],
                      ["Gender", tutor.gender],
                      ["Alternate phone", tutor.alternatePhone],
                      ["Aadhaar number", tutor.aadhaarNumber],
                      ["Full address", tutor.fullAddress],
                      ["College / university", tutor.collegeName],
                      ["Graduation year", tutor.graduationYear],
                      ["Qualification marks", tutor.qualificationMarks],
                    ];
                    const visibleDetails = extraDetails.filter(
                      ([, value]) => value && value.trim()
                    );
                    if (visibleDetails.length === 0) return null;
                    return (
                      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Extra details from upload form
                        </p>
                        <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                          {visibleDetails.map(([label, value]) => (
                            <div key={label} className="break-words">
                              <dt className="inline font-semibold text-slate-800 dark:text-slate-100">
                                {label}:
                              </dt>{" "}
                              <dd className="inline text-slate-600 dark:text-slate-300">{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    );
                  })()}

                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Verification documents
                      </p>
                      {tutor.documentsSubmittedAt ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Submitted {formatDate(tutor.documentsSubmittedAt)}
                        </span>
                      ) : (
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                          Not submitted yet
                        </span>
                      )}
                    </div>
                    {tutor.documents.length > 0 ? (
                      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {tutor.documents.map((doc) => (
                          <li key={doc.id}>
                            <a
                              href={`/api/admin/documents/${doc.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm transition hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/10"
                            >
                              <FileText className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-300" />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate font-semibold text-slate-800 dark:text-slate-100">
                                  {documentKindLabel(doc.kind)}
                                </span>
                                <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                                  {doc.fileName}
                                </span>
                              </span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        No files uploaded yet.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col">
                  <button
                    type="button"
                    disabled={linkingId === tutor.id}
                    onClick={() => copyUploadLink(tutor)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-300 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60 dark:border-blue-500/40 dark:bg-transparent dark:text-blue-300 dark:hover:bg-blue-500/10"
                  >
                    {linkingId === tutor.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : copiedId === tutor.id ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copiedId === tutor.id
                      ? "Link copied"
                      : tutor.documentToken
                        ? "Copy upload link"
                        : "Create upload link"}
                  </button>
                  {tutor.status !== "verified" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus(tutor.id, "verified")}
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {busy ? "Saving..." : "Verify tutor"}
                    </button>
                  )}
                  {tutor.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus(tutor.id, "rejected")}
                      className="rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60 dark:border-red-500/40 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-500/10"
                    >
                      Reject
                    </button>
                  )}
                  {tutor.status !== "new" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus(tutor.id, "new")}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Mark pending
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
        {!visible.length && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            No tutors match this filter.
          </div>
        )}
      </div>
    </div>
  );
}

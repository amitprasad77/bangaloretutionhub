"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  LogOut,
  Phone,
  Search,
  Users,
  XCircle,
} from "lucide-react";

export type AdminEnquiry = {
  id: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string | null;
  studentName: string | null;
  class: string;
  board: string;
  subjects: string[];
  area: string;
  preferredDays: string[];
  preferredTime: string | null;
  mode: string;
  notes: string | null;
  status: string;
  createdAt: string;
};

const STATUS_ORDER = ["new", "contacted", "demo_scheduled", "converted", "closed"] as const;

const STATUS_META: Record<string, { label: string; className: string }> = {
  new: {
    label: "New",
    className:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30",
  },
  contacted: {
    label: "Contacted",
    className:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/30",
  },
  demo_scheduled: {
    label: "Demo scheduled",
    className:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/30",
  },
  converted: {
    label: "Converted",
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30",
  },
  closed: {
    label: "Closed",
    className:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
};

const STATUS_ACTIONS: Record<string, { label: string; className: string }> = {
  new: {
    label: "Reopen",
    className:
      "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800",
  },
  contacted: {
    label: "Mark contacted",
    className:
      "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800",
  },
  demo_scheduled: {
    label: "Demo scheduled",
    className:
      "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800",
  },
  converted: {
    label: "Mark converted",
    className: "bg-emerald-600 text-white hover:bg-emerald-700",
  },
  closed: {
    label: "Close",
    className:
      "border border-red-300 bg-white text-red-700 hover:bg-red-50 dark:border-red-500/40 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-500/10",
  },
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function StatusIcon({ status }: { status: string }) {
  if (status === "converted") return <CheckCircle2 className="h-3.5 w-3.5" />;
  if (status === "closed") return <XCircle className="h-3.5 w-3.5" />;
  if (status === "demo_scheduled") return <CalendarDays className="h-3.5 w-3.5" />;
  return <Clock className="h-3.5 w-3.5" />;
}

export default function AdminEnquiriesPanel({
  initialEnquiries,
  adminEmail,
}: {
  initialEnquiries: AdminEnquiry[];
  adminEmail: string;
}) {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [filter, setFilter] = useState<"all" | (typeof STATUS_ORDER)[number]>("all");
  const [query, setQuery] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: enquiries.length };
    for (const status of STATUS_ORDER) base[status] = 0;
    for (const e of enquiries) {
      if (base[e.status] !== undefined) base[e.status] += 1;
    }
    return base;
  }, [enquiries]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (filter !== "all" && e.status !== filter) return false;
      if (!needle) return true;
      return [
        e.parentName,
        e.parentPhone,
        e.parentEmail || "",
        e.studentName || "",
        e.area,
        e.class,
        ...e.subjects,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [enquiries, filter, query]);

  async function updateStatus(id: string, status: string) {
    setPendingId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to update enquiry.");
        return;
      }
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: data.enquiry.status } : e))
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setPendingId(null);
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
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Parent enquiries</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Signed in as {adminEmail}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/tutors"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Users className="h-4 w-4" /> Tutor verification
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
              ["new", `New (${counts.new})`],
              ["contacted", `Contacted (${counts.contacted})`],
              ["demo_scheduled", `Demo scheduled (${counts.demo_scheduled})`],
              ["converted", `Converted (${counts.converted})`],
              ["closed", `Closed (${counts.closed})`],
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
            placeholder="Search name, phone, area..."
            aria-label="Search parent enquiries"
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
        {visible.map((enquiry) => {
          const meta = STATUS_META[enquiry.status] || STATUS_META.new;
          const busy = pendingId === enquiry.id;
          return (
            <article
              key={enquiry.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold">{enquiry.parentName}</h2>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${meta.className}`}
                    >
                      <StatusIcon status={enquiry.status} />
                      {meta.label}
                    </span>
                  </div>
                  <div className="mt-2 grid gap-1.5 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <a href={`tel:${enquiry.parentPhone}`} className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
                        {enquiry.parentPhone}
                      </a>
                    </p>
                    <p className="break-all">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Email:</span>{" "}
                      {enquiry.parentEmail || "Not provided"}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Student:</span>{" "}
                      {enquiry.studentName || "Not provided"}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Class:</span>{" "}
                      {enquiry.class} · {enquiry.board}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Area:</span>{" "}
                      {enquiry.area}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Mode:</span>{" "}
                      {enquiry.mode === "online" ? "Online" : "At home"}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Preferred days:</span>{" "}
                      {enquiry.preferredDays.length ? enquiry.preferredDays.join(", ") : "Flexible"}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Preferred time:</span>{" "}
                      {enquiry.preferredTime || "Not provided"}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">Submitted:</span>{" "}
                      {formatDate(enquiry.createdAt)}
                    </p>
                  </div>
                  {enquiry.subjects.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      {enquiry.subjects.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-blue-50 px-2.5 py-1 font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  {enquiry.notes && (
                    <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                      {enquiry.notes}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col">
                  {STATUS_ORDER.filter((status) => status !== enquiry.status).map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus(enquiry.id, status)}
                      className={`rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60 ${STATUS_ACTIONS[status].className}`}
                    >
                      {busy ? "Saving..." : STATUS_ACTIONS[status].label}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
        {!visible.length && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            No enquiries match this filter.
          </div>
        )}
      </div>
    </div>
  );
}

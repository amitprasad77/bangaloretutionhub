import Link from "next/link";
import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/Card";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Enquiries | Admin | Bangalore Tuition Hub" };

const TABS = [
  { value: "", label: "All" },
  { value: "open", label: "Open" },
  { value: "matched", label: "Matched" },
  { value: "closed", label: "Closed" },
];

const statusStyles: Record<string, string> = {
  open: "bg-amber-50 text-amber-700",
  matched: "bg-primary-50 text-primary-700",
  closed: "bg-slate-100 text-slate-600",
};

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const status = ["open", "matched", "closed"].includes(searchParams.status ?? "") ? searchParams.status : undefined;

  const enquiries = await prisma.enquiry.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      parent: { include: { user: { select: { name: true, phone: true } } } },
      student: true,
      tutorMatches: { select: { id: true } },
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Enquiries</h1>
          <p className="mt-1 text-sm text-slate-600">{enquiries.length} enquir{enquiries.length === 1 ? "y" : "ies"}</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
          {TABS.map((t) => (
            <Link
              key={t.value}
              href={t.value ? `/admin/enquiries?status=${t.value}` : "/admin/enquiries"}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition",
                (status ?? "") === t.value ? "bg-primary-600 text-white" : "text-slate-600 hover:bg-slate-50"
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {enquiries.length === 0 ? (
            <p className="p-6 text-sm text-slate-600">No enquiries in this list.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Parent</th>
                    <th className="px-4 py-3">Class / Board</th>
                    <th className="px-4 py-3">Subjects</th>
                    <th className="px-4 py-3">Area</th>
                    <th className="px-4 py-3">Tutors</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{e.parentName ?? e.parent?.user.name ?? "Parent"}</p>
                        <p className="text-xs text-slate-500">{e.parentPhone ?? e.parent?.user.phone ?? "-"}</p>
                      </td>
                      <td className="px-4 py-3">{e.class} · {e.board}</td>
                      <td className="px-4 py-3">{e.subjects.join(", ")}</td>
                      <td className="px-4 py-3">{e.area}</td>
                      <td className="px-4 py-3">{e.tutorMatches.length}</td>
                      <td className="px-4 py-3">
                        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", statusStyles[e.status] ?? "bg-slate-100 text-slate-700")}>
                          {e.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatDate(e.createdAt)}</td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/enquiries/${e.id}`} className="font-semibold text-primary-700 hover:underline">
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

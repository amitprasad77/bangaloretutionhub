import Link from "next/link";
import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/Card";
import TutorActiveToggle from "@/components/admin/TutorActiveToggle";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Tutors | Admin | Bangalore Tuition Hub" };

const TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
];

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  VERIFIED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
};

export default async function AdminTutorsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const tab = ["pending", "verified", "rejected"].includes(searchParams.status ?? "")
    ? searchParams.status
    : undefined;
  const status = tab ? (tab.toUpperCase() as "PENDING" | "VERIFIED" | "REJECTED") : undefined;

  const tutors = await prisma.tutorProfile.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true, phone: true } } },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Tutors</h1>
          <p className="mt-1 text-sm text-slate-600">
            {tutors.length} tutor{tutors.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
          {TABS.map((t) => (
            <Link
              key={t.value}
              href={t.value ? `/admin/tutors?status=${t.value}` : "/admin/tutors"}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition",
                (tab ?? "") === t.value ? "bg-primary-600 text-white" : "text-slate-600 hover:bg-slate-50"
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {tutors.length === 0 ? (
            <p className="p-6 text-sm text-slate-600">No tutors in this list.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Tutor</th>
                    <th className="px-4 py-3">Subjects</th>
                    <th className="px-4 py-3">Areas</th>
                    <th className="px-4 py-3">Experience</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Active</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tutors.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{t.user.name}</p>
                        <p className="text-xs text-slate-500">{t.user.email}</p>
                        <p className="text-xs text-slate-500">{t.user.phone ?? "-"}</p>
                      </td>
                      <td className="px-4 py-3">{t.subjects.join(", ") || "-"}</td>
                      <td className="px-4 py-3">{t.areas.join(", ") || "-"}</td>
                      <td className="px-4 py-3">{t.experience} yr</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
                            statusStyles[t.status] ?? "bg-slate-100 text-slate-700"
                          )}
                        >
                          {t.status.toLowerCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                              t.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                            )}
                          >
                            {t.isActive ? "Active" : "Inactive"}
                          </span>
                          <TutorActiveToggle tutorId={t.id} isActive={t.isActive} />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatDate(t.createdAt)}</td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/tutors/${t.id}`} className="font-semibold text-primary-700 hover:underline">
                          View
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

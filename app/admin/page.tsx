import Link from "next/link";
import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/Card";
import TutorApprovalButton from "@/components/admin/TutorApprovalButton";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin Overview | Bangalore Tuition Hub" };

const statusStyles: Record<string, string> = {
  open: "bg-amber-50 text-amber-700",
  matched: "bg-primary-50 text-primary-700",
  closed: "bg-slate-100 text-slate-600",
};

export default async function AdminOverviewPage() {
  const [openEnq, matchedEnq, activeBookings, pendingTutors, verifiedTutors, recentEnquiries, pendingList] =
    await Promise.all([
      prisma.enquiry.count({ where: { status: "open" } }),
      prisma.enquiry.count({ where: { status: "matched" } }),
      prisma.booking.count({ where: { status: "active" } }),
      prisma.tutorProfile.count({ where: { status: "PENDING" } }),
      prisma.tutorProfile.count({ where: { status: "VERIFIED" } }),
      prisma.enquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { parent: { include: { user: { select: { name: true } } } } },
      }),
      prisma.tutorProfile.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
      }),
    ]);

  const stats = [
    { label: "Open enquiries", value: openEnq, href: "/admin/enquiries?status=open" },
    { label: "Matched enquiries", value: matchedEnq, href: "/admin/enquiries?status=matched" },
    { label: "Active bookings", value: activeBookings, href: "/admin/bookings" },
    { label: "Verified tutors", value: verifiedTutors, href: "/admin/enquiries" },
    { label: "Tutors waiting for review", value: pendingTutors, href: "/admin#pending-tutors" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Admin panel</h1>
        <p className="mt-1 text-sm text-slate-600">Manage enquiries, tutor matching and bookings.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="h-full transition hover:border-primary-300 hover:shadow-md">
              <CardContent className="p-4">
                <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-600">{s.label}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Recent enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm font-semibold text-primary-700 hover:underline">
              View all
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">No enquiries yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {recentEnquiries.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <Link href={`/admin/enquiries/${e.id}`} className="text-sm font-semibold text-slate-900 hover:text-primary-700">
                      {e.parentName ?? e.parent?.user.name ?? "Parent"} · Class {e.class} {e.board}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {e.subjects.join(", ")} · {e.area} · {formatDate(e.createdAt)}
                    </p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyles[e.status] ?? "bg-slate-100 text-slate-700"}`}>
                    {e.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <h2 id="pending-tutors" className="text-lg font-bold text-slate-900">Tutors waiting for review</h2>
          {pendingList.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">No tutor profiles are waiting for review.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {pendingList.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.user.name}</p>
                    <p className="text-xs text-slate-500">
                      {t.user.email} · {t.subjects.join(", ") || "No subjects yet"} · {t.areas.join(", ") || "No areas yet"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link href={`/admin/tutors/${t.id}`} className="text-sm font-semibold text-primary-700 hover:underline">
                      View details
                    </Link>
                    <TutorApprovalButton tutorId={t.id} status="VERIFIED" />
                    <TutorApprovalButton tutorId={t.id} status="REJECTED" />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

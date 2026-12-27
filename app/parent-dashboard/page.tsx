import Link from "next/link";
import type { Metadata } from "next";
import { CalendarDays, IndianRupee, Users, BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Parent Dashboard | Bangalore Tuition Hub" };

export default async function ParentOverviewPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const parent = await prisma.parentProfile.findUnique({
    where: { userId: user.id },
    include: {
      students: { orderBy: { createdAt: "desc" } },
      enquiries: { orderBy: { createdAt: "desc" } },
      bookings: {
        orderBy: { createdAt: "desc" },
        include: {
          tutor: { include: { user: { select: { name: true } } } },
          student: true,
          classes: { orderBy: [{ date: "asc" }, { startTime: "asc" }] },
          payments: true,
        },
      },
    },
  });

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  if (!parent) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
        Your parent profile is not ready. Please log out and log in again.
      </div>
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = parent.bookings
    .filter((b) => b.status === "active")
    .flatMap((b) =>
      b.classes
        .filter((c) => c.status === "scheduled" && new Date(c.date) >= today)
        .map((c) => ({ ...c, studentName: b.student.name, tutorName: b.tutor.user.name }))
    )
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const pendingPayments = parent.bookings.flatMap((b) =>
    b.payments.filter((p) => p.status === "pending").map((p) => ({ ...p, studentName: b.student.name }))
  );
  const pendingAmount = pendingPayments.reduce((sum, p) => sum + p.amount, 0);
  const activeBookings = parent.bookings.filter((b) => b.status === "active");

  const stats = [
    { label: "Students", value: parent.students.length, icon: Users },
    { label: "Active bookings", value: activeBookings.length, icon: BookOpen },
    { label: "Upcoming classes", value: upcoming.length, icon: CalendarDays },
    { label: "Pending payments", value: formatCurrency(pendingAmount), icon: IndianRupee },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Welcome, {user.name}</h1>
          <p className="mt-1 text-sm text-slate-600">Here is a quick look at your tuitions.</p>
        </div>
        <ButtonLink href="/enquiry" variant="accent">
          Send new enquiry
        </ButtonLink>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardContent className="p-4">
                <Icon className="h-5 w-5 text-primary-600" />
                <p className="mt-2 text-xl font-extrabold text-slate-900">{s.value}</p>
                <p className="text-xs font-medium text-slate-600">{s.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Upcoming classes</h2>
              <Link href="/parent-dashboard/bookings" className="text-sm font-semibold text-primary-700 hover:underline">
                All bookings
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">
                No classes scheduled.{" "}
                {parent.enquiries.some((e) => e.status === "matched")
                  ? "Schedule a demo class from your enquiries."
                  : "Send an enquiry to get started."}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {upcoming.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {formatDate(c.date)} · {formatTime(c.startTime)} - {formatTime(c.endTime)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {c.subject} · {c.studentName} · {c.tutorName}
                      </p>
                    </div>
                    <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                      {formatTime(c.startTime)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h2 className="text-lg font-bold text-slate-900">Coming up</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/parent-dashboard/enquiries" className="font-medium text-primary-700 hover:underline">
                  My enquiries ({parent.enquiries.length})
                </Link>
              </li>
              <li>
                <Link href="/parent-dashboard/students" className="font-medium text-primary-700 hover:underline">
                  My students ({parent.students.length})
                </Link>
              </li>
              <li>
                <Link href="/parent-dashboard/bookings" className="font-medium text-primary-700 hover:underline">
                  Bookings & payments ({activeBookings.length})
                </Link>
              </li>
            </ul>

            {notifications.length > 0 && (
              <>
                <h3 className="mt-5 text-sm font-bold uppercase tracking-wide text-slate-500">Notifications</h3>
                <ul className="mt-2 space-y-2">
                  {notifications.map((n) => (
                    <li key={n.id} className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                      <p className="font-semibold text-slate-900">{n.title}</p>
                      <p>{n.message}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

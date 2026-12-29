import Link from "next/link";
import type { Metadata } from "next";
import { BadgeCheck, CalendarDays, IndianRupee, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import ClassList, { type ClassRow } from "@/components/classes/ClassList";
import DemoRequestList, { type DemoRequest } from "@/components/tutor/DemoRequestList";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { formatCurrency, formatTime } from "@/lib/format";
import { BOARD_LABELS } from "@/lib/tutors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Tutor Dashboard | Bangalore Tuition Hub" };

export default async function TutorOverviewPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const tutor = await prisma.tutorProfile.findUnique({
    where: { userId: user.id },
    include: { user: { select: { name: true } } },
  });
  if (!tutor) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
        Tutor profile not found. Please log out and log in again.
      </div>
    );
  }

  const [bookings, matches] = await Promise.all([
    prisma.booking.findMany({
      where: { tutorId: tutor.id },
      orderBy: { createdAt: "desc" },
      include: {
        student: true,
        parent: { include: { user: { select: { name: true, phone: true } } } },
        classes: { orderBy: [{ date: "asc" }, { startTime: "asc" }] },
        payments: true,
      },
    }),
    prisma.enquiryTutorMatch.findMany({
      where: { tutorId: tutor.id },
      orderBy: { createdAt: "desc" },
      include: {
        enquiry: {
          include: {
            student: true,
            parent: { include: { user: { select: { name: true } } } },
          },
        },
      },
    }),
  ]);

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 86400000);
  const weekEnd = new Date(todayStart.getTime() + 8 * 86400000);

  const allClasses = bookings.flatMap((b) =>
    b.classes.map((c) => ({
      ...c,
      studentName: b.student.name,
      parentPhone: b.parent.user.phone,
    }))
  );

  const todayClasses = allClasses.filter((c) => new Date(c.date) >= todayStart && new Date(c.date) < todayEnd);
  const weekClasses = allClasses.filter(
    (c) => new Date(c.date) >= todayEnd && new Date(c.date) < weekEnd && c.status === "scheduled"
  );
  const pastClasses = allClasses
    .filter((c) => new Date(c.date) < todayStart || c.status === "completed" || c.status === "cancelled")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 12);

  const toRow = (c: (typeof allClasses)[number]): ClassRow => ({
    id: c.id,
    date: c.date.toISOString(),
    startTime: c.startTime,
    endTime: c.endTime,
    subject: c.subject,
    status: c.status,
    topics: c.topics,
    notes: c.notes,
    studentName: c.studentName,
  });

  const activeBookings = bookings.filter((b) => b.status === "active");
  const studentIds = new Set(activeBookings.map((b) => b.studentId));
  const monthlyEarnings = activeBookings.reduce((sum, b) => sum + b.monthlyFee, 0);
  const pendingPayments = bookings.flatMap((b) =>
    b.payments
      .filter((p) => p.status === "pending")
      .map((p) => ({ ...p, studentName: b.student.name }))
  );
  const pendingAmount = pendingPayments.reduce((s, p) => s + p.amount, 0);

  const demoRequests: DemoRequest[] = matches
    .filter((m) => m.demoStatus === "REQUESTED" || m.demoStatus === "SCHEDULED")
    .map((m) => ({
      matchId: m.id,
      studentName: m.enquiry.student?.name ?? "Student",
      parentName: m.enquiry.parentName ?? m.enquiry.parent?.user.name ?? "Parent",
      parentPhone: m.enquiry.parentPhone ?? null,
      subjects: m.enquiry.subjects,
      area: m.enquiry.area,
      mode: m.enquiry.mode,
      demoDate: m.demoDate ? m.demoDate.toISOString() : null,
      demoTime: m.demoTime,
      demoStatus: m.demoStatus,
    }));

  const stats = [
    { label: "Today's classes", value: todayClasses.length, icon: CalendarDays },
    { label: "Classes this week", value: weekClasses.length, icon: CalendarDays },
    { label: "Active students", value: studentIds.size, icon: Users },
    { label: "Monthly earnings", value: formatCurrency(monthlyEarnings), icon: IndianRupee },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            Welcome, {tutor.user.name}
            {tutor.status === "VERIFIED" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <BadgeCheck className="h-4 w-4" /> Verified
              </span>
            )}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {tutor.subjects.join(", ") || "Add your subjects in your profile"} · {tutor.areas.join(", ") || "No areas yet"}
          </p>
        </div>
        <ButtonLink href="/tutor-dashboard/profile" variant="outline">Edit profile</ButtonLink>
      </div>

      {tutor.status === "PENDING" && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Your profile is waiting for admin review. Complete your subjects and areas in{" "}
          <Link href="/tutor-dashboard/profile" className="font-semibold underline">My Profile</Link> to get verified faster.
        </p>
      )}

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

      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">Today&apos;s classes</h2>
          {todayClasses.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No classes today.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {todayClasses.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {formatTime(c.startTime)} - {formatTime(c.endTime)} · {c.studentName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {c.subject}
                      {c.parentPhone ? ` · Parent: ${c.parentPhone}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-primary-700">
                    {c.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardContent className="p-5">
            <h2 className="text-lg font-bold text-slate-900">Upcoming classes (next 7 days)</h2>
            <div className="mt-2">
              <ClassList classes={weekClasses.map(toRow)} allowActions />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h2 className="text-lg font-bold text-slate-900">Demo requests</h2>
            <div className="mt-2">
              <DemoRequestList demos={demoRequests} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">My students</h2>
          {activeBookings.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No active bookings yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Student</th>
                    <th className="py-2 pr-4">Parent</th>
                    <th className="py-2 pr-4">Class</th>
                    <th className="py-2 pr-4">Schedule</th>
                    <th className="py-2 pr-4">Mode</th>
                    <th className="py-2 pr-4">Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeBookings.map((b) => (
                    <tr key={b.id}>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">{b.student.name}</td>
                      <td className="py-2.5 pr-4">
                        {b.parent.user.name}
                        {b.parent.user.phone ? ` · ${b.parent.user.phone}` : ""}
                      </td>
                      <td className="py-2.5 pr-4">
                        {b.student.class} {BOARD_LABELS[b.student.board] ?? b.student.board}
                      </td>
                      <td className="py-2.5 pr-4">{b.daysPerWeek} days/week · {b.hoursPerClass}h</td>
                      <td className="py-2.5 pr-4">{b.mode === "online" ? "Online" : "Home"}</td>
                      <td className="py-2.5 pr-4">{formatCurrency(b.monthlyFee)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">Recent classes and notes</h2>
          <div className="mt-2">
            <ClassList classes={pastClasses.map(toRow)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">Earnings and payments</h2>
          <p className="mt-2 text-sm text-slate-600">
            Monthly earnings from active bookings: <span className="font-semibold text-slate-900">{formatCurrency(monthlyEarnings)}</span>
            {pendingAmount > 0 && (
              <> · Pending from parents: <span className="font-semibold text-amber-700">{formatCurrency(pendingAmount)}</span></>
            )}
          </p>
          {pendingPayments.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-sm">
              {pendingPayments.map((p) => (
                <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                  <span>{p.studentName} · {p.month}</span>
                  <span className="font-semibold text-amber-700">{formatCurrency(p.amount)} pending</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Parents pay the monthly fee directly. Payment status is tracked by the admin team.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

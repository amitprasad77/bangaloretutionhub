import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import ClassScheduleForm from "@/components/classes/ClassScheduleForm";
import ClassList, { type ClassRow } from "@/components/classes/ClassList";
import { prisma } from "@/lib/prisma";
import { formatDate, formatCurrency, formatTime } from "@/lib/format";
import { BOARD_LABELS } from "@/lib/tutors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Booking details | Admin | Bangalore Tuition Hub" };

export default async function AdminBookingDetailPage({ params }: { params: { id: string } }) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.id },
    include: {
      parent: { include: { user: { select: { name: true, email: true, phone: true } } } },
      student: true,
      tutor: { include: { user: { select: { name: true, email: true } } } },
      classes: { orderBy: [{ date: "asc" }, { startTime: "asc" }] },
      payments: { orderBy: { month: "desc" } },
    },
  });
  if (!booking) notFound();

  const rows: ClassRow[] = booking.classes.map((c) => ({
    id: c.id,
    date: c.date.toISOString(),
    startTime: c.startTime,
    endTime: c.endTime,
    subject: c.subject,
    status: c.status,
    topics: c.topics,
    notes: c.notes,
    studentName: booking.student.name,
    tutorName: booking.tutor.user.name,
  }));

  const defaultWeekdays = booking.daysPerWeek >= 5 ? [1, 2, 3, 4, 5] : [1, 3, 5];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/bookings" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary-700">
          <ArrowLeft className="h-4 w-4" /> All bookings
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          {booking.student.name} · Class {booking.student.class} {BOARD_LABELS[booking.student.board] ?? booking.student.board}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {booking.plan} plan · {booking.daysPerWeek} classes/week · {booking.hoursPerClass}h per class ·{" "}
          {formatCurrency(booking.monthlyFee)}/month · {booking.mode === "online" ? "Online" : "Home tuition"} ·{" "}
          <span className="capitalize">{booking.status}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card>
          <CardContent className="p-5 text-sm">
            <h2 className="text-base font-bold text-slate-900">People</h2>
            <p className="mt-2 text-slate-700">
              <span className="text-slate-500">Parent:</span> {booking.parent.user.name} · {booking.parent.user.phone ?? "-"}
            </p>
            <p className="mt-1 text-slate-700">
              <span className="text-slate-500">Tutor:</span>{" "}
              <Link href={`/tutors/${booking.tutorId}`} className="font-medium text-primary-700 hover:underline">
                {booking.tutor.user.name}
              </Link>{" "}
              · {booking.tutor.user.email}
            </p>
            <p className="mt-1 text-slate-700">
              <span className="text-slate-500">Subjects:</span> {booking.subjects.join(", ")}
            </p>
            <p className="mt-1 text-slate-700">
              <span className="text-slate-500">Start:</span> {formatDate(booking.startDate)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 text-sm">
            <h2 className="text-base font-bold text-slate-900">Payments</h2>
            {booking.payments.length === 0 ? (
              <p className="mt-2 text-slate-600">No payments yet.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {booking.payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between">
                    <span>{p.month}</span>
                    <span className="flex items-center gap-2">
                      {formatCurrency(p.amount)}
                      <span className={p.status === "paid" ? "text-xs font-semibold text-emerald-700" : "text-xs font-semibold text-amber-700"}>
                        {p.status}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-5">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Create recurring classes</h2>
          <ClassScheduleForm bookingId={booking.id} subjects={booking.subjects} defaultWeekdays={defaultWeekdays} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">All classes ({rows.length})</h2>
          <div className="mt-2">
            <ClassList classes={rows} allowActions showTutor={false} />
          </div>
          {rows.length > 0 && (
            <p className="mt-3 text-xs text-slate-500">
              First class starts at {formatTime(rows[0].startTime)}. Classes can be rescheduled or cancelled here.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, Mail, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import ClassList, { type ClassRow } from "@/components/classes/ClassList";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { formatDate, formatCurrency, monthLabel } from "@/lib/format";
import { BOARD_LABELS } from "@/lib/tutors";
import { PLAN_META } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Bookings and Payments | Bangalore Tuition Hub" };

export default async function ParentBookingsPage({
  searchParams,
}: {
  searchParams: { created?: string };
}) {
  const user = await getSessionUser();
  if (!user) return null;

  const parent = await prisma.parentProfile.findUnique({
    where: { userId: user.id },
    include: {
      bookings: {
        orderBy: { createdAt: "desc" },
        include: {
          student: true,
          tutor: { include: { user: { select: { name: true, email: true, phone: true } } } },
          classes: { orderBy: [{ date: "asc" }, { startTime: "asc" }] },
          payments: { orderBy: { month: "desc" } },
        },
      },
    },
  });

  const bookings = parent?.bookings ?? [];
  const createdBooking = searchParams.created ? bookings.find((b) => b.id === searchParams.created) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Bookings, classes and payments</h1>
        <p className="mt-1 text-sm text-slate-600">View your class schedule, tutor contacts and payment status.</p>
      </div>

      {createdBooking && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0" />
          <div>
            <p className="font-bold">Booking confirmed!</p>
            <p className="mt-0.5">
              {createdBooking.student.name} is booked with {createdBooking.tutor.user.name} on the{" "}
              {PLAN_META[createdBooking.plan].label} plan. Monthly fee: {formatCurrency(createdBooking.monthlyFee)}.
              {" "}The tutor will contact you to fix the class days and times.
            </p>
            <p className="mt-1 text-xs">Booking ID: {createdBooking.id}</p>
          </div>
        </div>
      )}

      {bookings.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-slate-600">
            No bookings yet.{" "}
            <Link href="/parent-dashboard/enquiries" className="font-semibold text-primary-700 hover:underline">
              Check your enquiries
            </Link>{" "}
            to schedule a demo and confirm a tutor.
          </CardContent>
        </Card>
      ) : (
        bookings.map((b) => {
          const upcoming = b.classes.filter((c) => c.status !== "cancelled" && new Date(c.date) >= today);
          const past = b.classes.filter((c) => new Date(c.date) < today && c.status !== "cancelled").reverse();
          const toRow = (c: (typeof b.classes)[number]): ClassRow => ({
            id: c.id,
            date: c.date.toISOString(),
            startTime: c.startTime,
            endTime: c.endTime,
            subject: c.subject,
            status: c.status,
            topics: c.topics,
            notes: c.notes,
            studentName: b.student.name,
            tutorName: b.tutor.user.name,
          });
          const pendingAmount = b.payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0);

          return (
            <Card key={b.id}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {b.student.name} · Class {b.student.class} {BOARD_LABELS[b.student.board] ?? b.student.board}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Tutor: <span className="font-semibold text-slate-900">{b.tutor.user.name}</span> ·{" "}
                      {PLAN_META[b.plan].label} plan · {b.daysPerWeek} classes/week · {b.hoursPerClass}h per class ·{" "}
                      {formatCurrency(b.monthlyFee)}/month
                    </p>
                    <p className="text-xs text-slate-500">
                      Started {formatDate(b.startDate)} · {b.mode === "online" ? "Online" : "Home tuition"} ·{" "}
                      <span className="capitalize">{b.status}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {b.tutor.user.phone && (
                      <a
                        href={`tel:${b.tutor.user.phone}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-primary-200 px-3 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50"
                      >
                        <Phone className="h-4 w-4" /> Contact tutor
                      </a>
                    )}
                    <a
                      href={`mailto:${b.tutor.user.email}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Mail className="h-4 w-4" /> Email
                    </a>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                      Upcoming classes ({upcoming.length})
                    </h3>
                    <div className="mt-1">
                      <ClassList classes={upcoming.map(toRow)} />
                    </div>

                    {past.length > 0 && (
                      <>
                        <h3 className="mt-5 text-sm font-bold uppercase tracking-wide text-slate-500">
                          Past classes and notes
                        </h3>
                        <div className="mt-1">
                          <ClassList classes={past.map(toRow)} />
                        </div>
                      </>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Payments</h3>
                    {b.payments.length === 0 ? (
                      <p className="mt-2 text-sm text-slate-600">No payments yet.</p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {b.payments.map((p) => (
                          <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
                            <span className="text-slate-700">{monthLabel(p.month)}</span>
                            <span className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900">{formatCurrency(p.amount)}</span>
                              <span
                                className={
                                  p.status === "paid"
                                    ? "rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700"
                                    : p.status === "pending"
                                    ? "rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700"
                                    : "rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700"
                                }
                              >
                                {p.status}
                              </span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {pendingAmount > 0 && (
                      <p className="mt-2 text-xs font-medium text-amber-700">
                        Pending: {formatCurrency(pendingAmount)}. Pay your tutor directly or contact support.
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}

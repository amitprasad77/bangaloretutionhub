import Link from "next/link";
import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/Card";
import { prisma } from "@/lib/prisma";
import { formatDate, formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Bookings | Admin | Bangalore Tuition Hub" };

const statusStyles: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700",
  paused: "bg-amber-50 text-amber-700",
  completed: "bg-slate-100 text-slate-600",
  cancelled: "bg-red-50 text-red-700",
};

export default async function AdminBookingsPage() {
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      parent: { include: { user: { select: { name: true } } } },
      student: true,
      tutor: { include: { user: { select: { name: true } } } },
      _count: { select: { classes: true } },
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Bookings</h1>
        <p className="mt-1 text-sm text-slate-600">{bookings.length} booking{bookings.length === 1 ? "" : "s"}</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {bookings.length === 0 ? (
            <p className="p-6 text-sm text-slate-600">No bookings yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Parent</th>
                    <th className="px-4 py-3">Tutor</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Fee</th>
                    <th className="px-4 py-3">Classes</th>
                    <th className="px-4 py-3">Start</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{b.student.name} (Class {b.student.class})</td>
                      <td className="px-4 py-3">{b.parent.user.name}</td>
                      <td className="px-4 py-3">{b.tutor.user.name}</td>
                      <td className="px-4 py-3">{b.plan} · {b.daysPerWeek}d × {b.hoursPerClass}h</td>
                      <td className="px-4 py-3">{formatCurrency(b.monthlyFee)}/mo</td>
                      <td className="px-4 py-3">{b._count.classes}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatDate(b.startDate)}</td>
                      <td className="px-4 py-3">
                        <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", statusStyles[b.status] ?? "bg-slate-100")}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/bookings/${b.id}`} className="font-semibold text-primary-700 hover:underline">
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

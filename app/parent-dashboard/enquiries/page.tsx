import Link from "next/link";
import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { formatDate } from "@/lib/format";
import { BOARD_LABELS } from "@/lib/tutors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "My Enquiries | Bangalore Tuition Hub" };

const statusStyles: Record<string, string> = {
  open: "bg-amber-50 text-amber-700",
  matched: "bg-primary-50 text-primary-700",
  closed: "bg-slate-100 text-slate-600",
};

export default async function ParentEnquiriesPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const parent = await prisma.parentProfile.findUnique({
    where: { userId: user.id },
    include: {
      enquiries: {
        orderBy: { createdAt: "desc" },
        include: {
          student: true,
          tutorMatches: {
            include: { tutor: { include: { user: { select: { name: true } } } } },
          },
        },
      },
    },
  });

  const enquiries = parent?.enquiries ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My enquiries</h1>
          <p className="mt-1 text-sm text-slate-600">Schedule a free demo with your matched tutors, then pick a plan.</p>
        </div>
        <ButtonLink href="/enquiry" variant="accent">Send new enquiry</ButtonLink>
      </div>

      {enquiries.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-slate-600">
            You have not sent any enquiry yet.{" "}
            <Link href="/enquiry" className="font-semibold text-primary-700 hover:underline">Send your first enquiry</Link>.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <Card key={e.id}>
              <CardContent className="flex flex-wrap items-start justify-between gap-3 p-5">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {e.student?.name ?? "Student"} · Class {e.class} {BOARD_LABELS[e.board] ?? e.board}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {e.subjects.join(", ")} · {e.area} · {formatDate(e.createdAt)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {e.tutorMatches.length === 0
                      ? "Waiting for tutor match"
                      : e.tutorMatches.map((m) => `${m.tutor.user.name} (${m.demoStatus.toLowerCase()})`).join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyles[e.status] ?? "bg-slate-100 text-slate-700"}`}>
                    {e.status}
                  </span>
                  <ButtonLink href={`/parent-dashboard/enquiries/${e.id}`} size="sm" variant="outline">
                    View
                  </ButtonLink>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

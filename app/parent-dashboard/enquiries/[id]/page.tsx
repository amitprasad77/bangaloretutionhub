import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import EnquiryMatches, { type ParentMatch } from "@/components/parent/EnquiryMatches";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { formatDate } from "@/lib/format";
import { BOARD_LABELS } from "@/lib/tutors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Enquiry details | Bangalore Tuition Hub" };

export default async function ParentEnquiryDetailPage({ params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return null;

  const parent = await prisma.parentProfile.findUnique({ where: { userId: user.id } });
  if (!parent) notFound();

  const enquiry = await prisma.enquiry.findFirst({
    where: { id: params.id, parentId: parent.id },
    include: {
      student: true,
      tutorMatches: {
        orderBy: { createdAt: "asc" },
        include: { tutor: { include: { user: { select: { name: true } } } } },
      },
    },
  });
  if (!enquiry) notFound();

  const matches: ParentMatch[] = enquiry.tutorMatches.map((m) => ({
    id: m.id,
    tutorId: m.tutorId,
    tutorName: m.tutor.user.name,
    subjects: m.tutor.subjects,
    areas: m.tutor.areas,
    rating: m.tutor.rating,
    mode: m.tutor.teachingMode,
    demoStatus: m.demoStatus,
    demoDate: m.demoDate ? m.demoDate.toISOString() : null,
    demoTime: m.demoTime,
    demoNotes: m.demoNotes,
    demoPaid: m.demoPaid,
    confirmed: m.confirmed,
  }));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/parent-dashboard/enquiries" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary-700">
          <ArrowLeft className="h-4 w-4" /> My enquiries
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          {enquiry.student?.name ?? "Student"} · Class {enquiry.class} {BOARD_LABELS[enquiry.board] ?? enquiry.board}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {enquiry.subjects.join(", ")} · {enquiry.area} · {enquiry.mode === "online" ? "Online" : "Home tuition"} ·{" "}
          {formatDate(enquiry.createdAt)}
        </p>
      </div>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">Your requirement</h2>
          <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            {[
              ["Class", `Class ${enquiry.class}`],
              ["Board", BOARD_LABELS[enquiry.board] ?? enquiry.board],
              ["Subjects", enquiry.subjects.join(", ")],
              ["Area", enquiry.area],
              ["Preferred days", enquiry.preferredDays.join(", ") || "-"],
              ["Preferred time", enquiry.preferredTime ?? "Any"],
              ["Status", enquiry.status],
              ["Notes", enquiry.notes ?? "-"],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-2 border-b border-slate-100 py-1.5">
                <dt className="w-28 flex-shrink-0 text-slate-500">{k}</dt>
                <dd className="text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-bold text-slate-900">Matched tutors and demo classes</h2>
        <EnquiryMatches matches={matches} />
      </div>
    </div>
  );
}

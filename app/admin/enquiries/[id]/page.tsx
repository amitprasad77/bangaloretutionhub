import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarClock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import AssignTutorsPanel from "@/components/admin/AssignTutorsPanel";
import { prisma } from "@/lib/prisma";
import { scoreTutorForEnquiry, type ScoredTutor } from "@/lib/matching";
import { calculateDistance } from "@/lib/geo";
import { formatDate } from "@/lib/format";
import { BOARD_LABELS } from "@/lib/tutors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Enquiry details | Admin | Bangalore Tuition Hub" };

const demoStyles: Record<string, string> = {
  REQUESTED: "bg-amber-50 text-amber-700",
  SCHEDULED: "bg-primary-50 text-primary-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
};

export default async function AdminEnquiryDetailPage({ params }: { params: { id: string } }) {
  const enquiry = await prisma.enquiry.findUnique({
    where: { id: params.id },
    include: {
      parent: { include: { user: { select: { name: true, email: true, phone: true } } } },
      student: true,
      areaData: true,
      tutorMatches: {
        include: { tutor: { include: { user: { select: { name: true } } } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!enquiry) notFound();

  const verifiedTutors = await prisma.tutorProfile.findMany({
    where: { status: "VERIFIED", isActive: true },
    include: { user: { select: { name: true } } },
  });

  const areaRow =
    enquiry.areaData ?? (await prisma.area.findUnique({ where: { name: enquiry.area } }));
  const lat = areaRow?.latitude ?? null;
  const lng = areaRow?.longitude ?? null;

  const candidates: ScoredTutor[] = verifiedTutors
    .map((t) => {
      const distanceKm =
        lat != null && lng != null && t.latitude != null && t.longitude != null
          ? calculateDistance(lat, lng, t.latitude, t.longitude)
          : null;
      return scoreTutorForEnquiry(
        t,
        { subjects: enquiry.subjects, board: enquiry.board, area: enquiry.area, mode: enquiry.mode },
        distanceKm
      );
    })
    .filter((x): x is ScoredTutor => x !== null)
    .sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/enquiries" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary-700">
          <ArrowLeft className="h-4 w-4" /> All enquiries
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          Enquiry · {enquiry.studentName ?? enquiry.student?.name ?? enquiry.parentName ?? enquiry.parent?.user.name ?? "Parent"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Class {enquiry.class} {BOARD_LABELS[enquiry.board] ?? enquiry.board} · {enquiry.subjects.join(", ")} ·{" "}
          {enquiry.area} · {formatDate(enquiry.createdAt)}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-5">
            <h2 className="text-lg font-bold text-slate-900">Student requirements</h2>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {[
                ["Parent", enquiry.parentName ?? enquiry.parent?.user.name ?? "-"],
                ["Phone", enquiry.parentPhone ?? enquiry.parent?.user.phone ?? "-"],
                ["Email", enquiry.parentEmail ?? enquiry.parent?.user.email ?? "-"],
                ["Student", enquiry.studentName ?? enquiry.student?.name ?? "-"],
                ["Class", `Class ${enquiry.class}`],
                ["Board", BOARD_LABELS[enquiry.board] ?? enquiry.board],
                ["Subjects", enquiry.subjects.join(", ")],
                ["Mode", enquiry.mode === "online" ? "Online" : "At home"],
                ["Preferred days", enquiry.preferredDays.join(", ") || "-"],
                ["Preferred time", enquiry.preferredTime ?? "Any"],
                ["Area", enquiry.area],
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

        <Card>
          <CardContent className="p-5">
            <h2 className="text-lg font-bold text-slate-900">Matched tutors</h2>
            {enquiry.tutorMatches.length === 0 ? (
              <p className="mt-2 text-sm text-slate-600">No tutor assigned yet.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {enquiry.tutorMatches.map((m) => (
                  <li key={m.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link href={`/tutors/${m.tutorId}`} className="text-sm font-semibold text-slate-900 hover:text-primary-700">
                        {m.tutor.user.name}
                      </Link>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${demoStyles[m.demoStatus] ?? "bg-slate-100 text-slate-700"}`}>
                        {m.demoStatus.toLowerCase()}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <CalendarClock className="h-3.5 w-3.5" />
                      {m.demoDate ? `${formatDate(m.demoDate)} · ${m.demoTime ?? ""}` : "Demo not scheduled"}
                      {m.demoPaid ? " · Paid demo" : ""}
                    </p>
                    {m.confirmed && <p className="mt-1 text-xs font-semibold text-emerald-700">Booking confirmed</p>}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-5">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Tutor matching</h2>
          <AssignTutorsPanel
            enquiryId={enquiry.id}
            candidates={candidates}
            assignedIds={enquiry.tutorMatches.map((m) => m.tutorId)}
          />
        </CardContent>
      </Card>
    </div>
  );
}

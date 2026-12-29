import Link from "next/link";
import type { Metadata } from "next";
import { BadgeCheck, CalendarDays, GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import DemoRequestList, { type DemoRequest } from "@/components/tutor/DemoRequestList";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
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

  const matches = await prisma.enquiryTutorMatch.findMany({
    where: { tutorId: tutor.id },
    orderBy: { createdAt: "desc" },
    include: {
      enquiry: true,
    },
  });

  const demoRequests: DemoRequest[] = matches
    .filter((m) => m.demoStatus === "REQUESTED" || m.demoStatus === "SCHEDULED")
    .map((m) => ({
      matchId: m.id,
      studentName: m.enquiry.studentName ?? "Student",
      parentName: m.enquiry.parentName ?? "Parent",
      subjects: m.enquiry.subjects,
      area: m.enquiry.area,
      mode: m.enquiry.mode,
      demoDate: m.demoDate ? m.demoDate.toISOString() : null,
      demoTime: m.demoTime,
      demoStatus: m.demoStatus,
    }));

  const scheduledDemos = demoRequests.filter((d) => d.demoStatus === "SCHEDULED").length;
  const newRequests = demoRequests.filter((d) => d.demoStatus === "REQUESTED").length;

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
        <ButtonLink href="/tutor-dashboard/profile" variant="outline">
          Edit profile
        </ButtonLink>
      </div>

      {tutor.status === "PENDING" && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Your profile is waiting for admin review. Complete your subjects and areas in{" "}
          <Link href="/tutor-dashboard/profile" className="font-semibold underline">
            My Profile
          </Link>{" "}
          to get verified faster.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <GraduationCap className="h-5 w-5 text-primary-600" />
            <p className="mt-2 text-xl font-extrabold text-slate-900">{newRequests}</p>
            <p className="text-xs font-medium text-slate-600">New demo requests</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <CalendarDays className="h-5 w-5 text-primary-600" />
            <p className="mt-2 text-xl font-extrabold text-slate-900">{scheduledDemos}</p>
            <p className="text-xs font-medium text-slate-600">Scheduled demos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <GraduationCap className="h-5 w-5 text-primary-600" />
            <p className="mt-2 text-xl font-extrabold text-slate-900">{tutor.areas.length}</p>
            <p className="text-xs font-medium text-slate-600">Areas served</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">Demo requests</h2>
          <div className="mt-2">
            <DemoRequestList demos={demoRequests} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">Your details</h2>
          <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {[
              ["Subjects", tutor.subjects.join(", ") || "-"],
              ["Boards", tutor.boards.map((b) => BOARD_LABELS[b] ?? b).join(", ") || "-"],
              ["Areas", tutor.areas.join(", ") || "-"],
              ["Experience", `${tutor.experience} years`],
              ["Teaching mode", tutor.teachingMode],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-2 border-b border-slate-100 py-1.5">
                <dt className="w-28 flex-shrink-0 text-slate-500">{k}</dt>
                <dd className="text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}

import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { BOARD_LABELS } from "@/lib/tutors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "My Students | Bangalore Tuition Hub" };

export default async function ParentStudentsPage() {
  const user = await getSessionUser();
  if (!user) return null;

  const parent = await prisma.parentProfile.findUnique({
    where: { userId: user.id },
    include: {
      students: {
        orderBy: { createdAt: "desc" },
        include: { bookings: { where: { status: "active" }, select: { id: true } } },
      },
    },
  });

  const students = parent?.students ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My students</h1>
          <p className="mt-1 text-sm text-slate-600">Each enquiry adds the student here.</p>
        </div>
        <ButtonLink href="/enquiry" variant="accent">Add student via enquiry</ButtonLink>
      </div>

      {students.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-slate-600">
            No students yet. Send an enquiry with your child&apos;s details and they will show here.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {students.map((s) => (
            <Card key={s.id}>
              <CardContent className="p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <h2 className="mt-3 text-lg font-bold text-slate-900">{s.name}</h2>
                <p className="text-sm text-slate-600">
                  Class {s.class} · {BOARD_LABELS[s.board] ?? s.board}
                </p>
                <p className="mt-2 text-xs text-slate-500">{s.subjects.join(", ") || "No subjects"}</p>
                <p className="mt-3 text-xs font-semibold text-primary-700">
                  {s.bookings.length > 0 ? `${s.bookings.length} active booking` : "No active booking"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

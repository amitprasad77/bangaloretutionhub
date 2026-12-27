import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import BookingForm from "@/components/parent/BookingForm";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { PLAN_META, SCHEDULE_OPTIONS } from "@/lib/pricing";
import { BOARD_LABELS } from "@/lib/tutors";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Confirm tutor and choose plan | Bangalore Tuition Hub" };

export default async function BookTutorPage({ params }: { params: { matchId: string } }) {
  const user = await getSessionUser();
  if (!user) return null;

  const parent = await prisma.parentProfile.findUnique({ where: { userId: user.id } });
  if (!parent) notFound();

  const match = await prisma.enquiryTutorMatch.findUnique({
    where: { id: params.matchId },
    include: {
      enquiry: true,
      tutor: { include: { user: { select: { name: true } } } },
    },
  });
  if (!match || match.enquiry.parentId !== parent.id) notFound();
  if (match.confirmed) redirect("/parent-dashboard/bookings");
  if (match.demoStatus !== "COMPLETED") redirect(`/parent-dashboard/enquiries/${match.enquiryId}`);

  const mode = match.enquiry.mode === "online" ? "online" : "home";
  const rows = await prisma.pricingPlan.findMany({
    where: { class: match.enquiry.class, board: match.enquiry.board, mode },
  });

  const priceMap: Record<string, number> = {};
  for (const r of rows) {
    priceMap[`${r.daysPerWeek}|${r.hoursPerClass}|${r.plan}`] = r.baseFee;
  }
  const schedules = SCHEDULE_OPTIONS.filter((s) => priceMap[`${s.daysPerWeek}|${s.hoursPerClass}|FOUNDATION`] != null);
  const plans = (["FOUNDATION", "ADVANCE", "ELITE"] as const)
    .filter((p) => priceMap[`${schedules[0]?.daysPerWeek ?? 3}|${schedules[0]?.hoursPerClass ?? 1}|${p}`] != null)
    .map((p) => ({ plan: p, label: PLAN_META[p].label, description: PLAN_META[p].description, features: PLAN_META[p].features }));

  if (schedules.length === 0 || plans.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
        No pricing plans are set for this class and board yet. Please contact us at +91 89044 57689.
      </div>
    );
  }

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/parent-dashboard/enquiries/${match.enquiryId}`} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-primary-700">
          <ArrowLeft className="h-4 w-4" /> Back to enquiry
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
          Confirm {match.tutor.user.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Class {match.enquiry.class} {BOARD_LABELS[match.enquiry.board] ?? match.enquiry.board} ·{" "}
          {match.enquiry.subjects.join(", ")} · Demo done on {formatDate(match.demoDate)}
        </p>
      </div>

      <Card>
        <CardContent className="p-5 text-sm text-slate-700">
          <p>
            <span className="font-semibold text-slate-900">How it works:</span> Pick a plan and schedule. Classes start
            from your start date. You pay monthly. The first payment is marked as pending in your dashboard.
          </p>
        </CardContent>
      </Card>

      <BookingForm
        matchId={match.id}
        mode={mode}
        plans={plans}
        schedules={schedules}
        priceMap={priceMap}
        defaultStartDate={tomorrow}
      />

      <div className="text-sm">
        <ButtonLink href={`/parent-dashboard/enquiries/${match.enquiryId}`} variant="ghost" size="sm">
          Not sure yet? Go back
        </ButtonLink>
      </div>
    </div>
  );
}

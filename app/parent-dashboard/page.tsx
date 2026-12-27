import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/user";
import { dashboardPath } from "@/lib/utils";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Parent Dashboard | Bangalore Tuition Hub",
};

export default async function ParentDashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/parent-dashboard");
  if (user.role !== "PARENT") redirect(dashboardPath(user.role));

  return (
    <DashboardShell
      title={`Welcome, ${user.name}`}
      subtitle="This is your parent dashboard."
      user={user}
    >
      <p className="mt-4 text-sm text-slate-600">
        Your students, bookings, classes and payments will show here in Phase 4.
        For now, your account and login are ready.
      </p>
    </DashboardShell>
  );
}

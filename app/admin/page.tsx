import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/user";
import { dashboardPath } from "@/lib/utils";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin | Bangalore Tuition Hub",
};

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect(dashboardPath(user.role));

  return (
    <DashboardShell title="Admin panel" subtitle="Manage enquiries, tutors and bookings." user={user}>
      <p className="mt-4 text-sm text-slate-600">
        Enquiry management and tutor matching will show here in Phase 3.
      </p>
    </DashboardShell>
  );
}

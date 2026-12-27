import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/user";
import { dashboardPath } from "@/lib/utils";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/tutor-dashboard", label: "Overview" },
  { href: "/tutor-dashboard/profile", label: "My Profile" },
];

export default async function TutorDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/tutor-dashboard");
  if (user.role !== "TUTOR") redirect(dashboardPath(user.role));

  return (
    <DashboardShell user={user} nav={NAV}>
      {children}
    </DashboardShell>
  );
}

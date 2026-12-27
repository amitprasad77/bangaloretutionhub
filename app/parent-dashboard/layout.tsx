import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/user";
import { dashboardPath } from "@/lib/utils";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/parent-dashboard", label: "Overview" },
  { href: "/parent-dashboard/enquiries", label: "Enquiries" },
  { href: "/parent-dashboard/students", label: "My Students" },
  { href: "/parent-dashboard/bookings", label: "Bookings" },
];

export default async function ParentDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/parent-dashboard");
  if (user.role !== "PARENT") redirect(dashboardPath(user.role));

  return (
    <DashboardShell user={user} nav={NAV}>
      {children}
    </DashboardShell>
  );
}

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/user";
import { dashboardPath } from "@/lib/utils";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/tutors", label: "Tutors" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect(dashboardPath(user.role));

  return (
    <DashboardShell user={user} nav={NAV}>
      {children}
    </DashboardShell>
  );
}

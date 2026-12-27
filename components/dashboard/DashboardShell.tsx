import Link from "next/link";
import { GraduationCap, Home } from "lucide-react";
import SignOutButton from "@/components/auth/SignOutButton";
import DashboardNav, { type NavItem } from "@/components/dashboard/DashboardNav";

export default function DashboardShell({
  user,
  nav,
  children,
}: {
  user: { name: string; email: string; role: string };
  nav?: NavItem[];
  children?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="container-custom flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-600 to-primary-800 text-white">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="text-base font-extrabold text-primary-950">
              Bangalore <span className="text-primary-600">Tuition Hub</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Homepage</span>
            </Link>
            <span className="hidden text-sm text-slate-600 md:inline">
              {user.name} · <span className="text-xs font-semibold uppercase text-primary-600">{user.role}</span>
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>
      {nav && nav.length > 0 && <DashboardNav items={nav} />}
      <main className="container-custom py-8">{children}</main>
    </div>
  );
}

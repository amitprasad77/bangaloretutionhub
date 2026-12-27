import Link from "next/link";
import { GraduationCap, Home } from "lucide-react";
import SignOutButton from "@/components/auth/SignOutButton";

export default function DashboardShell({
  title,
  subtitle,
  user,
  children,
}: {
  title: string;
  subtitle: string;
  user: { name: string; email: string; role: string };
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
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="container-custom py-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-primary-600">{user.role}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-700">
            Signed in as <span className="font-semibold">{user.name}</span> ({user.email})
          </p>
          {children}
        </div>
      </main>
    </div>
  );
}

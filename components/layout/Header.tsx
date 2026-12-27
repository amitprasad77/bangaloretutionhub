"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X, Phone, GraduationCap, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Dropdown } from "@/components/ui/Dropdown";
import { dashboardPath } from "@/lib/utils";

const links = [
  { href: "/#plans", label: "Plans" },
  { href: "/#subjects", label: "Subjects" },
  { href: "/#boards", label: "Boards" },
  { href: "/#classes", label: "Classes" },
  { href: "/#areas", label: "Areas" },
  { href: "/signup?role=tutor", label: "Become a Tutor" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const goToDashboard = () => {
    if (user) router.push(dashboardPath(user.role));
  };

  const handleSignOut = async () => {
    await signOut();
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-primary-100 bg-white/90 backdrop-blur">
      <nav className="container-custom flex h-16 items-center justify-between gap-4 md:h-20">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-md">
            <GraduationCap className="h-6 w-6" />
          </span>
          <span className="text-lg font-extrabold leading-tight tracking-tight text-primary-950 md:text-xl">
            Bangalore <span className="text-primary-600">Tuition Hub</span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition hover:text-primary-700"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="tel:+918904457689"
            className="flex items-center gap-2 text-sm font-semibold text-primary-700 hover:text-primary-900"
          >
            <Phone className="h-4 w-4" />
            <span className="hidden xl:inline">+91 89044 57689</span>
          </a>

          {!loading && user ? (
            <Dropdown
              align="right"
              trigger={
                <span className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">
                    {initials}
                  </span>
                  <span className="hidden text-sm font-semibold text-slate-700 xl:inline">
                    {user.name.split(" ")[0]}
                  </span>
                </span>
              }
              items={[
                {
                  label: user.role === "TUTOR" ? "Tutor Dashboard" : user.role === "ADMIN" ? "Admin Panel" : "Parent Dashboard",
                  icon: <LayoutDashboard className="h-4 w-4" />,
                  onSelect: goToDashboard,
                },
                {
                  label: "Log out",
                  icon: <LogOut className="h-4 w-4" />,
                  onSelect: handleSignOut,
                  danger: true,
                },
              ]}
            />
          ) : (
            !loading && (
              <>
                <Link
                  href="/login"
                  className="rounded-lg border border-primary-200 px-4 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-50"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Sign up
                </Link>
              </>
            )
          )}

          <Link
            href="/enquiry"
            className="rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-bold text-primary-950 shadow-sm transition hover:bg-accent-400"
          >
            Book Demo
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="text-primary-900 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-primary-100 bg-white px-4 pb-6 pt-4 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-slate-700 hover:text-primary-700"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex flex-col gap-3 border-t border-slate-100 pt-4">
              <a
                href="tel:+918904457689"
                className="flex items-center gap-2 font-semibold text-primary-700"
              >
                <Phone className="h-4 w-4" />
                +91 89044 57689
              </a>
              {!loading && user ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      goToDashboard();
                    }}
                    className="rounded-lg border border-primary-200 px-4 py-2 text-center text-sm font-semibold text-primary-700"
                  >
                    {user.role === "TUTOR" ? "Tutor Dashboard" : user.role === "ADMIN" ? "Admin Panel" : "Parent Dashboard"}
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-lg border border-red-200 px-4 py-2 text-center text-sm font-semibold text-red-600"
                  >
                    Log out
                  </button>
                </>
              ) : (
                !loading && (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="rounded-lg border border-primary-200 px-4 py-2 text-center text-sm font-semibold text-primary-700"
                    >
                      Log in
                    </Link>
                    <Link
                      href="/signup"
                      onClick={() => setOpen(false)}
                      className="rounded-lg border border-primary-200 px-4 py-2 text-center text-sm font-semibold text-primary-700"
                    >
                      Sign up
                    </Link>
                  </>
                )
              )}
              <Link
                href="/enquiry"
                onClick={() => setOpen(false)}
                className="rounded-lg bg-accent-500 px-4 py-2.5 text-center text-sm font-bold text-primary-950"
              >
                Book Free Demo
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X, Phone, GraduationCap, LayoutDashboard, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Dropdown } from "@/components/ui/Dropdown";
import { dashboardPath } from "@/lib/utils";

type NavChild = { label: string; text?: string; href: string; external?: boolean };
type NavItem = {
  label: string;
  href?: string;
  children?: NavChild[];
  footer?: NavChild;
};

const NAV: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Tutors",
    children: [
      { label: "Become a Tutor", text: "Who can apply, and how to register", href: "/signup" },
      { label: "Tutor Benefits", text: "What you get when you teach with us", href: "/#benefits" },
      { label: "Tutor FAQs", text: "Answers before you register", href: "/#faq" },
    ],
    footer: { label: "Meet the tutors on our panel", href: "/tutors" },
  },
  {
    label: "About Us",
    children: [
      { label: "About Bangalore Tuition Hub", text: "Who we are, and where we teach", href: "/#about" },
      { label: "Our Approach", text: "Measured for one child, step by step", href: "/#how-it-works" },
      { label: "Why Choose Us", text: "Our reasons, and how to check them", href: "/#benefits" },
    ],
    footer: { label: "Call or WhatsApp +91 62011 67558", href: "tel:+916201167558", external: true },
  },
  {
    label: "Parents",
    children: [
      { label: "Find a Tutor", text: "Tell us what your child needs", href: "/enquiry" },
      { label: "Online Tuition", text: "Live one-to-one video classes", href: "/enquiry?mode=online" },
      { label: "How It Works", text: "From your enquiry to the first class", href: "/#how-it-works" },
      { label: "Plans & Fees", text: "Work out the monthly fee", href: "/#plans" },
      { label: "FAQs", text: "Answers for parents", href: "/#faq" },
    ],
    footer: { label: "Request a tutor now", href: "/enquiry" },
  },
  { label: "Subjects", href: "/#subjects" },
  {
    label: "Boards",
    children: [
      { label: "CBSE", href: "/tutors?board=CBSE" },
      { label: "ICSE", href: "/tutors?board=ICSE" },
      { label: "IGCSE", href: "/tutors?board=IGCSE" },
      { label: "IB", href: "/tutors?board=IB" },
      { label: "Karnataka State Board", href: "/tutors?board=STATE_BOARD" },
      { label: "NIOS", href: "/tutors?board=NIOS" },
    ],
  },
  { label: "Areas", href: "/#areas" },
  { label: "Testimonials", href: "/#testimonials" },
  {
    label: "Resources",
    children: [
      { label: "Classes we cover", text: "Class 1 to 12 and degree", href: "/#classes" },
      { label: "Plans and fees", text: "Monthly plans at a glance", href: "/#plans" },
      { label: "Parent FAQs", text: "Common questions answered", href: "/#faq" },
    ],
  },
  {
    label: "Contact",
    children: [
      { label: "Call +91 62011 67558", text: "Mon-Sat, 9am to 8pm", href: "tel:+916201167558", external: true },
      { label: "WhatsApp", text: "Chat with our team", href: "https://wa.me/916201167558", external: true },
      { label: "Email", text: "bangaloretuitionhub@gmail.com", href: "mailto:bangaloretuitionhub@gmail.com", external: true },
    ],
    footer: { label: "Send an enquiry", href: "/enquiry" },
  },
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

  const renderLink = (c: NavChild) =>
    c.external ? (
      <a href={c.href} className="block text-sm font-semibold text-primary-700 hover:underline">
        {c.label}
      </a>
    ) : (
      <Link href={c.href} className="block text-sm font-semibold text-primary-700 hover:underline">
        {c.label}
      </Link>
    );

  return (
    <header className="sticky top-0 z-50 border-b border-primary-100 bg-white/90 backdrop-blur">
      <nav className="container-custom flex h-16 items-center justify-between gap-3 md:h-20">
        <Link href="/" className="flex flex-shrink-0 items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-md">
            <GraduationCap className="h-6 w-6" />
          </span>
          <span className="text-lg font-extrabold leading-tight tracking-tight text-primary-950 md:text-xl">
            Bangalore <span className="text-primary-600">Tuition Hub</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 xl:flex">
          {NAV.map((item) =>
            item.children ? (
              <div key={item.label} className="group relative">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-primary-50 hover:text-primary-700"
                  aria-haspopup="menu"
                >
                  {item.label}
                  <ChevronDown className="h-4 w-4" aria-hidden />
                </button>
                <div className="invisible absolute left-0 top-full z-50 w-72 translate-y-1 pt-2 opacity-0 transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                    {item.children.map((c) =>
                      c.external ? (
                        <a
                          key={c.label}
                          href={c.href}
                          className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-primary-50 hover:text-primary-700"
                        >
                          {c.label}
                          {c.text && <span className="mt-0.5 block text-xs font-normal text-slate-500">{c.text}</span>}
                        </a>
                      ) : (
                        <Link
                          key={c.label}
                          href={c.href}
                          className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-primary-50 hover:text-primary-700"
                        >
                          {c.label}
                          {c.text && <span className="mt-0.5 block text-xs font-normal text-slate-500">{c.text}</span>}
                        </Link>
                      )
                    )}
                    {item.footer && (
                      <div className="mt-1 border-t border-slate-100 px-3 pb-1 pt-2">{renderLink(item.footer)}</div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href ?? "/"}
                className="rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-primary-50 hover:text-primary-700"
              >
                {item.label}
              </Link>
            )
          )}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <a
            href="tel:+916201167558"
            className="hidden items-center gap-2 text-sm font-semibold text-primary-700 hover:text-primary-900 2xl:flex"
          >
            <Phone className="h-4 w-4" />
            <span>+91 62011 67558</span>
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
                  label: user.role === "TUTOR" ? "Tutor Dashboard" : "Admin Panel",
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
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Log in
              </Link>
            )
          )}

          <Link
            href="/signup"
            className="rounded-lg border border-primary-200 px-4 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-50"
          >
            Be a Tutor
          </Link>
          <Link
            href="/enquiry"
            className="rounded-lg bg-accent-500 px-4 py-2.5 text-sm font-bold text-primary-950 shadow-sm transition hover:bg-accent-400"
          >
            Book demo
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
        <div className="max-h-[75vh] overflow-y-auto border-t border-primary-100 bg-white px-4 pb-6 pt-4 md:hidden">
          <div className="flex flex-col gap-2">
            {NAV.map((item) =>
              item.children ? (
                <details key={item.label} className="rounded-lg border border-slate-100 px-3 py-2">
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-slate-800">
                    {item.label}
                    <ChevronDown className="h-4 w-4" />
                  </summary>
                  <div className="mt-2 flex flex-col gap-2 pl-1">
                    {item.children.map((c) =>
                      c.external ? (
                        <a key={c.label} href={c.href} onClick={() => setOpen(false)} className="text-sm text-slate-600">
                          {c.label}
                        </a>
                      ) : (
                        <Link key={c.label} href={c.href} onClick={() => setOpen(false)} className="text-sm text-slate-600">
                          {c.label}
                        </Link>
                      )
                    )}
                    {item.footer &&
                      (item.footer.external ? (
                        <a href={item.footer.href} className="text-sm font-semibold text-primary-700">
                          {item.footer.label}
                        </a>
                      ) : (
                        <Link href={item.footer.href} onClick={() => setOpen(false)} className="text-sm font-semibold text-primary-700">
                          {item.footer.label}
                        </Link>
                      ))}
                  </div>
                </details>
              ) : (
                <Link
                  key={item.label}
                  href={item.href ?? "/"}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-primary-50"
                >
                  {item.label}
                </Link>
              )
            )}

            <div className="mt-2 flex flex-col gap-3 border-t border-slate-100 pt-4">
              <a href="tel:+916201167558" className="flex items-center gap-2 font-semibold text-primary-700">
                <Phone className="h-4 w-4" />
                +91 62011 67558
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
                    {user.role === "TUTOR" ? "Tutor Dashboard" : "Admin Panel"}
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
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-primary-200 px-4 py-2 text-center text-sm font-semibold text-primary-700"
                  >
                    Log in
                  </Link>
                )
              )}
              <Link
                href="/signup"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-primary-200 px-4 py-2 text-center text-sm font-semibold text-primary-700"
              >
                Be a Tutor
              </Link>
              <Link
                href="/enquiry"
                onClick={() => setOpen(false)}
                className="rounded-lg bg-accent-500 px-4 py-2.5 text-center text-sm font-bold text-primary-950"
              >
                Book a Free Demo
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

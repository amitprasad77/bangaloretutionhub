"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Landmark, Sparkles, Target, X } from "lucide-react";

const COURSES = [
  {
    href: "/crash-course#class-10",
    icon: BookOpen,
    title: "Class 10 Crash Course",
    note: "CBSE, ICSE & State Board",
  },
  {
    href: "/crash-course#class-12",
    icon: GraduationCap,
    title: "Class 12 Crash Course",
    note: "Science, Commerce & Arts",
  },
  {
    href: "/crash-course#karnataka-state-board",
    icon: Landmark,
    title: "Karnataka State Board",
    note: "SSLC, 1st PUC & 2nd PUC",
  },
  {
    href: "/crash-course#kcet",
    icon: Target,
    title: "KCET Crash Course",
    note: "Physics, Chemistry, Maths & Biology",
  },
];

export default function CrashCourseFloat() {
  const [visible, setVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <aside
      aria-label="Crash Course 2026"
      data-own-colors="true"
      className="fixed bottom-24 left-4 right-4 z-40 sm:bottom-6 sm:left-auto sm:right-6 sm:w-[340px]"
    >
      {!mobileOpen && (
        <div className="flex justify-end sm:hidden">
          <div className="flex items-center overflow-hidden rounded-full border border-amber-300 bg-white shadow-[0_12px_35px_rgba(15,23,42,0.24)] dark:border-amber-500/30 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex items-center gap-2 px-4 py-3 text-sm font-extrabold text-stone-950"
              style={{ backgroundImage: "linear-gradient(to right, #fbbf24, #fb923c)" }}
            >
              <Sparkles className="h-4 w-4" /> Crash Course 2026
            </button>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss crash course notice"
              title="Dismiss"
              className="grid h-11 w-11 place-items-center text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div
        className={`overflow-hidden rounded-3xl border border-amber-200 bg-white shadow-[0_20px_55px_rgba(15,23,42,0.24)] dark:border-amber-500/25 dark:bg-slate-900 ${
          mobileOpen ? "block" : "hidden"
        } sm:block`}
      >
        <div
          className="relative px-5 pb-4 pt-4 text-stone-950"
          style={{ backgroundImage: "linear-gradient(to right, #fbbf24, #fb923c, #fbbf24)" }}
        >
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss crash course notice"
            title="Dismiss"
            className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-stone-950/10 text-stone-950 transition hover:bg-stone-950/20"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-stone-950">
            <Sparkles className="h-3 w-3" /> Admissions open
          </p>
          <h2 className="mt-2 pr-8 text-lg font-extrabold leading-tight text-stone-950">Crash Course 2026</h2>
          <p className="mt-0.5 text-xs font-semibold text-stone-900/80">
            Focused revision for board exams and KCET
          </p>
        </div>

        <div className="space-y-1.5 p-3">
          {COURSES.map((course) => {
            const Icon = course.icon;
            return (
              <Link
                key={course.href}
                href={course.href}
                className="group flex items-center gap-3 rounded-2xl border border-stone-200/80 bg-stone-50 px-3 py-2.5 transition hover:border-amber-300 hover:bg-amber-50 dark:border-slate-700/80 dark:bg-slate-800/60 dark:hover:border-amber-500/40 dark:hover:bg-slate-800"
              >
                <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-white text-amber-600 shadow-sm dark:bg-slate-900 dark:text-amber-400">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-sm font-bold leading-tight text-stone-900 dark:text-stone-100">
                    {course.title}
                  </strong>
                  <small className="mt-0.5 block text-[11px] font-medium leading-tight text-stone-500 dark:text-stone-400">
                    {course.note}
                  </small>
                </span>
                <ArrowRight className="h-4 w-4 flex-none text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-amber-600 dark:group-hover:text-amber-400" />
              </Link>
            );
          })}
        </div>

        <div className="border-t border-stone-100 p-3 dark:border-slate-800">
          <Link
            href="/crash-course"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-stone-800 dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300"
          >
            View crash courses <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
}

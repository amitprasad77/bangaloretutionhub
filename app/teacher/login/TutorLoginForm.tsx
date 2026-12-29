"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, CheckCircle2, Clock, Loader2, Smartphone } from "lucide-react";
import { ThemeToggle } from "@/components/clone/Header";

type TutorProfile = {
  id: string;
  fullName: string;
  email: string | null;
  whatsappNumber: string;
  teachingExperience: string;
  qualification: string | null;
  subjects: string[];
  boards: string[];
  preferredAreas: string[];
  teachingMode: string;
  currentlyWorking: boolean;
  availability: string | null;
  status: string;
  verified: boolean;
  createdAt: string;
};

const STORAGE_KEY = "bth_tutor";

const MODE_LABELS: Record<string, string> = {
  home: "At the student's home",
  online: "Online classes",
  both: "At home and online",
};

const STATUS_COPY: Record<string, { label: string; title: string; text: string }> = {
  verified: {
    label: "Verified",
    title: "Your profile is verified",
    text: "Parents can now see the Verified badge on your tutor profile and you are eligible for tutor matches.",
  },
  new: {
    label: "Verification pending",
    title: "Your profile is under verification",
    text: "Our team is checking your details. We will contact you on WhatsApp if anything else is needed.",
  },
  contacted: {
    label: "Verification in progress",
    title: "We are reviewing your profile",
    text: "Our team has your details and will reach out on WhatsApp to finish the verification.",
  },
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function TutorLoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY)) {
      router.replace("/teacher/dashboard");
    }
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotFound(false);
    const value = identifier.trim();
    if (!value) {
      setError("Please enter the email or WhatsApp number you registered with.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/tutor-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: value }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotFound(res.status === 404);
        setError(data.error || "Authentication failed. Please try again.");
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.tutor as TutorProfile));
      router.push("/teacher/dashboard");
    } catch {
      setError("Server connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      data-dashboard="true"
      className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 lg:grid lg:grid-cols-2"
    >
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Bangalore Tuition Hub"
            width={48}
            height={48}
            className="h-11 w-11 rounded-xl bg-white object-contain p-0.5 dark:hidden"
          />
          <img
            src="/dark_theme_logo.jpeg"
            alt="Bangalore Tuition Hub"
            width={48}
            height={48}
            className="hidden h-11 w-11 rounded-xl bg-white object-contain p-0.5 dark:block"
          />
          <span className="text-lg font-bold">Bangalore Tuition Hub</span>
        </Link>
        <div className="relative max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-200">Tutor Portal</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-white">
            Your classes and students, all in one place.
          </h1>
          <ul className="mt-8 space-y-4">
            {[
              "Mark each class as done or missed in a few taps",
              "Track every student's monthly classes and hours",
              "Parents see your updates straight away",
            ].map((feature) => (
              <li key={feature} className="flex items-start gap-3 text-sm text-indigo-100">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-indigo-200/80">
          Verified home and online tutors · Bangalore
        </p>
      </aside>

      <div className="flex min-h-screen flex-col px-4 py-5 sm:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 lg:invisible">
            <img
              src="/logo.png"
              alt="Bangalore Tuition Hub"
              width={48}
              height={48}
              className="h-9 w-9 rounded-xl object-contain dark:hidden"
            />
            <img
              src="/dark_theme_logo.jpeg"
              alt="Bangalore Tuition Hub"
              width={48}
              height={48}
              className="hidden h-9 w-9 rounded-xl object-contain dark:block"
            />
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Bangalore Tuition Hub
            </span>
          </Link>
          <ThemeToggle buttonClassName="relative flex h-9 w-9 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white" />
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm animate-fadeIn">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400 lg:hidden">
              Tutor Portal
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:mt-0">
              Tutor sign in
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Use the email or WhatsApp number you registered with.
            </p>

            <div className="mt-8">
              <form onSubmit={onSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="tutor-identifier"
                    className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Email or WhatsApp number
                  </label>
                  <div className="flex h-12 items-center rounded-xl border border-slate-300 bg-white transition focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-900">
                    <Smartphone className="ml-3.5 h-4 w-4 shrink-0 text-slate-400" />
                    <input
                      id="tutor-identifier"
                      name="identifier"
                      type="text"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="ananya@example.com / 98765 43210"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value);
                        if (error) setError("");
                        if (notFound) setNotFound(false);
                      }}
                      className="h-full min-w-0 flex-1 bg-transparent px-3 text-base font-medium text-slate-900 placeholder:text-sm placeholder:text-slate-400 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>

                {error && notFound && (
                  <div
                    role="alert"
                    className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
                  >
                    <p className="font-semibold">
                      We couldn&apos;t find a tutor with these details.
                    </p>
                    <p className="mt-1">
                      Check them and try again, or sign up as a new tutor. It takes about a
                      minute.
                    </p>
                    <Link
                      href="/tutor-registration"
                      className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-lg bg-amber-600 px-4 text-sm font-semibold text-white transition hover:bg-amber-700"
                    >
                      Sign up as a tutor <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}

                {error && !notFound && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                  {loading ? "Signing in..." : "Sign in"}
                </button>

                <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                  Need help signing in? Contact the Bangalore Tuition Hub team.
                </p>
              </form>
            </div>

            <div className="mt-8 border-t border-slate-200 pt-5 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <div className="space-y-2">
                <p>
                  New tutor?{" "}
                  <Link
                    href="/tutor-registration"
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Sign up
                  </Link>
                </p>
                <p>
                  Are you a parent?{" "}
                  <Link
                    href="/parent-enquiry"
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Request a tutor
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TutorDashboardView() {
  const [tutor, setTutor] = useState<TutorProfile | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTutor(JSON.parse(raw) as TutorProfile);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setChecked(true);
    }
  }, []);

  useEffect(() => {
    if (checked && !tutor) window.location.replace("/teacher/login");
  }, [checked, tutor]);

  if (!checked || !tutor) {
    return (
      <main className="min-h-[70vh] bg-slate-50 pt-32 dark:bg-slate-950">
        <p className="text-center text-sm text-slate-500">Loading your account...</p>
      </main>
    );
  }

  const status = STATUS_COPY[tutor.status] || STATUS_COPY.new;
  const initials = tutor.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.href = "/teacher/login";
  };

  return (
    <main className="bg-[radial-gradient(ellipse_at_top,#eff6ff,transparent_50%),linear-gradient(to_bottom,#f8fafc,#f1f5f9)] pb-20 pt-28 dark:bg-none dark:bg-slate-950 sm:pt-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
              Tutor dashboard
            </p>
            <h1 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
              Welcome, {tutor.fullName.split(" ")[0]}
            </h1>
          </div>
          <div className="flex gap-3">
            <Link
              href="/"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Back to website
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            >
              Log out
            </button>
          </div>
        </div>

        <section
          className={`mt-6 rounded-2xl border p-6 ${
            tutor.verified
              ? "border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"
              : "border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10"
          }`}
        >
          <div className="flex items-start gap-4">
            <div
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${
                tutor.verified
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              {tutor.verified ? <BadgeCheck className="h-6 w-6" /> : <Clock className="h-6 w-6" />}
            </div>
            <div>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  tutor.verified
                    ? "bg-emerald-600/10 text-emerald-800 dark:text-emerald-200"
                    : "bg-amber-600/10 text-amber-800 dark:text-amber-200"
                }`}
              >
                {status.label}
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">{status.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {status.text}
              </p>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[300px_1fr]">
          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-blue-600 text-xl font-bold text-white">
                {initials || "T"}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-slate-900 dark:text-white">
                  {tutor.fullName}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Joined {formatDate(tutor.createdAt)}
                </p>
              </div>
            </div>
            <dl className="mt-6 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-slate-500 dark:text-slate-400">WhatsApp</dt>
                <dd className="mt-0.5 text-slate-900 dark:text-white">{tutor.whatsappNumber}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500 dark:text-slate-400">Email</dt>
                <dd className="mt-0.5 break-all text-slate-900 dark:text-white">
                  {tutor.email || "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500 dark:text-slate-400">Experience</dt>
                <dd className="mt-0.5 text-slate-900 dark:text-white">{tutor.teachingExperience}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500 dark:text-slate-400">Qualification / occupation</dt>
                <dd className="mt-0.5 text-slate-900 dark:text-white">
                  {tutor.qualification || "Not provided"}
                </dd>
              </div>
            </dl>
          </aside>

          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Teaching profile</h2>
              <dl className="mt-4 grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Subjects
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {tutor.subjects.length ? (
                      tutor.subjects.map((subject) => (
                        <span
                          key={subject}
                          className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                        >
                          {subject}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-500">Not listed</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Boards
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {tutor.boards.length ? (
                      tutor.boards.map((board) => (
                        <span
                          key={board}
                          className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {board}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-500">Not listed</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Preferred areas
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {tutor.preferredAreas.length ? (
                      tutor.preferredAreas.map((area) => (
                        <span
                          key={area}
                          className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                        >
                          {area}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-500">Not listed</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Teaching mode
                  </dt>
                  <dd className="mt-2 text-sm text-slate-800 dark:text-slate-200">
                    {MODE_LABELS[tutor.teachingMode] || tutor.teachingMode}
                  </dd>
                  {tutor.availability && (
                    <>
                      <dt className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Availability
                      </dt>
                      <dd className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                        {tutor.availability}
                      </dd>
                    </>
                  )}
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Need to update something?</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Message us on WhatsApp with your name and the detail you want to change, and our team
                will update your profile.
              </p>
              <a
                href="https://wa.me/916201167558"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Message on WhatsApp
              </a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgeCheck, Clock, ShieldCheck } from "lucide-react";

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

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY)) {
      router.replace("/teacher/dashboard");
    }
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const value = identifier.trim();
    if (!value) {
      setError("Enter the email or WhatsApp number you registered with.");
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
        setError(data.error || "Unable to sign in. Please try again.");
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.tutor as TutorProfile));
      router.push("/teacher/dashboard");
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top,#eff6ff,transparent_55%),linear-gradient(to_bottom,#f8fafc,#f1f5f9)] pb-20 pt-28 dark:bg-none dark:bg-slate-950 sm:pt-32">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:px-8">
        <section className="hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:block">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" /> Tutor portal
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-tight text-slate-900 dark:text-white">
            Sign in to your <span className="text-blue-600 dark:text-blue-400">tutor account</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Check your verification status, review your subjects and areas, and keep your teaching
            profile up to date.
          </p>
          <ul className="mt-8 space-y-4 text-sm text-slate-700 dark:text-slate-200">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 rounded-full bg-blue-50 p-2 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                <BadgeCheck className="h-5 w-5" />
              </span>
              <span>
                <strong className="block text-slate-900 dark:text-white">Verification status</strong>
                See whether your profile is verified or still under review.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 rounded-full bg-blue-50 p-2 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
                <Clock className="h-5 w-5" />
              </span>
              <span>
                <strong className="block text-slate-900 dark:text-white">Your details at a glance</strong>
                Subjects, boards, preferred areas and teaching mode from your registration.
              </span>
            </li>
          </ul>
          <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">
            Not registered yet?{" "}
            <Link href="/tutor-registration" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Become a tutor
            </Link>
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30 sm:p-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Tutor login</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Use the email address or WhatsApp number you entered during tutor registration.
          </p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="tutor-identifier"
                className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                Email or WhatsApp number
              </label>
              <input
                id="tutor-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. ananya@example.com or 98765 43210"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
              >
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight className="h-5 w-5" />}
            </button>
          </form>
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
            <p className="font-semibold text-slate-800 dark:text-slate-200">Demo accounts</p>
            <p className="mt-1">Verified tutor: <b>9876543210</b></p>
            <p>Unverified tutor: <b>9876543211</b></p>
          </div>
          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            New tutor?{" "}
            <Link href="/tutor-registration" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Register here
            </Link>
          </p>
        </section>
      </div>
    </main>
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

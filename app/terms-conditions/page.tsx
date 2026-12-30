import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/clone/Header";
import Footer from "@/components/clone/Footer";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Parent Service and Onboarding Fee | Bangalore Tuition Hub",
  description:
    "Bangalore Tuition Hub parent service and onboarding fee — what you get, what you pay and when, and the terms to accept.",
  path: "/terms-conditions",
});

const cards = [
  { label: "1st Demo Session", value: "100% Free", note: "1 hour, zero upfront risk" },
  { label: "Parents Onboarding Fee", value: "One-time", note: "Paid once before the first class" },
  { label: "Tutor Replacement", value: "Within 72 hours", note: "Qualified replacement tutor" },
  { label: "Notice Period", value: "15 days", note: "Advance notice required" },
];

export default function TermsConditionsPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#141b27]">
      <Header />
      <main className="min-h-screen bg-slate-50 pb-24 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
        <section className="bth-dark-banner text-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200">
              Terms &amp; Conditions
            </p>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
              Parent Service and Onboarding Fee
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              What you get, what you pay and when. Please read everything below before signing.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {cards.map((c) => (
                <div key={c.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    {c.label}
                  </p>
                  <p className="mt-1 text-lg font-extrabold">{c.value}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{c.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              What You Get &amp; Free Demo
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <li>
                <strong>1st Demo Session:</strong> 100% FREE (1 hour duration) with zero upfront risk.
              </li>
              <li>
                <strong>2nd Demo Session onwards:</strong> Additional demo classes cost ₹500 per class,
                where applicable.
              </li>
              <li>
                One-to-one private tuition at your home or live online, matched to your child&apos;s
                class, board, subjects and locality.
              </li>
            </ul>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Pricing &amp; Payment</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              The monthly tuition fee depends on the class, board, plan, number of days per week and
              hours per class. Go to{" "}
              <Link href="/plans-and-fees" className="font-bold text-blue-600 underline-offset-4 hover:underline">
                Plans &amp; Fees
              </Link>{" "}
              to work out the exact monthly fee for your child.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900/40 dark:bg-blue-950/30">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  Month 1
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  Parents Onboarding Fee only
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  One-time onboarding fee of 59% of the monthly tuition, payable after tutor
                  confirmation and before the first class.
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/40 dark:bg-amber-950/30">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Month 2 onwards
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                  Monthly Tuition Fee
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Your first monthly tuition payment is due from the second month and is billed
                  monthly thereafter.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Tutor Replacement, Class Compensation &amp; Notice Period
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <li>
                <strong>Tutor Replacement:</strong> If any genuine academic concern arises, we commit
                to assigning a qualified replacement tutor within 72 hours.
              </li>
              <li>
                <strong>Class Compensation:</strong> Missed classes are eligible for full makeup or
                compensation sessions provided parents inform us at least 24 hours in advance.
              </li>
              <li>
                <strong>Tutor Reservation:</strong> Tutor reservation after the demo requires
                confirmation within 24 hours.
              </li>
              <li>
                <strong>Bypass Policy:</strong> Parents are strictly prohibited from hiring or paying
                assigned home tutors directly outside Bangalore Tuition Hub without written
                confirmation. The penalty is equivalent to 3 months&apos; tuition fee.
              </li>
              <li>
                <strong>Notice Period:</strong> 15 days&apos; advance notice is required to
                discontinue classes.
              </li>
              <li>
                <strong>Validity:</strong> The onboarding agreement remains active throughout the
                ongoing academic session, until the student promotes to the next grade (valid till
                March).
              </li>
            </ul>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Questions before signing?</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              Contact us on WhatsApp or call{" "}
              <a href="tel:+917525864470" className="font-bold text-blue-600 underline-offset-4 hover:underline">
                +91 75258 64470 / +91 62011 67558
              </a>{" "}
              or email{" "}
              <a
                href="mailto:bangaloretuitionhub@gmail.com"
                className="font-bold text-blue-600 underline-offset-4 hover:underline"
              >
                bangaloretuitionhub@gmail.com
              </a>
              . You can also read our{" "}
              <Link href="/privacy-policy" className="font-bold text-blue-600 underline-offset-4 hover:underline">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/disclaimer" className="font-bold text-blue-600 underline-offset-4 hover:underline">
                Disclaimer
              </Link>
              .
            </p>
            <p className="mt-6 text-xs text-slate-400">
              © {new Date().getFullYear()} Bangalore Tuition Hub. Effective Date: April 2026 | Terms
              Version v1
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

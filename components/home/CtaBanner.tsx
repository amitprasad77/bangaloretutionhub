import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";

export default function CtaBanner() {
  return (
    <section className="bg-primary-950 pb-16 pt-8 md:pb-20">
      <div className="container-custom">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 px-7 py-12 text-center text-white md:px-14 md:py-16">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent-500/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-primary-400/30 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-accent-300">Free Demo Class</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">
              Book a Demo Class Today
            </h2>
            <p className="mt-4 text-lg text-primary-100">
              Get matched with experienced home tutors in Bangalore for your child&rsquo;s academic needs.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/enquiry"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-7 py-4 font-bold text-primary-950 transition hover:bg-accent-400"
              >
                Enquire Now <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href="tel:+918904457689"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-7 py-4 font-semibold text-white transition hover:bg-white/20"
              >
                <Phone className="h-5 w-5" /> +91 89044 57689
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

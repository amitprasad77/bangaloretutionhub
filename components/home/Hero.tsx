import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Users, Layers, Sparkles, ArrowRight, PlayCircle } from "lucide-react";

const stats = [
  { value: "5000+", label: "Verified Tutors" },
  { value: "35+", label: "Subjects Covered" },
  { value: "All Boards", label: "Comprehensive Syllabus" },
  { value: "Free Trial", label: "Demo Class" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-primary-950 text-white">
      {/* Decorative shapes */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary-600/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-accent-500/20 blur-3xl" />

      <div className="container-custom relative py-14 md:py-20">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-accent-300">
          <Sparkles className="h-4 w-4" />
          TRUSTED BY 5000+ PARENTS
        </div>

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-balance text-4xl font-extrabold leading-tight tracking-tight md:text-5xl lg:text-6xl">
              Home Tuition in Bangalore for{" "}
              <span className="text-accent-400">Class 6 to 12</span>{" "}
              <span className="text-primary-300">&rarr;</span>{" "}
              <span className="text-accent-400">Graduation</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-primary-100 md:text-xl">
              Expert home tutors and online classes for CBSE, ICSE, IGCSE, IB &amp; State Board
              students across Bangalore. Personalized one-to-one tuition for Maths, Science,
              English, Commerce, and skills.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/enquiry"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-7 py-4 font-bold text-primary-950 shadow-lg shadow-accent-500/20 transition hover:bg-accent-400"
              >
                <PlayCircle className="h-5 w-5" />
                Book Demo
              </Link>
              <Link
                href="/parent-dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-7 py-4 font-semibold text-white transition hover:bg-white/20"
              >
                Parents Dashboard
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative">
              <div className="absolute -inset-3 rounded-3xl bg-gradient-to-tr from-accent-500/30 to-primary-400/30 blur-xl" />
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-2xl">
                <Image
                  src="/hero-tutor.jpg"
                  alt="A home tutor in Bangalore explains maths to a student at a study table"
                  width={1248}
                  height={832}
                  priority
                  className="h-auto w-full object-cover"
                />
                <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-xl bg-white/95 px-4 py-2.5 text-sm font-bold text-primary-900 shadow-lg">
                  <ShieldCheck className="h-5 w-5 text-primary-600" />
                  Verified Home Tutors
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-12 grid grid-cols-2 gap-4 md:mt-16 md:grid-cols-4">
          {stats.map((s, i) => {
            const Icon = [ShieldCheck, Layers, Users, Sparkles][i];
            return (
              <div
                key={s.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
              >
                <Icon className="mb-3 h-5 w-5 text-accent-400" />
                <div className="text-2xl font-extrabold md:text-3xl">{s.value}</div>
                <div className="mt-1 text-sm text-primary-200">{s.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

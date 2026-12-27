import Link from "next/link";
import {
  Calculator, FlaskConical, Atom, Beaker, Microscope, BookOpen, Languages,
  Globe, Landmark, TrendingUp, Briefcase, ArrowUpRight,
} from "lucide-react";
import type { SubjectItem } from "@/lib/types";

const icons: Record<string, typeof Calculator> = {
  maths: Calculator,
  science: FlaskConical,
  physics: Atom,
  chemistry: Beaker,
  biology: Microscope,
  english: BookOpen,
  hindi: Languages,
  "social-science": Globe,
  accounts: Landmark,
  economics: TrendingUp,
  "business-studies": Briefcase,
};

function Card({ s }: { s: SubjectItem }) {
  const Icon = icons[s.slug] ?? BookOpen;
  return (
    <Link
      href={`/subjects/${s.slug}`}
      className="group relative flex flex-col rounded-2xl bg-white p-6 ring-1 ring-slate-200 transition hover:-translate-y-1 hover:ring-primary-400 hover:shadow-xl hover:shadow-primary-900/10"
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary-700 group-hover:bg-primary-600 group-hover:text-white">
          <Icon className="h-6 w-6" />
        </span>
        <ArrowUpRight className="h-5 w-5 text-slate-300 transition group-hover:text-primary-600" />
      </div>
      <h3 className="font-bold text-primary-950 group-hover:text-primary-700">{s.name}</h3>
      <p className="mt-2 text-sm text-slate-600">{s.description}</p>
    </Link>
  );
}

export default function Subjects({ subjects }: { subjects: SubjectItem[] }) {
  const school = subjects.filter((s) => s.category !== "commerce");
  const commerce = subjects.filter((s) => s.category === "commerce");

  return (
    <section id="subjects" className="scroll-mt-24 bg-white py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Tuition Programs</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            Subjects Available for Home Tuition in Bangalore
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Comprehensive curriculum guidance covering science, mathematics, literature, and accounting.
          </p>
        </div>

        <h3 className="mb-5 flex items-center gap-2 text-xl font-extrabold text-primary-950">
          <span className="h-6 w-1.5 rounded-full bg-accent-500" />
          School Subjects
        </h3>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {school.map((s) => (
            <Card key={s.slug} s={s} />
          ))}
        </div>

        <h3 className="mb-5 mt-14 flex items-center gap-2 text-xl font-extrabold text-primary-950">
          <span className="h-6 w-1.5 rounded-full bg-accent-500" />
          Commerce Subjects
        </h3>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {commerce.map((s) => (
            <Card key={s.slug} s={s} />
          ))}
        </div>
      </div>
    </section>
  );
}

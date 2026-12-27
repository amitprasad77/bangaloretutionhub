import Link from "next/link";
import { ArrowRight } from "lucide-react";

const boards = [
  { name: "CBSE Board", slug: "cbse", text: "Comprehensive coverage of the NCERT curriculum, focusing on board exam preparation, daily practice papers, and thorough revision for classes 6 to 12." },
  { name: "ICSE Board", slug: "icse", text: "Rigorous focus on the detailed ICSE/ISC syllabus, enhancing conceptual depth in science and mathematics, literature understanding, and mock tests." },
  { name: "IGCSE Board", slug: "igcse", text: "International curriculum support focusing on analytical skills, exam patterns, past paper practice, and concept application for Cambridge assessments." },
  { name: "IB Board", slug: "ib", text: "In-depth guidance for IB Diploma and MYP programmes, assisting with Internal Assessments (IAs), Extended Essays (EE), and advanced concept mastery." },
  { name: "Karnataka State Board", slug: "karnataka-state-board", text: "Aligned syllabus support for SSLC and 2nd PUC exams, highlighting textbook exercises, board-pattern tests, and high-yield scoring topics." },
  { name: "NIOS Board", slug: "nios", text: "Open schooling for Class 10 and Class 12: help with choosing subjects, assignments and public exams, planned at the student's own pace." },
];

export default function Boards() {
  return (
    <section id="boards" className="scroll-mt-24 bg-primary-50 py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Board Coverage</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            Boards We Cover
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Our teachers are thoroughly familiar with board assessment blueprints, question patterns,
            and formatting guidelines.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((b, i) => (
            <Link
              key={b.slug}
              href={`/boards/${b.slug}`}
              className="group flex flex-col rounded-3xl border border-primary-100 bg-white p-7 transition hover:-translate-y-1 hover:border-primary-400 hover:shadow-xl hover:shadow-primary-900/10"
            >
              <span className="text-5xl font-extrabold text-primary-100 transition group-hover:text-primary-200">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="mt-4 w-fit rounded-full bg-accent-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent-700">
                Syllabus
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-primary-950 group-hover:text-primary-700">
                {b.name}
              </h3>
              <p className="mt-2 flex-1 text-sm text-slate-600">{b.text}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-primary-600">
                View syllabus <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/boards"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-primary-600 px-6 py-3 font-bold text-primary-700 transition hover:bg-primary-100"
          >
            Compare All Six Boards <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

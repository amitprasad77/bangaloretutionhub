import Link from "next/link";
import { ArrowRight } from "lucide-react";

const classes = [
  { name: "Class 6 Home Tuition", slug: "class-6", text: "Strengthening basics in Maths, Science, and English to transition smoothly to secondary levels." },
  { name: "Class 7 Home Tuition", slug: "class-7", text: "Developing analytical and problem-solving skills for growing academic curriculums." },
  { name: "Class 8 Home Tuition", slug: "class-8", text: "Focusing on conceptual depth to prepare a solid launchpad for high school boards." },
  { name: "Class 9 Home Tuition", slug: "class-9", text: "Crucial concept building mapping directly to class 10 boards and foundation exams." },
  { name: "Class 10 Home Tuition", slug: "class-10", text: "Rigorous mock tests, revision cycles, and board paper solving to secure top grades." },
  { name: "Class 11 Home Tuition", slug: "class-11", text: "Specialized guidance for Science (PCM/B) and Commerce streams during the board transition." },
  { name: "Class 12 Home Tuition", slug: "class-12", text: "Dedicated syllabus completion, revision, and practice to score maximum percentages." },
  { name: "Graduation Tuition", slug: "graduation", text: "Expert guidance for university courses, engineering, commerce, sciences, and degree syllabus matching." },
];

export default function Classes() {
  return (
    <section id="classes" className="scroll-mt-24 bg-white py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Structured Modules</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            Tuition Classes Available
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Tailored grade-wise guidance designed to secure high scores and bolster conceptual foundations.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          {classes.map((c, i) => (
            <Link
              key={c.slug}
              href={`/classes/${c.slug}`}
              className="group relative flex flex-col bg-white p-7 transition hover:bg-primary-950"
            >
              <span className="text-xs font-bold uppercase tracking-widest text-primary-500 group-hover:text-accent-400">
                {String(i + 1).padStart(2, "0")} &middot; Class {c.slug === "graduation" ? "Degree" : c.slug.replace("class-", "")}
              </span>
              <h3 className="mt-3 text-lg font-extrabold text-primary-950 group-hover:text-white">
                {c.name}
              </h3>
              <p className="mt-2 flex-1 text-sm text-slate-600 group-hover:text-primary-200">{c.text}</p>
              <ArrowRight className="mt-5 h-5 w-5 text-slate-300 transition group-hover:translate-x-1 group-hover:text-accent-400" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

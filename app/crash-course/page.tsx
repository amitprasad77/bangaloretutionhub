import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Landmark,
  MessageCircle,
  Phone,
  Sparkles,
  Target,
} from "lucide-react";
import Header from "@/components/clone/Header";
import Footer from "@/components/clone/Footer";
import SeoJsonLd from "@/components/SeoJsonLd";
import { SITE_NAME, SITE_URL, absoluteUrl, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Crash Course 2026 for Class 10, Class 12, Karnataka State Board & KCET",
  description:
    "Focused crash courses in Bangalore for Class 10, Class 12, Karnataka State Board (SSLC / PUC) and KCET. One-to-one revision at home or online with board-style practice and doubt clearing.",
  path: "/crash-course",
});

const COURSES = [
  {
    id: "class-10",
    icon: BookOpen,
    eyebrow: "Class 10",
    title: "Class 10 Crash Course",
    boards: "CBSE, ICSE & Karnataka State Board",
    description:
      "A tight, exam-first revision plan for Class 10 covering the full syllabus, high-weightage chapters and answer-writing practice before the board exams.",
    points: [
      "Full syllabus revision in a focused timeline",
      "Chapter-wise important questions and sample papers",
      "Answer-writing and time-management practice",
      "Doubt-clearing sessions before every test",
    ],
    enquiry:
      "/parent-enquiry?class=10&board=CBSE&subject=Maths&course=Class%2010%20Crash%20Course",
    gradient: "linear-gradient(135deg, #176b54, #2a908c)",
  },
  {
    id: "class-12",
    icon: GraduationCap,
    eyebrow: "Class 12",
    title: "Class 12 Crash Course",
    boards: "Science, Commerce & Arts",
    description:
      "High-impact revision for Class 12 students who need to cover key concepts quickly, practise board-pattern questions and walk into the exam confident.",
    points: [
      "Subject-wise revision for Physics, Chemistry, Maths, Biology, Accounts and more",
      "Previous-year and board-pattern question practice",
      "Numericals, derivations and long-answer drills",
      "Flexible weekday or weekend slots",
    ],
    enquiry:
      "/parent-enquiry?class=12&board=CBSE&subject=Physics&course=Class%2012%20Crash%20Course",
    gradient: "linear-gradient(135deg, #c8643b, #d9a441)",
  },
  {
    id: "karnataka-state-board",
    icon: Landmark,
    eyebrow: "Karnataka State Board",
    title: "Karnataka State Board Crash Course",
    boards: "SSLC (Class 10), 1st PUC & 2nd PUC",
    description:
      "Exam-focused coaching aligned to the Karnataka State Board syllabus, with Kannada and English medium support and plenty of model paper practice.",
    points: [
      "SSLC, 1st PUC and 2nd PUC syllabus revision",
      "KSEAB model papers and important chapter drills",
      "Kannada and English medium faculty available",
      "One-to-one at home or live online",
    ],
    enquiry:
      "/parent-enquiry?class=10&board=Karnataka%20State%20Board&subject=Maths&course=Karnataka%20State%20Board%20Crash%20Course",
    gradient: "linear-gradient(135deg, #0f5743, #176b54)",
  },
  {
    id: "kcet",
    icon: Target,
    eyebrow: "KCET",
    title: "KCET Crash Course",
    boards: "Physics, Chemistry, Maths & Biology",
    description:
      "Intensive KCET preparation for 2nd PUC and Class 12 students, combining concept revision with speed-focused MCQ practice and mock tests.",
    points: [
      "Chapter-wise revision of PCM / PCB",
      "MCQ practice with speed and accuracy drills",
      "Full-length KCET mock tests and analysis",
      "Rank-focused strategy and weak-area support",
    ],
    enquiry:
      "/parent-enquiry?class=12&subject=Physics&course=KCET%20Crash%20Course",
    gradient: "linear-gradient(135deg, #8a4528, #c8643b)",
  },
];

const INCLUDED = [
  {
    icon: Clock,
    title: "Focused timeline",
    text: "A compact revision plan built around your exam date, not a full-year syllabus.",
  },
  {
    icon: CheckCircle2,
    title: "Exam-style practice",
    text: "Important questions, model papers and mock tests with detailed feedback.",
  },
  {
    icon: BookOpen,
    title: "Doubt clearing",
    text: "One-to-one time to fix weak chapters and clear doubts before the exam.",
  },
  {
    icon: Sparkles,
    title: "At home or online",
    text: "Choose a verified tutor at your home in Bangalore or live one-to-one classes online.",
  },
];

const crashCourseJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${absoluteUrl("/crash-course")}#webpage`,
      url: absoluteUrl("/crash-course"),
      name: "Crash Course 2026 for Class 10, Class 12, Karnataka State Board & KCET",
      description:
        "Focused crash courses in Bangalore for Class 10, Class 12, Karnataka State Board (SSLC / PUC) and KCET.",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-IN",
    },
    {
      "@type": "ItemList",
      "@id": `${absoluteUrl("/crash-course")}#courses`,
      name: "Crash courses in Bangalore",
      itemListElement: COURSES.map((course, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Course",
          name: course.title,
          description: course.description,
          provider: {
            "@type": "EducationalOrganization",
            name: SITE_NAME,
            url: SITE_URL,
          },
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: ["onsite", "online"],
            location: { "@type": "Place", name: "Bengaluru, Karnataka, India" },
          },
        },
      })),
    },
  ],
};

export default function CrashCoursePage() {
  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900 dark:bg-slate-950 dark:text-stone-100">
      <SeoJsonLd data={crashCourseJsonLd} />
      <Header />

      <main>
        <section className="bth-crash-hero-bg relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-300/30 blur-3xl dark:bg-amber-500/10"
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white/80 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-800 shadow-sm dark:border-amber-500/30 dark:bg-slate-900 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> Admissions open for 2026
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-stone-900 dark:text-white sm:text-5xl">
              Crash courses that get you exam-ready, fast.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-stone-300 sm:text-lg">
              Focused one-to-one revision for Class 10, Class 12, Karnataka State Board and KCET.
              Choose a verified tutor at home in Bangalore or live online, and revise only what
              matters most for the exam.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="#courses"
                className="inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-stone-800 dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300"
              >
                Explore crash courses <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="tel:+917525864470"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-stone-300 bg-white px-6 py-3.5 text-sm font-extrabold text-stone-900 transition hover:border-amber-400 hover:bg-amber-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:border-amber-500/50"
              >
                <Phone className="h-4 w-4" /> +91 75258 64470 / +91 62011 67558
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {COURSES.map((course) => (
                <a
                  key={course.id}
                  href={`#${course.id}`}
                  className="rounded-full border border-stone-300 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-stone-700 transition hover:border-amber-400 hover:text-amber-800 dark:border-slate-700 dark:bg-slate-900 dark:text-stone-300 dark:hover:text-amber-300"
                >
                  {course.title}
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="courses" className="mx-auto max-w-6xl scroll-mt-32 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid gap-6 lg:grid-cols-2">
            {COURSES.map((course) => {
              const Icon = course.icon;
              return (
                <article
                  key={course.id}
                  id={course.id}
                  className="flex scroll-mt-32 flex-col rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <span
                      className="grid h-12 w-12 flex-none place-items-center rounded-2xl text-white shadow-md"
                      style={{ backgroundImage: course.gradient }}
                    >
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
                        {course.eyebrow}
                      </p>
                      <h2 className="mt-1 text-xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-2xl">
                        {course.title}
                      </h2>
                      <p className="mt-1 text-xs font-bold text-stone-500 dark:text-stone-400">
                        {course.boards}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                    {course.description}
                  </p>
                  <ul className="mt-5 space-y-2.5">
                    {course.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-sm text-stone-700 dark:text-stone-300">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600 dark:text-emerald-400" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      href={course.enquiry}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-stone-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400"
                    >
                      Enquire now <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a
                      href="https://wa.me/917525864470"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-stone-300 px-4 py-3 text-sm font-bold text-stone-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:text-stone-300"
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="border-y border-stone-200 bg-white dark:border-slate-800 dark:bg-slate-900/60">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
                Included in every crash course
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                Built for revision, not more lectures.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300 sm:text-base">
                Every crash course is one-to-one, so the tutor can skip what you already know and
                spend time on the chapters and question types that will move your score.
              </p>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {INCLUDED.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-stone-200 bg-stone-50 p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-extrabold text-stone-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="bth-dark-banner rounded-3xl px-6 py-10 text-white sm:px-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Not sure which crash course fits?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-300 sm:text-base">
                  Share your exam, board, subjects and locality. We&apos;ll suggest the right
                  revision plan and arrange a free demo class with a verified tutor.
                </p>
              </div>
              <div className="flex flex-shrink-0 flex-wrap gap-3">
                <Link
                  href="/parent-enquiry?course=Crash%20Course%20Enquiry"
                  className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-stone-950 transition hover:bg-amber-300"
                >
                  Book a free demo <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:+917525864470"
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/40 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-white/10"
                >
                  <Phone className="h-4 w-4" /> Call now
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

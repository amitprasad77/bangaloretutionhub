"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { PLAN_META, PLAN_IDS, formatINR, lowestFeeAnyPlan } from "@/lib/clone/pricing";

const CLASSES = [
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
  "Degree course",
];

const SUBJECTS = [
  { label: "Mathematics", to: "/maths-home-tuition-bangalore" },
  { label: "Physics", to: "/physics-home-tuition-bangalore" },
  { label: "Chemistry", to: "/chemistry-home-tuition-bangalore" },
  { label: "Biology", to: "/biology-home-tuition-bangalore" },
  { label: "English", to: "/english-tuition-bangalore" },
  { label: "Science", to: "/science-tuition-bangalore" },
  { label: "Social Science", to: "/social-science-tuition-bangalore" },
  { label: "Hindi", to: "/hindi-tuition-bangalore" },
  { label: "Kannada", to: "/kannada-tuition-bangalore" },
  { label: "Accounts", to: "/accounts-tuition-bangalore" },
  { label: "Economics", to: "/economics-tuition-bangalore" },
  { label: "Business Studies", to: "/business-studies-tuition-bangalore" },
];

const HERO_SUBJECTS = [
  "Mathematics",
  "Science",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Social Science",
  "Hindi",
  "Kannada",
  "Accounts",
  "Economics",
  "Business Studies",
];

const HERO_AREAS = [
  "Koramangala",
  "Indiranagar",
  "Whitefield",
  "Marathahalli",
  "HSR Layout",
  "Sarjapur Road",
  "Electronic City",
  "Yelahanka",
  "Hebbal",
  "BTM Layout",
  "Jayanagar",
  "JP Nagar",
  "Malleshwaram",
  "Vijayanagar",
  "Banashankari",
  "Bellandur",
];

const BOARDS = [
  { label: "CBSE", to: "/cbse-tuition-bangalore" },
  { label: "ICSE", to: "/icse-tuition-bangalore" },
  { label: "IGCSE", to: "/igcse-tuition-bangalore" },
  { label: "IB", to: "/ib-tuition-bangalore" },
  { label: "Karnataka State Board", to: "/karnataka-state-board-tuition-bangalore" },
  { label: "NIOS", to: "/nios-tuition-bangalore" },
];

const AREA_LINKS: Record<string, string> = {
  Marathahalli: "/home-tuition-marathahalli",
  Whitefield: "/home-tuition-whitefield",
  Indiranagar: "/home-tuition-indiranagar",
  "Sarjapur Road": "/home-tuition-sarjapur-road",
  Yelahanka: "/home-tuition-yelahanka",
  Koramangala: "/home-tuition-koramangala",
  "Electronic City": "/home-tuition-electronic-city",
};

const REGIONS = [
  { label: "East Bangalore", areas: ["Marathahalli", "Whitefield", "Indiranagar", "Sarjapur Road"] },
  { label: "West Bangalore", areas: ["Malleshwaram", "Vijayanagar"] },
  { label: "North Bangalore", areas: ["Hebbal", "Yelahanka"] },
  { label: "South Bangalore", areas: ["Koramangala", "BTM Layout", "Banashankari", "Electronic City"] },
];

const STEPS = [
  {
    title: "Tell us what you need",
    text: "Class, board, subjects, your area and the timings that suit your child.",
    icon: Search,
  },
  {
    title: "We shortlist tutors",
    text: "Up to three tutors who teach that subject and board and can reach your home.",
    icon: Users,
  },
  {
    title: "A free demo class",
    text: "The chosen tutor comes for an hour-long demo. You sit in and watch.",
    icon: CalendarCheck,
  },
  {
    title: "Learning begins",
    text: "Happy with the demo? Confirm within 24 hours and classes start.",
    icon: Sparkles,
  },
];

const TRUST = [
  { title: "Background-verified", text: "Every tutor is checked before the first class.", icon: ShieldCheck },
  { title: "First demo free", text: "Watch a full hour-long demo before you decide.", icon: BadgeCheck },
  { title: "One tutor, one child", text: "Full attention on your child, never split classes.", icon: HeartHandshake },
  { title: "At home or online", text: "Home tuition or live one-to-one online classes.", icon: MapPin },
];

const FAQS = [
  {
    q: "How can I find a home tutor in Bangalore?",
    a: "Share your child's class, board, subjects, locality and preferred timings on the parent enquiry form, or call or WhatsApp +91 75258 64470 / +91 62011 67558. We shortlist tutors who teach that subject and board, send you up to three profiles, and arrange a demo class with the one you choose.",
  },
  {
    q: "Is the demo class free?",
    a: "Yes. The first demo class is free and lasts an hour. If you would like a demo with another tutor, each further demo costs ₹500, where applicable.",
  },
  {
    q: "How much does home tuition cost in Bangalore?",
    a: "From ₹4,500 a month for Classes 1 to 5, ₹6,950 for Class 10 and ₹8,600 for Class 12 (CBSE, ICSE or State Board). The fee depends on the plan, 3 or 5 days a week and 1 to 2 hours a class. Plans & Fees works out the exact figure.",
  },
  {
    q: "Do you provide online tuition?",
    a: "Yes. Along with home tuition, we offer live one-to-one online classes, which cost about 30% less than home tuition for the same plan and schedule.",
  },
  {
    q: "Are tutors available for Class 10 and Class 12?",
    a: "Yes. Board-exam tuition for Class 10 and Class 12 is one of our main services, for CBSE, ICSE / ISC, Karnataka SSLC / PUC, IGCSE and IB.",
  },
  {
    q: "Can I ask for a female tutor?",
    a: "Yes, you can ask for a female (or male) tutor on the enquiry form. Availability depends on the subject, locality and schedule.",
  },
  {
    q: "Can I follow my child's attendance and progress?",
    a: "Yes. We share class dates, topics covered and any missed classes directly with parents.",
  },
  {
    q: "What if the tutor isn't the right fit?",
    a: "Tell us, and we arrange another tutor. How quickly depends on your plan, and our Terms & Conditions explain the rules.",
  },
];

const selectClass =
  "w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-800 shadow-sm transition focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-500/20 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100";

export default function Homepage() {
  const router = useRouter();
  const [grade, setGrade] = useState("Class 10");
  const [subject, setSubject] = useState("Mathematics");
  const [area, setArea] = useState("Koramangala");

  const subjectShort = subject === "Mathematics" ? "Maths" : subject;
  const fromPrice = lowestFeeAnyPlan(grade.replace(/^Class\s+/, ""), "CBSE", false);

  function onFindMatch() {
    const params = new URLSearchParams({ class: grade, subject, area });
    router.push(`/parent-enquiry?${params.toString()}`);
  }

  return (
    <div className="min-h-screen bg-[#FFF9F1] font-sans text-stone-800 dark:bg-stone-950 dark:text-stone-100">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-amber-200/60 blur-3xl dark:bg-amber-500/10" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-teal-200/50 blur-3xl dark:bg-teal-500/10" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-2 lg:items-center lg:pb-24 lg:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              One tutor · One child · Bangalore
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-stone-900 dark:text-white sm:text-5xl">
              A trusted home tutor for your child,{" "}
              <span className="text-amber-600 dark:text-amber-400">right at your door</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 dark:text-stone-300 sm:text-lg">
              One tutor for one child, at home or online. Classes 1 to 12 and degree courses, for
              CBSE, ICSE, IGCSE, IB, State Board and NIOS.
            </p>

            <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-5 shadow-lg shadow-amber-900/5 dark:border-stone-800 dark:bg-stone-900 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                    Class
                  </span>
                  <select value={grade} onChange={(e) => setGrade(e.target.value)} className={selectClass}>
                    {CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                    Subject
                  </span>
                  <select value={subject} onChange={(e) => setSubject(e.target.value)} className={selectClass}>
                    {HERO_SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                    Area
                  </span>
                  <select value={area} onChange={(e) => setArea(e.target.value)} className={selectClass}>
                    {HERO_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                type="button"
                onClick={onFindMatch}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-6 py-3.5 text-base font-bold text-stone-900 shadow-lg shadow-amber-500/30 transition hover:bg-amber-400 active:scale-[0.99] cursor-pointer"
              >
                Get my free tutor match
                <ArrowRight className="h-5 w-5" />
              </button>
              <p className="mt-3 text-center text-xs font-medium text-stone-500 dark:text-stone-400">
                First demo free · Background-verified tutors · No join fee to ask
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-stone-600 dark:text-stone-300">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Verified tutors
              </span>
              <span className="inline-flex items-center gap-2">
                <Phone className="h-4 w-4 text-teal-600 dark:text-teal-400" /> +91 75258 64470 / +91 62011 67558
              </span>
              <Link
                href="/parent-faqs"
                className="inline-flex items-center gap-1 text-teal-700 hover:underline dark:text-teal-300"
              >
                Questions? Read parent FAQs
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[3rem] bg-gradient-to-br from-amber-200/70 via-orange-100/60 to-teal-200/60 blur-2xl dark:from-amber-500/10 dark:via-orange-500/10 dark:to-teal-500/10" />
            <div className="relative overflow-hidden rounded-[2.5rem] border-4 border-white bg-amber-50 shadow-2xl shadow-amber-900/10 dark:border-stone-800 dark:bg-stone-900">
              <img
                src="/home/hero-illustration.webp"
                alt="A tutor teaching a student at home in Bangalore"
                width={1280}
                height={1024}
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="absolute -left-4 bottom-8 hidden max-w-[calc(100%+1rem)] rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-lg dark:border-stone-700 dark:bg-stone-900 sm:block">
              <p className="text-xs font-bold uppercase tracking-wide text-stone-400 dark:text-stone-500">
                Today&apos;s class
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-stone-800 dark:text-stone-100">
                  {grade} · {subjectShort} · {area}
                </p>
                {fromPrice !== null && (
                  <span className="whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                    From {formatINR(fromPrice)}/mo
                  </span>
                )}
              </div>
            </div>
            <div className="absolute -right-3 top-8 hidden items-center gap-2 rounded-full border border-teal-200 bg-white px-4 py-2 shadow-lg dark:border-teal-500/40 dark:bg-stone-900 sm:flex">
              <BadgeCheck className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              <span className="text-sm font-bold text-stone-800 dark:text-stone-100">Verified tutor</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-stone-200 bg-white/70 dark:border-stone-800 dark:bg-stone-900/60">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {TRUST.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-stone-900 dark:text-white">{item.title}</p>
                <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
            From your enquiry to the first class
          </h2>
          <p className="mt-3 text-stone-600 dark:text-stone-300">
            We check who comes in, and we write it down. Four simple steps, no strings attached.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className="relative rounded-3xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-stone-800 dark:bg-stone-900"
            >
              <span className="absolute right-5 top-5 text-4xl font-extrabold text-amber-100 dark:text-amber-500/10">
                {index + 1}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-100 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                <step.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-stone-900 dark:text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">{step.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            Every step in detail <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/why-choose-us"
            className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            Why choose us <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Tutor matching */}
      <section id="tutors" className="border-y border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
                Tutor matching
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
                The right tutor for your child, not a random list
              </h2>
              <p className="mt-3 text-stone-600 dark:text-stone-300">
                Tell us your child&apos;s class, board, subjects and area. We shortlist up to three
                tutors who fit, and you meet the one you choose in a free demo class first.
              </p>
            </div>
            <Link
              href="/parent-enquiry"
              className="inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-stone-700 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-200"
            >
              Request a tutor match <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Subject and board fit",
                text: "The tutor teaches your child's class, board and subjects, at home or online.",
                icon: BookOpen,
              },
              {
                title: "Verified before matching",
                text: "Identity and qualifications are checked before a tutor is verified on our panel.",
                icon: ShieldCheck,
              },
              {
                title: "Close to your area",
                text: "We look for a tutor who can reach your locality, or teach live online at your preferred time.",
                icon: MapPin,
              },
            ].map((item) => (
              <article
                key={item.title}
                className="flex flex-col rounded-3xl border border-stone-200 bg-[#FFF9F1] p-6 shadow-sm dark:border-stone-800 dark:bg-stone-950"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-stone-900 dark:text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{item.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 text-sm text-stone-500 dark:text-stone-400">
            Are you a tutor?{" "}
            <Link href="/become-a-tutor" className="font-bold text-teal-700 hover:underline dark:text-teal-400">
              Apply to join our panel
            </Link>
          </p>
        </div>
      </section>

      {/* Subjects */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
            Subjects
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
            A tutor for every subject
          </h2>
          <p className="mt-3 text-stone-600 dark:text-stone-300">
            School subjects for Classes 1 to 12, plus commerce and degree courses.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SUBJECTS.map((s) => (
            <Link
              key={s.label}
              href={s.to}
              className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3.5 text-sm font-bold text-stone-700 shadow-sm transition hover:border-amber-300 hover:bg-amber-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/10"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              {s.label}
              <ArrowRight className="ml-auto h-4 w-4 text-stone-300 transition group-hover:translate-x-1 group-hover:text-amber-500 dark:text-stone-600" />
            </Link>
          ))}
        </div>
      </section>

      {/* Boards */}
      <section className="border-y border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
                Boards
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-3xl">
                All six boards are in
              </h2>
            </div>
            <Link
              href="/boards"
              className="inline-flex items-center gap-2 text-sm font-bold text-teal-700 hover:underline dark:text-teal-400"
            >
              Compare boards <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {BOARDS.map((b) => (
              <Link
                key={b.label}
                href={b.to}
                className="rounded-full border border-stone-300 bg-[#FFF9F1] px-5 py-2.5 text-sm font-bold text-stone-700 transition hover:border-teal-400 hover:bg-teal-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:border-teal-500/40 dark:hover:bg-teal-500/10"
              >
                {b.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Plans teaser */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
            Plans &amp; fees
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
            Pick a plan that fits your child
          </h2>
          <p className="mt-3 text-stone-600 dark:text-stone-300">
            Fees depend on class, board, plan and schedule. See the exact figure for your child.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PLAN_IDS.map((id) => {
            const plan = PLAN_META[id];
            return (
              <article
                key={id}
                className={`flex flex-col rounded-3xl border p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
                  id === "advance"
                    ? "border-amber-400 bg-amber-50 dark:border-amber-500/50 dark:bg-amber-500/10"
                    : "border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
                }`}
              >
                {plan.badge && (
                  <span className="mb-3 inline-flex w-fit rounded-full bg-stone-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white dark:bg-white dark:text-stone-900">
                    {plan.badge}
                  </span>
                )}
                <h3 className="text-xl font-extrabold text-stone-900 dark:text-white">{plan.homeTitle}</h3>
                <p className="mt-1 text-sm font-semibold text-stone-500 dark:text-stone-400">
                  Tutors with {plan.years} experience
                </p>
                <ul className="mt-4 space-y-2 text-sm text-stone-600 dark:text-stone-300">
                  {plan.cardBenefits.slice(0, 3).map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2">
                      <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                      {benefit}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/plans-and-fees"
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-bold text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:bg-stone-800"
                >
                  See fees for my class <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Areas */}
      <section className="border-y border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
              Areas we serve
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
              Home tuition across Bangalore
            </h2>
            <p className="mt-3 text-stone-600 dark:text-stone-300">
              We match tutors by the distance to your home. If nobody is close enough, your child can
              learn online, one-to-one.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {REGIONS.map((region) => (
              <div
                key={region.label}
                className="rounded-3xl border border-stone-200 bg-[#FFF9F1] p-6 shadow-sm dark:border-stone-800 dark:bg-stone-950"
              >
                <p className="flex items-center gap-2 font-bold text-stone-900 dark:text-white">
                  <MapPin className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  {region.label}
                </p>
                <ul className="mt-4 space-y-2">
                  {region.areas.map((a) => (
                    <li key={a}>
                      <Link
                        href={AREA_LINKS[a] || "/areas-we-serve"}
                        className="text-sm font-semibold text-stone-600 transition hover:text-teal-700 dark:text-stone-300 dark:hover:text-teal-400"
                      >
                        {a}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-stone-500 dark:text-stone-400">
            Also Bellandur, HSR Layout, Jayanagar, JP Nagar and Bannerghatta Road.{" "}
            <Link href="/areas-we-serve" className="font-bold text-teal-700 hover:underline dark:text-teal-400">
              See all areas
            </Link>
          </p>
        </div>
      </section>

      {/* Feedback */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="rounded-3xl border border-amber-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
              Parent and student feedback
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
              Your experience matters
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-stone-300 sm:text-base">
              We do not publish made-up reviews. When a parent or student shares feedback with us, we
              ask before adding it to our testimonials page. If your child has been learning with
              Bangalore Tuition Hub, we would love to hear how it is going.
            </p>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="https://wa.me/917525864470?text=Hi%20Bangalore%20Tuition%20Hub%2C%20I%20would%20like%20to%20share%20feedback%20about%20my%20child%27s%20classes."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-stone-700 dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300"
            >
              <MessageCircle className="h-4 w-4" /> Share feedback on WhatsApp
            </a>
            <Link
              href="/testimonials"
              className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              Visit testimonials page <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900/40">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
              Questions
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
              Questions parents ask
            </h2>
          </div>
          <div className="mt-8 space-y-3">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-stone-200 bg-[#FFF9F1] px-5 py-4 dark:border-stone-800 dark:bg-stone-950"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-stone-800 dark:text-stone-100 [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700 transition group-open:rotate-45 dark:bg-amber-500/10 dark:text-amber-300">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400">{faq.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-8 text-center text-sm text-stone-500 dark:text-stone-400">
            More answers on the{" "}
            <Link href="/parent-faqs" className="font-bold text-teal-700 hover:underline dark:text-teal-400">
              parent FAQs
            </Link>{" "}
            page.
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-amber-500 to-orange-500 px-6 py-12 text-center shadow-xl shadow-amber-500/25 sm:px-12">
          <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-8 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
          <GraduationCap className="mx-auto h-10 w-10 text-white" />
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Ready to meet your tutor?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-amber-50 sm:text-base">
            Tell us your child&apos;s class, board and area. We will send up to three tutor profiles and
            arrange a free demo class.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/parent-enquiry"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-stone-900 shadow-lg transition hover:bg-amber-50"
            >
              Request a tutor <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="tel:+917525864470"
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/60 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <Phone className="h-4 w-4" /> +91 75258 64470 / +91 62011 67558
            </a>
          </div>
        </div>
      </section>

      {/* WhatsApp float */}
      <a
        href="https://wa.me/917525864470"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact us on WhatsApp"
        className="fixed bottom-6 left-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-[0_8px_30px_rgb(0,0,0,0.18)] transition hover:bg-[#128C7E]"
      >
        <MessageCircle className="h-7 w-7 text-white" />
      </a>
    </div>
  );
}

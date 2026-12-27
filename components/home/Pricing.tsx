"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Crown, Sparkles, Star } from "lucide-react";

const classes = ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12", "Graduation"];
const boards = ["CBSE", "ICSE / ISC", "IGCSE", "IB", "State Board", "NIOS"];

const plans = [
  {
    name: "Foundation Plan",
    tag: "SAVE UP TO 18%",
    tagStyle: "bg-emerald-100 text-emerald-800",
    experience: "Tutor Experience: 0–2 Years",
    desc: "Beginner-friendly tutors who explain core concepts simply",
    features: [
      "Tutor Experience: 0–2 Years",
      "Background Verified Tutors",
      "Tutor Replacement Within 2 Weeks",
      "+2 More benefits",
    ],
    icon: Sparkles,
    highlight: false,
  },
  {
    name: "Advance Growth Plan",
    tag: "Most Recommended",
    tagStyle: "bg-accent-500 text-primary-950",
    experience: "Tutor Experience: 2–5 Years",
    desc: "Experienced tutors verified for secondary grades",
    features: [
      "Tutor Experience: 2–5 Years",
      "Complete Background Verified Tutors (Gov. ID & Education Certificate)",
      "Tutor Replacement Within 2–4 Days",
      "+3 More benefits",
    ],
    icon: Star,
    highlight: true,
  },
  {
    name: "Elite Mentor Plan",
    tag: "Premium Mentors",
    tagStyle: "bg-primary-100 text-primary-800",
    experience: "Tutor Experience: 5.1–12 Years",
    desc: "Senior mentors, school coordinators & board examiners",
    features: [
      "Tutor Experience: 5.1–12 Years",
      "Priority Tutor Allocation",
      "Nearest tutor matching from parents' location",
      "Priority Tutor Replacement",
      "+4 More benefits",
    ],
    icon: Crown,
    highlight: false,
  },
];

export default function Pricing() {
  const [studentClass, setStudentClass] = useState("Class 10");
  const [board, setBoard] = useState("CBSE");

  return (
    <section id="plans" className="scroll-mt-24 bg-slate-50 py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Plans &amp; Fees</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            Choose Your Learning Path
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Flexible Plans &bull; Expert Mentorship &bull; Better Results
          </p>
        </div>

        {/* Selectors */}
        <div className="mx-auto mb-10 grid max-w-4xl grid-cols-1 gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Student Class
            </span>
            <select
              value={studentClass}
              onChange={(e) => setStudentClass(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-primary-950 outline-none focus:border-primary-500"
            >
              {classes.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Syllabus / Board
            </span>
            <select
              value={board}
              onChange={(e) => setBoard(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-primary-950 outline-none focus:border-primary-500"
            >
              {boards.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Preferred Tutor
            </span>
            <select className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-primary-950 outline-none focus:border-primary-500">
              <option>Any Gender</option>
              <option>Female Tutor</option>
              <option>Male Tutor</option>
            </select>
          </label>
          <p className="text-sm text-slate-500 sm:col-span-3">
            Showing plans for <strong className="text-primary-900">{studentClass}</strong>,{" "}
            <strong className="text-primary-900">{board}</strong>. The first demo class is free.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3 md:items-start">
          {plans.map((plan) => {
            const Icon = plan.icon;
            return (
              <div
                key={plan.name}
                className={`relative rounded-3xl p-8 ${
                  plan.highlight
                    ? "bg-primary-900 text-white shadow-2xl shadow-primary-900/30 md:-translate-y-3"
                    : "bg-white text-primary-950 shadow-sm ring-1 ring-slate-200"
                }`}
              >
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500 text-primary-950">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${plan.tagStyle}`}>
                    {plan.tag}
                  </span>
                </div>

                <h3 className="text-2xl font-extrabold">{plan.name}</h3>
                <p className={`mt-1 text-sm font-semibold ${plan.highlight ? "text-accent-300" : "text-primary-600"}`}>
                  {plan.experience}
                </p>
                <p className={`mt-3 text-sm ${plan.highlight ? "text-primary-100" : "text-slate-600"}`}>
                  {plan.desc}
                </p>

                <ul className="mt-6 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm">
                      <Check
                        className={`mt-0.5 h-5 w-5 flex-shrink-0 ${
                          plan.highlight ? "text-accent-400" : "text-primary-600"
                        }`}
                      />
                      <span className={plan.highlight ? "text-primary-50" : "text-slate-700"}>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/enquiry?class=${encodeURIComponent(studentClass)}&board=${encodeURIComponent(board)}&plan=${encodeURIComponent(plan.name)}`}
                  className={`mt-7 block w-full rounded-xl py-3.5 text-center font-bold transition ${
                    plan.highlight
                      ? "bg-accent-500 text-primary-950 hover:bg-accent-400"
                      : "border-2 border-primary-600 text-primary-700 hover:bg-primary-50"
                  }`}
                >
                  Explore Plan Details
                </Link>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 font-bold text-primary-700 hover:text-primary-900"
          >
            Calculate your exact fee <span>&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, Star, MapPin, Video, Home, ArrowRight } from "lucide-react";
import type { TutorItem } from "@/lib/types";

export default function OurTutors({ tutors }: { tutors: TutorItem[] }) {
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [onlineOnly, setOnlineOnly] = useState(false);

  const list = tutors.filter(
    (t) => (!verifiedOnly || t.verified) && (!onlineOnly || t.mode.includes("Online"))
  );

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
      active
        ? "border-primary-600 bg-primary-600 text-white"
        : "border-slate-200 bg-white text-slate-600 hover:border-primary-300"
    }`;

  return (
    <section className="bg-white py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Our Tutors</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            Best home tutors in Bangalore
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Find experienced and verified tutors by subject, location, learning mode, and expertise.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
          <button onClick={() => setVerifiedOnly(!verifiedOnly)} className={chip(verifiedOnly)}>
            Verified only
          </button>
          <button onClick={() => setOnlineOnly(!onlineOnly)} className={chip(onlineOnly)}>
            Online only
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => (
            <div
              key={t.id}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-primary-300 hover:shadow-xl hover:shadow-primary-900/10"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 text-lg font-extrabold text-white">
                  {t.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate font-bold text-primary-950">{t.name}</h3>
                    {t.verified && <BadgeCheck className="h-4 w-4 flex-shrink-0 text-primary-600" />}
                  </div>
                  <p className="text-sm font-semibold text-primary-600">{t.subject}</p>
                  <p className="text-xs text-slate-500">{t.board} &bull; {t.exp} yrs experience</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
                  <MapPin className="h-3.5 w-3.5" /> {t.area}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
                  {t.mode.includes("Home") ? <Home className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
                  {t.mode}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="inline-flex items-center gap-1 font-bold text-primary-950">
                  <Star className="h-4 w-4 fill-accent-400 text-accent-400" />
                  {t.rating}
                </span>
                <Link
                  href={`/enquiry?tutor=${encodeURIComponent(t.name)}`}
                  className="inline-flex items-center gap-1 text-sm font-bold text-primary-700 hover:text-primary-900"
                >
                  Book Demo <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {list.length === 0 && (
          <p className="text-center text-slate-500">No tutors match these filters. Try again.</p>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/tutors"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-primary-600 px-6 py-3 font-bold text-primary-700 transition hover:bg-primary-50"
          >
            View All Tutors <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

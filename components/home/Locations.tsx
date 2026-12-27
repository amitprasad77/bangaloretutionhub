import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import type { AreaItem } from "@/lib/types";

export default function Locations({ areas }: { areas: AreaItem[] }) {
  return (
    <section id="areas" className="scroll-mt-24 bg-slate-50 py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Locations</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            Home Tuition Available Across Bangalore
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Our network of verified home tutors reaches all major commercial and residential pockets
            in Bangalore.
          </p>
        </div>

        <div className="mb-10 flex flex-wrap justify-center gap-3">
          {areas.map((a) => (
            <Link
              key={a.slug}
              href={`/areas/${a.slug}`}
              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                a.hot
                  ? "bg-primary-900 text-white hover:bg-primary-700"
                  : "border border-slate-200 bg-white text-primary-950 hover:border-primary-400 hover:text-primary-700"
              }`}
            >
              <MapPin className={`h-4 w-4 ${a.hot ? "text-accent-400" : "text-primary-500"}`} />
              {a.name}
            </Link>
          ))}
        </div>

        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-7 text-center text-slate-600 shadow-sm ring-1 ring-slate-200 md:p-8">
          <p>
            Bangalore Tuition Hub has home tutors across East, South, Central and North Bangalore,
            with the most families and tutors around Marathahalli, Whitefield, Bellandur and Sarjapur
            Road. Tutors are matched by the distance to your home, so they can reach you reliably for
            offline classes at your residence. Where no home tutor is close enough, live one-to-one
            online classes are available instead.
          </p>
          <Link
            href="/areas-we-serve"
            className="mt-5 inline-flex items-center gap-2 font-bold text-primary-700 hover:text-primary-900"
          >
            See all areas we serve in Bangalore <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

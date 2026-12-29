import { Star, Quote } from "lucide-react";
import type { ReviewItem } from "@/lib/types";

export default function Testimonials({ reviews }: { reviews: ReviewItem[] }) {
  return (
    <section id="testimonials" className="scroll-mt-24 bg-primary-50 py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Testimonials</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            Trusted by Parents Across Bangalore
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            We focus on conceptual clarity, academic improvement and personalized attention for every
            student. Our tutors regularly track student performance and help children become more
            confident in exams and school studies.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {reviews.map((t, i) => (
            <figure
              key={`${t.name}-${i}`}
              className="flex flex-col rounded-3xl bg-white p-7 shadow-sm ring-1 ring-primary-100 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-primary-900/10"
            >
              <div className="mb-4 flex items-center justify-between">
                <Quote className="h-8 w-8 text-primary-200" />
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent-400 text-accent-400" />
                  ))}
                </div>
              </div>
              <blockquote className="flex-1 text-slate-700">{t.text}</blockquote>
              <figcaption className="mt-6 border-t border-slate-100 pt-5">
                <div className="font-bold text-primary-950">{t.name}</div>
                <div className="mt-0.5 text-sm text-slate-500">{t.role}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

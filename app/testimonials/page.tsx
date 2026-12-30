import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone, Quote } from "lucide-react";
import Header from "@/components/clone/Header";
import Footer from "@/components/clone/Footer";
import { prisma } from "@/lib/prisma";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Testimonials | Bangalore Tuition Hub",
  description:
    "Feedback from parents and students who have used Bangalore Tuition Hub. We only publish reviews shared with us directly and with consent.",
  path: "/testimonials",
});

const WHATSAPP_FEEDBACK =
  "https://wa.me/917525864470?text=Hi%20Bangalore%20Tuition%20Hub%2C%20I%20would%20like%20to%20share%20feedback%20about%20my%20child%27s%20classes.";

export default async function TestimonialsPage() {
  let testimonials: {
    id: string;
    reviewerName: string;
    reviewerRole: string;
    class: string | null;
    board: string | null;
    subject: string | null;
    area: string | null;
    rating: number;
    comment: string;
  }[] = [];

  try {
    testimonials = await prisma.testimonial.findMany({
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        reviewerName: true,
        reviewerRole: true,
        class: true,
        board: true,
        subject: true,
        area: true,
        rating: true,
        comment: true,
      },
    });
  } catch {
    testimonials = [];
  }

  const published = testimonials.map((item) => ({
    ...item,
    meta: [item.reviewerRole, item.class, item.board, item.subject, item.area]
      .filter(Boolean)
      .join(" · "),
  }));

  return (
    <div className="min-h-screen bg-[#FFF9F1] font-sans text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <Header />
      <main data-own-colors="true" className="bg-[#FFF9F1] dark:bg-stone-950">
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-400">
              Testimonials
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
              What parents and students say
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-stone-300 sm:text-base">
              We only publish feedback that a parent or student has shared with us directly and given
              permission to use. No made-up reviews, no placeholder names.
            </p>
          </div>

          {published.length > 0 ? (
            <>
              <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {published.map((item) => {
                  const stars = Math.max(1, Math.min(5, item.rating));
                  return (
                    <figure
                      key={item.id}
                      className="flex flex-col rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <Quote className="h-6 w-6 text-amber-500" />
                        <span
                          aria-label={`${stars} out of 5 stars`}
                          className="text-sm font-bold tracking-wide text-amber-600 dark:text-amber-400"
                        >
                          {"★".repeat(stars)}
                        </span>
                      </div>
                      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                        {item.comment}
                      </blockquote>
                      <figcaption className="mt-5 border-t border-stone-100 pt-4 dark:border-stone-800">
                        <p className="font-bold text-stone-900 dark:text-white">{item.reviewerName}</p>
                        {item.meta ? (
                          <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{item.meta}</p>
                        ) : null}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>

              <div className="mt-10 rounded-3xl border border-amber-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:p-8">
                <h2 className="text-xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                  Have you studied with us?
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-stone-300">
                  Share your experience on WhatsApp. We will check with you before adding it here.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={WHATSAPP_FEEDBACK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-stone-700 dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300"
                  >
                    <MessageCircle className="h-4 w-4" /> Share feedback on WhatsApp
                  </a>
                  <Link
                    href="/parent-enquiry"
                    className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:bg-stone-800"
                  >
                    Request a tutor <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="mt-10 rounded-3xl border border-amber-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:p-10">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                <Quote className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                No reviews published yet
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-stone-300 sm:text-base">
                We are collecting real feedback from parents and students. Nothing appears here without
                their consent. If your child has been learning with Bangalore Tuition Hub, share your
                experience on WhatsApp or call us and we can add it after checking with you.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={WHATSAPP_FEEDBACK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-stone-700 dark:bg-amber-400 dark:text-stone-950 dark:hover:bg-amber-300"
                >
                  <MessageCircle className="h-4 w-4" /> Share feedback on WhatsApp
                </a>
                <Link
                  href="/parent-enquiry"
                  className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:bg-stone-800"
                >
                  Request a tutor <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="tel:+917525864470"
                  className="inline-flex items-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200 dark:hover:bg-stone-800"
                >
                  <Phone className="h-4 w-4" /> +91 75258 64470
                </a>
              </div>
              <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
                Also available on +91 62011 67558.
              </p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

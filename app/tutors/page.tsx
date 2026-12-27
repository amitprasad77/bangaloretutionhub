import Link from "next/link";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TutorCard from "@/components/tutors/TutorCard";
import TutorFilters from "@/components/tutors/TutorFilters";
import { ButtonLink } from "@/components/ui/Button";
import { getTutorFilterOptions, searchTutors } from "@/lib/tutors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Find Home Tutors in Bangalore | Bangalore Tuition Hub",
  description:
    "Search verified home tutors in Bangalore by subject, board, area, experience and rating. Request a free demo class with any tutor.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function TutorsPage({ searchParams }: { searchParams: SearchParams }) {
  const subject = first(searchParams.subject) || undefined;
  const board = first(searchParams.board) || undefined;
  const area = first(searchParams.area) || undefined;
  const mode = first(searchParams.mode) || undefined;
  const minExpRaw = first(searchParams.minExp);
  const minRatingRaw = first(searchParams.minRating);
  const sort = first(searchParams.sort) || "rating";
  const page = Math.max(1, parseInt(first(searchParams.page) ?? "1", 10) || 1);

  const minExp = minExpRaw ? parseInt(minExpRaw, 10) || undefined : undefined;
  const minRating = minRatingRaw ? parseFloat(minRatingRaw) || undefined : undefined;

  const [{ tutors, total, page: safePage, totalPages }, options] = await Promise.all([
    searchTutors({ subject, board, area, mode, minExp, minRating, sort, page }),
    getTutorFilterOptions(),
  ]);

  const pageHref = (p: number) => {
    const qs = new URLSearchParams();
    if (subject) qs.set("subject", subject);
    if (board) qs.set("board", board);
    if (area) qs.set("area", area);
    if (mode) qs.set("mode", mode);
    if (minExpRaw) qs.set("minExp", minExpRaw);
    if (minRatingRaw) qs.set("minRating", minRatingRaw);
    if (sort) qs.set("sort", sort);
    qs.set("page", String(p));
    return `/tutors?${qs.toString()}`;
  };

  return (
    <>
      <Header />
      <main className="bg-slate-50 pb-16">
        <section className="border-b border-slate-200 bg-white py-10">
          <div className="container-custom">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
              <Link href="/" className="hover:text-primary-700">Home</Link>
              <span className="mx-2">/</span>
              <span className="text-slate-700">Tutors</span>
            </nav>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Find a verified home tutor in Bangalore
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Filter by subject, board, area and experience. Every tutor is background verified.
              Request a free demo class on any profile.
            </p>
          </div>
        </section>

        <div className="container-custom mt-6 space-y-6">
          <TutorFilters
            options={options}
            values={{
              subject,
              board,
              area,
              mode,
              minExp: minExpRaw,
              minRating: minRatingRaw,
              sort,
            }}
          />

          <p className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{total}</span>{" "}
            {total === 1 ? "tutor found" : "tutors found"}
            {area ? ` for ${area}` : ""}
            {subject ? ` · ${subject}` : ""}
          </p>

          {tutors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Search className="mx-auto h-8 w-8 text-slate-400" />
              <h2 className="mt-3 text-lg font-bold text-slate-900">No tutors match these filters</h2>
              <p className="mt-1 text-sm text-slate-600">
                Clear a filter or send us an enquiry. We will find a tutor for you.
              </p>
              <div className="mt-4 flex justify-center gap-3">
                <ButtonLink href="/tutors" variant="outline">Clear filters</ButtonLink>
                <ButtonLink href="/enquiry" variant="accent">Send enquiry</ButtonLink>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {tutors.map((t) => (
                <TutorCard key={t.id} tutor={t} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-2 pt-2" aria-label="Pagination">
              {safePage > 1 && (
                <Link
                  href={pageHref(safePage - 1)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Previous
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={pageHref(p)}
                  aria-current={p === safePage ? "page" : undefined}
                  className={
                    p === safePage
                      ? "rounded-lg bg-primary-600 px-3 py-2 text-sm font-semibold text-white"
                      : "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  }
                >
                  {p}
                </Link>
              ))}
              {safePage < totalPages && (
                <Link
                  href={pageHref(safePage + 1)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

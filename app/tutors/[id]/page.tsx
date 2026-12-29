import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, CalendarDays, GraduationCap, MapPin, Star, Clock, BookOpen, Users } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TutorCard from "@/components/tutors/TutorCard";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { prisma } from "@/lib/prisma";
import { BOARD_LABELS, mapTutorCard } from "@/lib/tutors";
import { subjectMatches } from "@/lib/matching";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

async function getTutor(id: string) {
  return prisma.tutorProfile.findFirst({
    where: { id, status: "VERIFIED" },
    include: {
      user: { select: { name: true, email: true } },
      reviews: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const tutor = await getTutor(params.id);
  if (!tutor) return { title: "Tutor not found | Bangalore Tuition Hub" };
  const title = `${tutor.user.name} - ${tutor.subjects.join(", ")} Tutor in ${tutor.areas[0] ?? "Bangalore"} | Bangalore Tuition Hub`;
  const description =
    tutor.bio ??
    `Book a free demo class with ${tutor.user.name}, a verified ${tutor.subjects.join(", ")} home tutor in ${tutor.areas.join(", ")}. ${tutor.experience} years of experience.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "profile" },
  };
}

const SIGN_UP_SLOTS = [
  { day: "Monday", time: "5:00 PM - 8:00 PM" },
  { day: "Tuesday", time: "5:00 PM - 8:00 PM" },
  { day: "Wednesday", time: "5:00 PM - 8:00 PM" },
  { day: "Thursday", time: "5:00 PM - 8:00 PM" },
  { day: "Friday", time: "5:00 PM - 8:00 PM" },
  { day: "Saturday", time: "10:00 AM - 1:00 PM" },
];

export default async function TutorProfilePage({ params }: Params) {
  const tutor = await getTutor(params.id);
  if (!tutor) notFound();

  const cardData = mapTutorCard(tutor);
  const reviewCount = tutor.reviews.length || tutor.totalReviews;

  const otherTutors = await prisma.tutorProfile.findMany({
    where: { status: "VERIFIED", isActive: true, id: { not: tutor.id } },
    include: { user: { select: { name: true } } },
    orderBy: [{ rating: "desc" }, { experience: "desc" }],
  });
  const similar = otherTutors
    .filter((t) => t.subjects.some((ts) => tutor.subjects.some((mine) => subjectMatches(mine, ts))))
    .slice(0, 3)
    .map((t) => mapTutorCard(t));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: tutor.user.name,
    jobTitle: `${tutor.subjects.join(", ")} Tutor`,
    description: tutor.bio ?? undefined,
    areaServed: tutor.areas,
    knowsAbout: tutor.subjects,
    ...(reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: tutor.rating,
            reviewCount,
            bestRating: 5,
          },
        }
      : {}),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Tutors", item: "/tutors" },
      { "@type": "ListItem", position: 3, name: tutor.user.name, item: `/tutors/${tutor.id}` },
    ],
  };

  return (
    <>
      <Header />
      <main className="bg-slate-50 pb-16">
        <section className="border-b border-slate-200 bg-white py-8">
          <div className="container-custom">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
              <Link href="/" className="hover:text-primary-700">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/tutors" className="hover:text-primary-700">Tutors</Link>
              <span className="mx-2">/</span>
              <span className="text-slate-700">{tutor.user.name}</span>
            </nav>

            <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="flex items-start gap-4">
                {tutor.profileImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={tutor.profileImage}
                    alt={tutor.user.name}
                    className="h-20 w-20 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-700">
                    {tutor.user.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{tutor.user.name}</h1>
                    {cardData.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        <BadgeCheck className="h-3.5 w-3.5" /> Verified
                      </span>
                    )}
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                    <GraduationCap className="h-4 w-4 text-primary-500" />
                    {tutor.qualification ?? "Qualified tutor"} · {tutor.experience} years experience
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      {tutor.rating.toFixed(1)}
                      {reviewCount > 0 && <span className="font-normal text-slate-500">({reviewCount} reviews)</span>}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-4 w-4" /> {tutor.totalClasses} classes taught
                    </span>
                    <span>{cardData.mode}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
                <ButtonLink href={`/enquiry?tutorId=${tutor.id}&tutor=${encodeURIComponent(tutor.user.name)}`} variant="accent" size="lg">
                  Book a free demo class
                </ButtonLink>
                <ButtonLink href="/tutors" variant="outline" size="lg">
                  See more tutors
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>

        <div className="container-custom mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-slate-900">About {tutor.user.name}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {tutor.bio ??
                    `${tutor.user.name} is a verified home tutor in Bangalore with ${tutor.experience} years of teaching experience.`}
                </p>

                <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">Subjects taught</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {tutor.subjects.map((s) => (
                    <span key={s} className="rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700">
                      {s}
                    </span>
                  ))}
                </div>

                <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">Boards</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {tutor.boards.map((b) => (
                    <span key={b} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                      {BOARD_LABELS[b] ?? b}
                    </span>
                  ))}
                </div>

                <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">Areas served</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {tutor.areas.map((a) => (
                    <span key={a} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                      <MapPin className="h-3.5 w-3.5 text-primary-500" /> {a}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <CalendarDays className="h-5 w-5 text-primary-600" /> Availability
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {tutor.availability ?? "Mon-Fri 5pm-8pm, Sat 10am-1pm"}
                </p>
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SIGN_UP_SLOTS.map((slot) => (
                    <div key={slot.day} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
                      <span className="font-medium text-slate-700">{slot.day}</span>
                      <span className="text-slate-500">{slot.time}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Exact class timings are fixed after the free demo class.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <Clock className="h-5 w-5 text-primary-600" /> Reviews and ratings
                </h2>
                {tutor.reviews.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-600">
                    No written reviews yet. Be the first parent to review {tutor.user.name} after a demo class.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-4">
                    {tutor.reviews.map((r) => (
                      <li key={r.id} className="rounded-lg border border-slate-200 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">{r.reviewerName}</p>
                          <span className="inline-flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: r.rating }, (_, i) => (
                              <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            ))}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {r.reviewerRole}
                          {r.subject ? ` · ${r.subject}` : ""}
                          {r.area ? ` · ${r.area}` : ""} · {formatDate(r.createdAt)}
                        </p>
                        <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <BookOpen className="h-5 w-5 text-primary-600" /> Book this tutor
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  The first demo class is free. After the demo, pick a plan and start classes at home or online.
                </p>
                <ButtonLink
                  href={`/enquiry?tutorId=${tutor.id}&tutor=${encodeURIComponent(tutor.user.name)}`}
                  variant="accent"
                  fullWidth
                  className="mt-4"
                >
                  Request demo class
                </ButtonLink>
                <p className="mt-3 text-center text-xs text-slate-500">
                  Or call <a href="tel:+916201167558" className="font-semibold text-primary-700">+91 62011 67558</a>
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-base font-bold text-slate-900">Good to know</h2>
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  <li>· Background verified tutor</li>
                  <li>· One tutor for one student</li>
                  <li>· Monthly plans with 3 or 5 classes per week</li>
                  <li>· Change your tutor any time</li>
                </ul>
              </CardContent>
            </Card>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="container-custom mt-12">
            <h2 className="text-xl font-bold text-slate-900">Similar tutors in Bangalore</h2>
            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {similar.map((t) => (
                <TutorCard key={t.id} tutor={t} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
    </>
  );
}

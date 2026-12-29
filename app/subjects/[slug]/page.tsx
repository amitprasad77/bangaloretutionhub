import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TutorCard from "@/components/tutors/TutorCard";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { prisma } from "@/lib/prisma";
import { mapTutorCard } from "@/lib/tutors";
import { subjectMatches } from "@/lib/matching";

export const dynamic = "force-dynamic";

type Params = { params: { slug: string } };

async function getSubject(slug: string) {
  return prisma.subject.findUnique({ where: { slug } });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const subject = await getSubject(params.slug);
  if (!subject) return { title: "Subject not found | Bangalore Tuition Hub" };
  const title = `${subject.name} in Bangalore | Home Tutor for ${subject.name.replace(" Tuition", "")}`;
  const description =
    subject.description ??
    `Find a verified ${subject.name} tutor in Bangalore for home or online classes. Book a free demo class today.`;
  return { title, description, openGraph: { title, description } };
}

export default async function SubjectPage({ params }: Params) {
  const subject = await getSubject(params.slug);
  if (!subject) notFound();

  const [allTutors, faqs, otherSubjects, areas] = await Promise.all([
    prisma.tutorProfile.findMany({
      where: { status: "VERIFIED", isActive: true },
      include: { user: { select: { name: true } } },
      orderBy: [{ rating: "desc" }, { experience: "desc" }],
    }),
    prisma.fAQ.findMany({ where: { published: true }, orderBy: [{ category: "asc" }, { order: "asc" }], take: 6 }),
    prisma.subject.findMany({ where: { slug: { not: params.slug } }, orderBy: { order: "asc" }, take: 8 }),
    prisma.area.findMany({ orderBy: { name: "asc" }, take: 8 }),
  ]);

  const tutors = allTutors
    .filter((t) => t.subjects.some((ts) => subjectMatches(subject.name, ts)))
    .slice(0, 6)
    .map((t) => mapTutorCard(t));

  const topicList =
    subject.topics.length > 0
      ? subject.topics
      : [
          "Full school syllabus coverage as per the board",
          "Chapter-wise notes and practice questions",
          "Doubt clearing and regular revision",
          "Test series and exam writing practice",
          "Answer presentation and time management",
        ];

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: subject.name,
    areaServed: areas.map((a) => a.name),
    provider: { "@type": "Organization", name: "Bangalore Tuition Hub" },
    description: subject.description ?? undefined,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: subject.name, item: `/subjects/${subject.slug}` },
    ],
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
              <span className="text-slate-700">{subject.name}</span>
            </nav>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {subject.name} in Bangalore
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
              {subject.description ??
                `Find a verified ${subject.name} home tutor in Bangalore. One tutor for one student, at your home or online.`}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href={`/enquiry?subject=${encodeURIComponent(subject.name)}`} variant="accent">
                Book a free demo class
              </ButtonLink>
              <ButtonLink href={`/tutors`} variant="outline">
                See all tutors
              </ButtonLink>
            </div>
          </div>
        </section>

        <div className="container-custom mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-slate-900">What is covered in {subject.name}</h2>
                <ul className="mt-4 space-y-2.5">
                  {topicList.map((t) => (
                    <li key={t} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
                      {t}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-slate-900">Why parents choose our {subject.name.replace(" Tuition", "")} tutors</h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    "Verified tutors with proven experience",
                    "Classes at your home or online",
                    "First demo class is free",
                    "Monthly plans with simple prices",
                    "Regular progress feedback",
                    "Change or pause your tutor any time",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-600" />
                      {point}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <section>
              <h2 className="text-xl font-bold text-slate-900">
                {subject.name} tutors in Bangalore
              </h2>
              {tutors.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
                  No tutor is listed for this subject right now. Send an enquiry and we will match a tutor for you.
                  <div className="mt-3">
                    <ButtonLink href="/enquiry" variant="accent" size="sm">Send enquiry</ButtonLink>
                  </div>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {tutors.map((t) => (
                    <TutorCard key={t.id} tutor={t} />
                  ))}
                </div>
              )}
            </section>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-slate-900">Frequently asked questions</h2>
                <div className="mt-4 divide-y divide-slate-200">
                  {faqs.map((f) => (
                    <details key={f.id} className="group py-3">
                      <summary className="cursor-pointer list-none text-sm font-semibold text-slate-900">
                        {f.question}
                      </summary>
                      <p className="mt-2 text-sm text-slate-600">{f.answer}</p>
                    </details>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-base font-bold text-slate-900">Find {subject.name.replace(" Tuition", "")} tutors by area</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {areas.map((a) => (
                    <Link
                      key={a.id}
                      href={`/areas/${a.slug}`}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-primary-50 hover:text-primary-700"
                    >
                      {a.name}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-base font-bold text-slate-900">Other subjects</h2>
                <ul className="mt-3 space-y-2">
                  {otherSubjects.map((s) => (
                    <li key={s.id}>
                      <Link href={`/subjects/${s.slug}`} className="text-sm font-medium text-primary-700 hover:underline">
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
    </>
  );
}

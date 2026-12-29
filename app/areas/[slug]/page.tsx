import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, MapPin } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import TutorCard from "@/components/tutors/TutorCard";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { prisma } from "@/lib/prisma";
import { mapTutorCard } from "@/lib/tutors";
import { calculateDistance } from "@/lib/geo";

export const dynamic = "force-dynamic";

type Params = { params: { slug: string } };

async function getArea(slug: string) {
  return prisma.area.findUnique({ where: { slug } });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const area = await getArea(params.slug);
  if (!area) return { title: "Area not found | Bangalore Tuition Hub" };
  const title = area.metaTitle ?? `Home Tuition in ${area.name}, Bangalore | Verified Home Tutors`;
  const description =
    area.metaDescription ??
    area.description ??
    `Find verified home tutors in ${area.name}, Bangalore. Maths, Science, English and commerce tuition at your home or online. Book a free demo class.`;
  return { title, description, openGraph: { title, description } };
}

export default async function AreaPage({ params }: Params) {
  const area = await getArea(params.slug);
  if (!area) notFound();

  const [allTutors, allAreas, faqs, subjects] = await Promise.all([
    prisma.tutorProfile.findMany({
      where: { status: "VERIFIED", isActive: true },
      include: { user: { select: { name: true } } },
      orderBy: [{ rating: "desc" }, { experience: "desc" }],
    }),
    prisma.area.findMany(),
    prisma.fAQ.findMany({ where: { published: true }, orderBy: [{ category: "asc" }, { order: "asc" }], take: 5 }),
    prisma.subject.findMany({ orderBy: { order: "asc" } }),
  ]);

  const lat = area.latitude;
  const lng = area.longitude;

  let nearby: { name: string; slug: string; distance: number }[] = [];
  if (lat != null && lng != null) {
    nearby = allAreas
      .filter((a) => a.slug !== area.slug && a.latitude != null && a.longitude != null)
      .map((a) => ({
        name: a.name,
        slug: a.slug,
        distance: calculateDistance(lat, lng, a.latitude as number, a.longitude as number),
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 6);
  }

  const tutors = allTutors
    .filter((t) => {
      if (t.areas.some((a) => a.toLowerCase() === area.name.toLowerCase())) return true;
      if (lat != null && lng != null && t.latitude != null && t.longitude != null) {
        const d = calculateDistance(lat, lng, t.latitude, t.longitude);
        return d <= t.serviceRadius;
      }
      return false;
    })
    .slice(0, 6)
    .map((t) => mapTutorCard(t, lat, lng));

  const description =
    area.description ??
    `Looking for home tuition in ${area.name}? Bangalore Tuition Hub connects you with verified home tutors for Classes 1 to 12 and graduation in ${area.name} and nearby areas. All boards are covered: CBSE, ICSE, IGCSE, IB, State Board and NIOS.`;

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
    serviceType: "Home Tuition",
    areaServed: { "@type": "Place", name: `${area.name}, Bangalore` },
    provider: { "@type": "Organization", name: "Bangalore Tuition Hub" },
    description,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Areas", item: "/#areas" },
      { "@type": "ListItem", position: 3, name: area.name, item: `/areas/${area.slug}` },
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
              <Link href="/#areas" className="hover:text-primary-700">Areas</Link>
              <span className="mx-2">/</span>
              <span className="text-slate-700">{area.name}</span>
            </nav>
            <h1 className="mt-3 flex items-center gap-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              <MapPin className="h-7 w-7 flex-shrink-0 text-primary-600" />
              Home tuition in {area.name}, Bangalore
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
            {area.zipCodes.length > 0 && (
              <p className="mt-2 text-xs text-slate-500">Pin codes covered: {area.zipCodes.join(", ")}</p>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href={`/enquiry?area=${encodeURIComponent(area.name)}`} variant="accent">
                Book a free demo class
              </ButtonLink>
              <ButtonLink href={`/tutors?area=${encodeURIComponent(area.name)}`} variant="outline">
                See tutors in {area.name}
              </ButtonLink>
            </div>
          </div>
        </section>

        <div className="container-custom mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-slate-900">Tuition options in {area.name}</h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    "Classes 1 to 12, all boards",
                    "Commerce and graduation subjects",
                    "Home tuition and online classes",
                    "One tutor for one student",
                    "First demo class is free",
                    "Monthly fee, no hidden charges",
                  ].map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-600" />
                      {p}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <section>
              <h2 className="text-xl font-bold text-slate-900">Tutors available in {area.name}</h2>
              {tutors.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
                  No tutor is listed in {area.name} right now. Send an enquiry and we will find a tutor near you.
                  <div className="mt-3">
                    <ButtonLink href={`/enquiry?area=${encodeURIComponent(area.name)}`} variant="accent" size="sm">
                      Send enquiry
                    </ButtonLink>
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
                <h2 className="text-xl font-bold text-slate-900">FAQs for {area.name} parents</h2>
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
                <h2 className="text-base font-bold text-slate-900">Popular subjects in {area.name}</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {subjects.map((s) => (
                    <Link
                      key={s.id}
                      href={`/subjects/${s.slug}`}
                      className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-primary-50 hover:text-primary-700"
                    >
                      {s.name}
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            {nearby.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-base font-bold text-slate-900">Nearby areas</h2>
                  <ul className="mt-3 space-y-2">
                    {nearby.map((n) => (
                      <li key={n.slug} className="flex items-center justify-between text-sm">
                        <Link href={`/areas/${n.slug}`} className="font-medium text-primary-700 hover:underline">
                          {n.name}
                        </Link>
                        <span className="text-xs text-slate-500">{n.distance} km</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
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

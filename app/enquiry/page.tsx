import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import EnquiryForm from "@/components/enquiry/EnquiryForm";
import { getSessionUser } from "@/lib/auth/user";
import { dashboardPath } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a Free Demo Class | Bangalore Tuition Hub",
  description: "Send your tuition requirement. We match up to 3 verified tutors. The first demo class is free.",
};

type SearchParams = Record<string, string | string[] | undefined>;
const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

export default async function EnquiryPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/enquiry");
  if (user.role !== "PARENT") redirect(dashboardPath(user.role));

  const [subjectRows, areaRows] = await Promise.all([
    prisma.subject.findMany({ orderBy: { order: "asc" }, select: { name: true } }),
    prisma.area.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
  ]);

  const tutorId = first(searchParams.tutorId);
  const tutorName = first(searchParams.tutor);
  const subject = first(searchParams.subject);
  const area = first(searchParams.area);
  const cls = first(searchParams.class);

  return (
    <>
      <Header />
      <main className="bg-slate-50 py-10">
        <div className="container-custom max-w-2xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Tell us what you need
          </h1>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            It takes 1 minute. We match up to 3 verified tutors for your child.
          </p>
          <EnquiryForm
            subjects={subjectRows.map((s) => s.name)}
            areas={areaRows.map((a) => a.name)}
            defaultTutorId={tutorId}
            defaultTutorName={tutorName}
            defaultSubject={subject}
            defaultArea={area}
            defaultClass={cls}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}

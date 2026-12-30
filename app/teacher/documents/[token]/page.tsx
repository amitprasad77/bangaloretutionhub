import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import TutorDocumentsClient from "./TutorDocumentsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tutor document verification | Bangalore Tuition Hub",
  robots: { index: false, follow: false },
};

export default async function TutorDocumentsPage({ params }: { params: { token: string } }) {
  const tutor = await prisma.tutorRegistration.findUnique({
    where: { documentToken: params.token },
    include: { documents: { orderBy: { createdAt: "asc" } } },
  });

  if (!tutor) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <img
            src="/logo.png"
            alt="Bangalore Tuition Hub"
            width={48}
            height={48}
            className="mx-auto h-12 w-12 rounded-xl object-contain"
          />
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            This link is not valid
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            The document upload link is incorrect or has expired. Please ask the Bangalore Tuition
            Hub team for a new link.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Go to website
          </Link>
        </div>
      </div>
    );
  }

  return (
    <TutorDocumentsClient
      token={params.token}
      tutor={{
        fullName: tutor.fullName,
        email: tutor.email,
        whatsappNumber: tutor.whatsappNumber,
        dateOfBirth: tutor.dateOfBirth || "",
        gender: tutor.gender || "",
        alternatePhone: tutor.alternatePhone || "",
        fullAddress: tutor.fullAddress || "",
        aadhaarNumber: tutor.aadhaarNumber || "",
        collegeName: tutor.collegeName || "",
        graduationYear: tutor.graduationYear || "",
        qualificationMarks: tutor.qualificationMarks || "",
        documentsSubmittedAt: tutor.documentsSubmittedAt
          ? tutor.documentsSubmittedAt.toISOString()
          : null,
        documents: tutor.documents.map((doc) => ({
          id: doc.id,
          kind: doc.kind,
          fileName: doc.fileName,
          mimeType: doc.mimeType,
          size: doc.size,
          createdAt: doc.createdAt.toISOString(),
        })),
      }}
    />
  );
}

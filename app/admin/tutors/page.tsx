import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import AdminTutorsPanel, { type AdminTutor } from "./AdminTutorsPanel";

export const dynamic = "force-dynamic";

export default async function AdminTutorsPage() {
  if (!isAdminAuthenticated()) redirect("/admin/login");

  const rows = await prisma.tutorRegistration.findMany({
    orderBy: { createdAt: "desc" },
    include: { documents: { orderBy: { createdAt: "asc" } } },
  });

  const tutors: AdminTutor[] = rows.map((t) => ({
    id: t.id,
    fullName: t.fullName,
    whatsappNumber: t.whatsappNumber,
    email: t.email,
    teachingExperience: t.teachingExperience,
    qualification: t.qualification,
    subjects: t.subjects,
    boards: t.boards,
    preferredAreas: t.preferredAreas,
    teachingMode: t.teachingMode,
    availability: t.availability,
    status: t.status,
    createdAt: t.createdAt.toISOString(),
    documentToken: t.documentToken,
    documentsSubmittedAt: t.documentsSubmittedAt ? t.documentsSubmittedAt.toISOString() : null,
    dateOfBirth: t.dateOfBirth,
    gender: t.gender,
    alternatePhone: t.alternatePhone,
    fullAddress: t.fullAddress,
    aadhaarNumber: t.aadhaarNumber,
    collegeName: t.collegeName,
    graduationYear: t.graduationYear,
    qualificationMarks: t.qualificationMarks,
    documents: t.documents.map((doc) => ({
      id: doc.id,
      kind: doc.kind,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      size: doc.size,
      createdAt: doc.createdAt.toISOString(),
    })),
  }));

  return (
    <AdminTutorsPanel
      initialTutors={tutors}
      adminEmail={(process.env.ADMIN_EMAIL || "").trim()}
    />
  );
}

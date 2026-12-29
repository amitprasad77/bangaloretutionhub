import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import AdminTutorsPanel, { type AdminTutor } from "./AdminTutorsPanel";

export const dynamic = "force-dynamic";

export default async function AdminTutorsPage() {
  if (!isAdminAuthenticated()) redirect("/admin/login");

  const rows = await prisma.tutorRegistration.findMany({
    orderBy: { createdAt: "desc" },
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
  }));

  return (
    <AdminTutorsPanel
      initialTutors={tutors}
      adminEmail={(process.env.ADMIN_EMAIL || "").trim()}
    />
  );
}

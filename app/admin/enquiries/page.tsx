import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import AdminEnquiriesPanel, { type AdminEnquiry } from "./AdminEnquiriesPanel";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  if (!isAdminAuthenticated()) redirect("/admin/login");

  const rows = await prisma.parentEnquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  const enquiries: AdminEnquiry[] = rows.map((e) => ({
    id: e.id,
    parentName: e.parentName,
    parentPhone: e.parentPhone,
    parentEmail: e.parentEmail,
    studentName: e.studentName,
    class: e.class,
    board: e.board,
    subjects: e.subjects,
    area: e.area,
    preferredDays: e.preferredDays,
    preferredTime: e.preferredTime,
    mode: e.mode,
    notes: e.notes,
    status: e.status,
    createdAt: e.createdAt.toISOString(),
  }));

  return (
    <AdminEnquiriesPanel
      initialEnquiries={enquiries}
      adminEmail={(process.env.ADMIN_EMAIL || "").trim()}
    />
  );
}

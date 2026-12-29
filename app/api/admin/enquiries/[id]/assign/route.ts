import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { notifyUser, logAdminAction } from "@/lib/notifications";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Admin only." }, { status: 403 });

  let body: { tutorIds?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const tutorIds = Array.isArray(body.tutorIds)
    ? body.tutorIds.filter((t): t is string => typeof t === "string" && t.length > 0)
    : [];

  if (tutorIds.length < 1 || tutorIds.length > 3) {
    return NextResponse.json({ error: "Pick 1 to 3 tutors." }, { status: 400 });
  }

  const enquiry = await prisma.enquiry.findUnique({
    where: { id: params.id },
    include: { tutorMatches: true },
  });
  if (!enquiry) return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });

  const tutors = await prisma.tutorProfile.findMany({
    where: { id: { in: tutorIds }, status: "VERIFIED", isActive: true },
    select: { id: true, userId: true },
  });
  if (tutors.length !== tutorIds.length) {
    return NextResponse.json({ error: "One or more tutors were not found." }, { status: 400 });
  }

  const existingIds = new Set(enquiry.tutorMatches.map((m) => m.tutorId));

  try {
    // Remove matches that were not confirmed yet and are no longer selected.
    await prisma.enquiryTutorMatch.deleteMany({
      where: { enquiryId: enquiry.id, confirmed: false, tutorId: { notIn: tutorIds } },
    });

    for (const tutorId of tutorIds) {
      if (!existingIds.has(tutorId)) {
        await prisma.enquiryTutorMatch.create({ data: { enquiryId: enquiry.id, tutorId } });
        const tutor = tutors.find((t) => t.id === tutorId);
        if (tutor) {
          await notifyUser(
            tutor.userId,
            "enquiry",
            "New enquiry matched to you",
            `Enquiry for class ${enquiry.class} ${enquiry.board} in ${enquiry.area}: ${enquiry.subjects.join(", ")}.`,
            "/tutor-dashboard"
          );
        }
      }
    }

    await prisma.enquiry.update({ where: { id: enquiry.id }, data: { status: "matched" } });
    await logAdminAction(user.id, "assigned_tutors", "enquiry", enquiry.id, { tutorIds });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Assign tutors error:", error);
    return NextResponse.json({ error: "Could not assign tutors. Please try again." }, { status: 500 });
  }
}

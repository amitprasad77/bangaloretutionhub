import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { enquirySchema } from "@/lib/validations/flows";
import { notifyAdmins, notifyUser } from "@/lib/notifications";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to send an enquiry." }, { status: 401 });
  }
  if (user.role !== "PARENT") {
    return NextResponse.json({ error: "Only parent accounts can send enquiries." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check the form." },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    let parent = await prisma.parentProfile.findUnique({ where: { userId: user.id } });
    if (!parent) {
      parent = await prisma.parentProfile.create({ data: { userId: user.id } });
    }

    const areaRow = await prisma.area.findUnique({ where: { name: data.area } });

    const student = await prisma.student.create({
      data: {
        parentId: parent.id,
        name: data.studentName,
        class: data.studentClass,
        board: data.board,
        subjects: data.subjects,
      },
    });

    let requestedTutorName: string | null = null;
    let requestedTutorId: string | null = null;
    if (data.requestedTutorId) {
      const tutor = await prisma.tutorProfile.findFirst({
        where: { id: data.requestedTutorId, status: "VERIFIED" },
        include: { user: { select: { name: true } } },
      });
      if (tutor) {
        requestedTutorId = tutor.id;
        requestedTutorName = tutor.user.name;
      }
    }

    const notes = [
      data.notes,
      requestedTutorName ? `Requested tutor: ${requestedTutorName}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const enquiry = await prisma.enquiry.create({
      data: {
        parentId: parent.id,
        studentId: student.id,
        class: data.studentClass,
        board: data.board,
        subjects: data.subjects,
        area: data.area,
        areaId: areaRow?.id ?? null,
        preferredDays: data.preferredDays,
        preferredTime: data.preferredTime || null,
        mode: data.mode,
        status: requestedTutorId ? "matched" : "open",
        notes: notes || null,
      },
    });

    if (requestedTutorId) {
      const match = await prisma.enquiryTutorMatch.create({
        data: { enquiryId: enquiry.id, tutorId: requestedTutorId },
      });
      const tutorRow = await prisma.tutorProfile.findUnique({
        where: { id: requestedTutorId },
        select: { userId: true },
      });
      if (tutorRow) {
        await notifyUser(
          tutorRow.userId,
          "enquiry",
          "New demo request",
          `A parent requested a demo class with you for ${data.subjects.join(", ")} in ${data.area}.`,
          "/tutor-dashboard"
        );
      }
      void match;
    }

    await notifyAdmins(
      "enquiry",
      "New enquiry received",
      `${user.name} sent an enquiry for class ${data.studentClass} ${data.board} in ${data.area}.`,
      `/admin/enquiries/${enquiry.id}`
    );

    return NextResponse.json({ ok: true, id: enquiry.id }, { status: 201 });
  } catch (error) {
    console.error("Enquiry create error:", error);
    return NextResponse.json({ error: "Could not save the enquiry. Please try again." }, { status: 500 });
  }
}

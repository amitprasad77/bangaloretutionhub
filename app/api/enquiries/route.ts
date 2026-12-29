import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enquirySchema } from "@/lib/validations/flows";
import { notifyAdmins } from "@/lib/notifications";

// Parents do not need an account. Each enquiry stores the parent contact details.
export async function POST(request: Request) {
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
    // Parents have no account. Their contact details go directly on the enquiry.
    const areaRow = await prisma.area.findUnique({ where: { name: data.area } });

    let requestedTutorName: string | null = null;
    let requestedTutorId: string | null = null;
    if (data.requestedTutorId) {
      const tutor = await prisma.tutorProfile.findFirst({
        where: { id: data.requestedTutorId, status: "VERIFIED", isActive: true },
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
        parentName: data.parentName,
        parentPhone: data.parentPhone,
        parentEmail: data.parentEmail,
        studentName: data.studentName,
        class: data.studentClass,
        board: data.board,
        subjects: data.subjects,
        area: data.area,
        areaId: areaRow?.id ?? null,
        preferredDays: data.preferredDays,
        preferredTime: data.preferredTime || null,
        mode: data.mode,
        // No auto-matching. The admin reviews recommendations and assigns tutors.
        status: "open",
        notes: notes || null,
      },
    });

    await notifyAdmins(
      "enquiry",
      "New enquiry received",
      `${data.parentName} (${data.parentPhone}) sent an enquiry for class ${data.studentClass} ${data.board} in ${data.area}.`,
      `/admin/enquiries/${enquiry.id}`
    );

    return NextResponse.json({ ok: true, id: enquiry.id }, { status: 201 });
  } catch (error) {
    console.error("Enquiry create error:", error);
    return NextResponse.json({ error: "Could not save the enquiry. Please try again." }, { status: 500 });
  }
}

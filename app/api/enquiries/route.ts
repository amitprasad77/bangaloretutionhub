import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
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
    // Find or create a parent contact record. This is not a login account.
    let parentUser = await prisma.user.findUnique({
      where: { email: data.parentEmail },
      include: { parentProfile: true },
    });
    let parent = parentUser?.parentProfile ?? null;
    if (parentUser && parentUser.role !== "PARENT") {
      return NextResponse.json(
        { error: "This email belongs to a tutor or admin account. Please use another email." },
        { status: 409 }
      );
    }
    if (!parentUser) {
      const placeholder = await bcrypt.hash(randomUUID(), 10);
      parentUser = await prisma.user.create({
        data: {
          email: data.parentEmail,
          password: placeholder,
          name: data.parentName,
          phone: data.parentPhone,
          role: "PARENT",
          parentProfile: { create: {} },
        },
        include: { parentProfile: true },
      });
      parent = parentUser.parentProfile;
    } else if (!parent) {
      parent = await prisma.parentProfile.create({ data: { userId: parentUser.id } });
    } else {
      await prisma.user.update({
        where: { id: parentUser.id },
        data: { name: data.parentName, phone: data.parentPhone },
      });
    }
    if (!parent) {
      return NextResponse.json({ error: "Could not save the enquiry. Please try again." }, { status: 500 });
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

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { classUpdateSchema, parseDateOnly } from "@/lib/validations/flows";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  if (user.role !== "ADMIN" && user.role !== "TUTOR") {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = classUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check the form." },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const cls = await prisma.class.findUnique({ where: { id: params.id } });
  if (!cls) return NextResponse.json({ error: "Class not found." }, { status: 404 });

  if (user.role === "TUTOR") {
    const tutor = await prisma.tutorProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
    if (!tutor || tutor.id !== cls.tutorId) {
      return NextResponse.json({ error: "Not allowed." }, { status: 403 });
    }
  }

  if (data.action === "complete") {
    if (cls.status === "cancelled") {
      return NextResponse.json({ error: "A cancelled class cannot be completed." }, { status: 400 });
    }
    await prisma.class.update({
      where: { id: cls.id },
      data: {
        status: "completed",
        notes: data.notes || cls.notes,
        topics: data.topics ?? cls.topics,
      },
    });
    return NextResponse.json({ ok: true, status: "completed" });
  }

  if (data.action === "cancel") {
    if (cls.status === "completed") {
      return NextResponse.json({ error: "A completed class cannot be cancelled." }, { status: 400 });
    }
    await prisma.class.update({ where: { id: cls.id }, data: { status: "cancelled" } });
    return NextResponse.json({ ok: true, status: "cancelled" });
  }

  // reschedule
  if (!data.date || !data.startTime || !data.endTime) {
    return NextResponse.json({ error: "Pick a new date, start time and end time." }, { status: 400 });
  }
  if (data.startTime >= data.endTime) {
    return NextResponse.json({ error: "End time must be after start time." }, { status: 400 });
  }
  const date = parseDateOnly(data.date);
  if (!date) return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  if (cls.status === "completed") {
    return NextResponse.json({ error: "A completed class cannot be moved." }, { status: 400 });
  }

  await prisma.class.update({
    where: { id: cls.id },
    data: { date, startTime: data.startTime, endTime: data.endTime, status: "scheduled" },
  });
  return NextResponse.json({ ok: true, status: "scheduled" });
}

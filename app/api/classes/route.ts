import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { classCreateSchema, parseDateOnly } from "@/lib/validations/flows";

const DAY_MS = 86400000;

export async function POST(request: Request) {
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

  const parsed = classCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check the form." },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const startDate = parseDateOnly(data.startDate);
  if (!startDate) return NextResponse.json({ error: "Invalid start date." }, { status: 400 });

  const booking = await prisma.booking.findUnique({ where: { id: data.bookingId } });
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

  if (user.role === "TUTOR") {
    const tutor = await prisma.tutorProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
    if (!tutor || tutor.id !== booking.tutorId) {
      return NextResponse.json({ error: "Not allowed." }, { status: 403 });
    }
  }

  if (data.startTime >= data.endTime) {
    return NextResponse.json({ error: "End time must be after start time." }, { status: 400 });
  }

  const weekdays = new Set(data.weekdays);
  const subject = data.subject || booking.subjects[0] || "Class";

  const existing = await prisma.class.findMany({
    where: { bookingId: booking.id, status: { not: "cancelled" } },
    select: { date: true, startTime: true },
  });
  const taken = new Set(existing.map((c) => `${c.date.toISOString().slice(0, 10)}|${c.startTime}`));

  let created = 0;
  let skipped = 0;
  const maxDays = data.weeks * 7 + 7;
  const rows: {
    bookingId: string;
    studentId: string;
    tutorId: string;
    date: Date;
    startTime: string;
    endTime: string;
    subject: string;
    status: string;
  }[] = [];

  for (let offset = 0; offset <= maxDays && rows.length < data.weeks * weekdays.size; offset++) {
    const day = new Date(startDate.getTime() + offset * DAY_MS);
    if (!weekdays.has(day.getUTCDay())) continue;
    const key = `${day.toISOString().slice(0, 10)}|${data.startTime}`;
    if (taken.has(key)) {
      skipped++;
      continue;
    }
    rows.push({
      bookingId: booking.id,
      studentId: booking.studentId,
      tutorId: booking.tutorId,
      date: day,
      startTime: data.startTime,
      endTime: data.endTime,
      subject,
      status: "scheduled",
    });
  }

  if (rows.length > 0) {
    await prisma.class.createMany({ data: rows });
    created = rows.length;
  }

  return NextResponse.json({ ok: true, created, skipped }, { status: 201 });
}

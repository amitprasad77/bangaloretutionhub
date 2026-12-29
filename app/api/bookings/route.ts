import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { bookingSchema, parseDateOnly } from "@/lib/validations/flows";
import { getPlanPrice } from "@/lib/pricing";
import { notifyAdmins, notifyUser } from "@/lib/notifications";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  if (user.role !== "PARENT") {
    return NextResponse.json({ error: "Only parent accounts can create bookings." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check the form." },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const startDate = parseDateOnly(data.startDate);
  if (!startDate) return NextResponse.json({ error: "Invalid start date." }, { status: 400 });

  const match = await prisma.enquiryTutorMatch.findUnique({
    where: { id: data.matchId },
    include: {
      enquiry: { include: { parent: true } },
      tutor: { include: { user: { select: { name: true } } } },
    },
  });
  if (!match) return NextResponse.json({ error: "Match not found." }, { status: 404 });
  if (!match.enquiry.parent || match.enquiry.parent.userId !== user.id) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  if (match.demoStatus !== "COMPLETED") {
    return NextResponse.json({ error: "Complete the demo class first." }, { status: 400 });
  }
  if (match.confirmed) {
    return NextResponse.json({ error: "This tutor is already confirmed." }, { status: 409 });
  }
  if (!match.enquiry.studentId) {
    return NextResponse.json({ error: "Enquiry has no student." }, { status: 400 });
  }

  const monthlyFee = await getPlanPrice({
    class: match.enquiry.class,
    board: match.enquiry.board,
    plan: data.plan,
    mode: data.mode,
    daysPerWeek: data.daysPerWeek,
    hoursPerClass: data.hoursPerClass,
  });
  if (monthlyFee == null) {
    return NextResponse.json({ error: "No price found for this combination. Pick another option." }, { status: 400 });
  }

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          parentId: match.enquiry.parentId ?? "",
          studentId: match.enquiry.studentId as string,
          tutorId: match.tutorId,
          plan: data.plan,
          subjects: match.enquiry.subjects,
          daysPerWeek: data.daysPerWeek,
          hoursPerClass: data.hoursPerClass,
          monthlyFee,
          startDate,
          status: "active",
          mode: data.mode,
        },
      });

      const now = new Date();
      await tx.payment.create({
        data: {
          bookingId: created.id,
          amount: monthlyFee,
          month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
          status: "pending",
        },
      });

      await tx.enquiryTutorMatch.update({ where: { id: match.id }, data: { confirmed: true } });
      await tx.enquiry.update({ where: { id: match.enquiryId }, data: { status: "closed" } });

      return created;
    });

    await notifyUser(
      match.tutor.userId,
      "booking",
      "New booking confirmed",
      `${user.name} booked ${data.daysPerWeek} classes per week for ${match.enquiry.subjects.join(", ")}.`,
      "/tutor-dashboard"
    );
    await notifyAdmins(
      "booking",
      "New booking created",
      `${user.name} booked ${match.tutor.user.name} (${data.plan}, ${data.daysPerWeek} days/week).`,
      `/admin/bookings/${booking.id}`
    );

    return NextResponse.json({ ok: true, bookingId: booking.id }, { status: 201 });
  } catch (error) {
    console.error("Booking create error:", error);
    return NextResponse.json({ error: "Could not create the booking. Please try again." }, { status: 500 });
  }
}

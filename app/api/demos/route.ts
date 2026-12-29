import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { demoActionSchema, parseDateOnly } from "@/lib/validations/flows";
import { notifyAdmins, notifyUser } from "@/lib/notifications";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = demoActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check the form." },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const match = await prisma.enquiryTutorMatch.findUnique({
    where: { id: data.matchId },
    include: {
      enquiry: { include: { parent: true } },
      tutor: { include: { user: { select: { id: true, name: true } } } },
    },
  });
  if (!match) return NextResponse.json({ error: "Match not found." }, { status: 404 });

  const isParent = user.role === "PARENT" && match.enquiry.parent?.userId === user.id;
  const isTutor = user.role === "TUTOR" && match.tutor.userId === user.id;
  const isAdmin = user.role === "ADMIN";

  try {
    if (data.action === "complete") {
      if (!isTutor && !isAdmin) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
      if (match.demoStatus !== "SCHEDULED") {
        return NextResponse.json({ error: "Only a scheduled demo can be completed." }, { status: 400 });
      }
      await prisma.enquiryTutorMatch.update({
        where: { id: match.id },
        data: { demoStatus: "COMPLETED", demoNotes: data.notes || match.demoNotes },
      });
      await notifyUser(
        match.enquiry.parent?.userId ?? "",
        "demo",
        "Demo class completed",
        `Your demo class with ${match.tutor.user.name} is complete. Confirm the tutor and pick a plan to start classes.`,
        `/parent-dashboard/enquiries/${match.enquiryId}`
      );
      return NextResponse.json({ ok: true, status: "COMPLETED" });
    }

    if (!isParent && !isAdmin) return NextResponse.json({ error: "Not allowed." }, { status: 403 });

    if (data.action === "cancel") {
      if (match.demoStatus === "COMPLETED") {
        return NextResponse.json({ error: "A completed demo cannot be cancelled." }, { status: 400 });
      }
      await prisma.enquiryTutorMatch.update({
        where: { id: match.id },
        data: { demoStatus: "CANCELLED" },
      });
      await notifyUser(
        match.tutor.userId,
        "demo",
        "Demo class cancelled",
        `The demo class on ${match.demoDate ? match.demoDate.toISOString().slice(0, 10) : "the scheduled date"} was cancelled.`,
        "/tutor-dashboard"
      );
      return NextResponse.json({ ok: true, status: "CANCELLED" });
    }

    // schedule or reschedule
    if (!data.date || !data.time) {
      return NextResponse.json({ error: "Pick a date and a time for the demo." }, { status: 400 });
    }
    const demoDate = parseDateOnly(data.date);
    if (!demoDate) return NextResponse.json({ error: "Invalid date." }, { status: 400 });
    if (match.confirmed) {
      return NextResponse.json({ error: "This tutor is already confirmed." }, { status: 400 });
    }

    // First demo is free. A later demo for the same parent is marked as paid.
    let demoPaid = match.demoPaid;
    if (match.demoDate == null) {
      const previous = await prisma.enquiryTutorMatch.count({
        where: {
          id: { not: match.id },
          enquiry: { parentId: match.enquiry.parentId },
          demoDate: { not: null },
          demoStatus: { in: ["SCHEDULED", "COMPLETED"] },
        },
      });
      demoPaid = previous > 0;
    }

    await prisma.enquiryTutorMatch.update({
      where: { id: match.id },
      data: { demoDate, demoTime: data.time, demoStatus: "SCHEDULED", demoPaid },
    });

    await notifyUser(
      match.tutor.userId,
      "demo",
      match.demoStatus === "SCHEDULED" ? "Demo class rescheduled" : "New demo class scheduled",
      `Demo with a parent on ${data.date} at ${data.time} for ${match.enquiry.subjects.join(", ")}.`,
      "/tutor-dashboard"
    );
    await notifyAdmins(
      "demo",
      "Demo class scheduled",
      `${user.name} scheduled a demo with ${match.tutor.user.name} on ${data.date} at ${data.time}.`,
      `/admin/enquiries/${match.enquiryId}`
    );

    return NextResponse.json({ ok: true, status: "SCHEDULED", demoPaid });
  } catch (error) {
    console.error("Demo action error:", error);
    return NextResponse.json({ error: "Could not update the demo. Please try again." }, { status: 500 });
  }
}

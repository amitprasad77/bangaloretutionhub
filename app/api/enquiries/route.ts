import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyNewParentEnquiry } from "@/lib/notify";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      parentName,
      parentPhone,
      parentEmail,
      studentName,
      className,
      board,
      subjects,
      area,
      preferredDays,
      preferredTime,
      mode,
      notes,
    } = body;

    if (!parentName || !parentPhone || !className || !area) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const digits = String(parentPhone).replace(/\D/g, "");
    if (digits.length < 10) {
      return NextResponse.json({ error: "Please enter a valid phone number" }, { status: 400 });
    }

    const enquiry = await prisma.parentEnquiry.create({
      data: {
        parentName: String(parentName).trim(),
        parentPhone: digits,
        parentEmail: parentEmail ? String(parentEmail).trim() : null,
        studentName: studentName ? String(studentName).trim() : null,
        class: String(className),
        board: String(board || "CBSE"),
        subjects: Array.isArray(subjects) ? subjects : [],
        area: String(area),
        preferredDays: Array.isArray(preferredDays) ? preferredDays : [],
        preferredTime: preferredTime ? String(preferredTime) : null,
        mode: mode === "online" ? "online" : "home",
        notes: notes ? String(notes).trim() : null,
        status: "new",
      },
    });

    await notifyNewParentEnquiry({
      parentName: enquiry.parentName,
      parentPhone: enquiry.parentPhone,
      parentEmail: enquiry.parentEmail,
      studentName: enquiry.studentName,
      class: enquiry.class,
      board: enquiry.board,
      subjects: enquiry.subjects,
      area: enquiry.area,
      preferredDays: enquiry.preferredDays,
      preferredTime: enquiry.preferredTime,
      mode: enquiry.mode,
      notes: enquiry.notes,
    });

    return NextResponse.json({ success: true, id: enquiry.id });
  } catch (error) {
    console.error("Parent enquiry error:", error);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}

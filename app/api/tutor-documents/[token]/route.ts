import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const DETAIL_FIELDS = [
  { key: "dateOfBirth", max: 40 },
  { key: "gender", max: 40 },
  { key: "alternatePhone", max: 30 },
  { key: "fullAddress", max: 600 },
  { key: "aadhaarNumber", max: 30 },
  { key: "collegeName", max: 200 },
  { key: "graduationYear", max: 20 },
  { key: "qualificationMarks", max: 200 },
] as const;

export async function PATCH(req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const tutor = await prisma.tutorRegistration.findUnique({
      where: { documentToken: params.token },
      select: { id: true },
    });
    if (!tutor) {
      return NextResponse.json({ error: "This upload link is not valid." }, { status: 404 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const data: Record<string, string | null> = {};
    for (const field of DETAIL_FIELDS) {
      const raw = (body as Record<string, unknown>)[field.key];
      if (raw === undefined) continue;
      if (raw !== null && typeof raw !== "string") {
        return NextResponse.json({ error: `Invalid value for ${field.key}.` }, { status: 400 });
      }
      const value = (raw ?? "").trim();
      if (value.length > field.max) {
        return NextResponse.json({ error: `Value for ${field.key} is too long.` }, { status: 400 });
      }
      data[field.key] = value || null;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No details to save." }, { status: 400 });
    }

    const updated = await prisma.tutorRegistration.update({
      where: { id: tutor.id },
      data,
      select: {
        dateOfBirth: true,
        gender: true,
        alternatePhone: true,
        fullAddress: true,
        aadhaarNumber: true,
        collegeName: true,
        graduationYear: true,
        qualificationMarks: true,
      },
    });

    return NextResponse.json({ success: true, details: updated });
  } catch (error) {
    console.error("Tutor details save error:", error);
    return NextResponse.json({ error: "Failed to save details." }, { status: 500 });
  }
}

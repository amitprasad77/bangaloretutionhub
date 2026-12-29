import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function digits(value: string) {
  return value.replace(/\D/g, "");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const identifier = typeof body?.identifier === "string" ? body.identifier.trim() : "";
    if (!identifier) {
      return NextResponse.json(
        { error: "Enter the email or WhatsApp number you registered with." },
        { status: 400 }
      );
    }

    const phone = digits(identifier);
    const attempts: Record<string, unknown>[] = [];
    if (identifier.includes("@")) {
      attempts.push({ email: { equals: identifier, mode: "insensitive" } });
    }
    if (phone.length >= 10) {
      attempts.push({ whatsappNumber: { endsWith: phone.slice(-10) } });
    }
    if (!attempts.length) {
      return NextResponse.json(
        { error: "Enter a valid email address or 10-digit WhatsApp number." },
        { status: 400 }
      );
    }

    const tutor = await prisma.tutorRegistration.findFirst({
      where: { OR: attempts },
      orderBy: { createdAt: "desc" },
    });

    if (!tutor) {
      return NextResponse.json(
        {
          error:
            "No tutor account found with those details. Please check them or register as a tutor.",
        },
        { status: 404 }
      );
    }

    if (tutor.status === "rejected") {
      return NextResponse.json(
        { error: "This tutor application was not approved. Contact us on WhatsApp for help." },
        { status: 403 }
      );
    }

    const profile = {
      id: tutor.id,
      fullName: tutor.fullName,
      email: tutor.email,
      whatsappNumber: tutor.whatsappNumber,
      teachingExperience: tutor.teachingExperience,
      qualification: tutor.qualification,
      subjects: tutor.subjects,
      boards: tutor.boards,
      preferredAreas: tutor.preferredAreas,
      teachingMode: tutor.teachingMode,
      currentlyWorking: tutor.currentlyWorking,
      availability: tutor.availability,
      status: tutor.status,
      verified: tutor.status === "verified",
      createdAt: tutor.createdAt.toISOString(),
    };

    return NextResponse.json({ success: true, tutor: profile });
  } catch (error) {
    console.error("Tutor login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again shortly." },
      { status: 500 }
    );
  }
}

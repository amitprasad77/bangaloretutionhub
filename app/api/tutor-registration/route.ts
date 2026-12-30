import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { notifyNewTutorRegistration } from "@/lib/notify";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      fullName,
      whatsappNumber,
      email,
      teachingExperience,
      qualification,
      subjects,
      boards,
      preferredAreas,
      teachingMode,
      currentlyWorking,
      currentOccupation,
      availability,
    } = body;

    // Validate required fields
    if (
      !fullName ||
      !whatsappNumber ||
      !preferredAreas ||
      preferredAreas.length === 0 ||
      !["home", "online", "both"].includes(teachingMode)
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const documentToken = randomBytes(24).toString("base64url");

    // Create tutor registration
    const registration = await prisma.tutorRegistration.create({
      data: {
        fullName,
        whatsappNumber,
        email: email || null,
        teachingExperience,
        qualification: currentOccupation || qualification,
        subjects: subjects || [],
        boards: boards || [],
        preferredAreas,
        teachingMode,
        currentlyWorking,
        availability,
        status: "new",
        documentToken,
      },
    });

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin).replace(/\/+$/, "");

    await notifyNewTutorRegistration({
      fullName: fullName,
      whatsappNumber: whatsappNumber,
      email: registration.email,
      teachingExperience: registration.teachingExperience,
      qualification: registration.qualification,
      subjects: registration.subjects,
      boards: registration.boards,
      preferredAreas: registration.preferredAreas,
      teachingMode: registration.teachingMode,
      currentlyWorking: registration.currentlyWorking,
      availability: registration.availability,
      documentsUrl: `${appUrl}/teacher/documents/${documentToken}`,
    });

    return NextResponse.json({ success: true, id: registration.id });
  } catch (error: any) {
    console.error("Tutor registration error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to submit registration" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
    if (!fullName || !whatsappNumber || !preferredAreas || preferredAreas.length === 0) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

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
      },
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

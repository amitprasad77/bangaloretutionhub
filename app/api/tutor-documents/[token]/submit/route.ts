import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyTutorDocumentsSubmitted } from "@/lib/notify";
import { DOCUMENT_KINDS, documentKindLabel } from "@/lib/tutorDocumentKinds";

export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const tutor = await prisma.tutorRegistration.findUnique({
      where: { documentToken: params.token },
      include: { documents: { orderBy: { createdAt: "asc" } } },
    });
    if (!tutor) {
      return NextResponse.json({ error: "This upload link is not valid." }, { status: 404 });
    }

    const missingDocs = DOCUMENT_KINDS.filter(
      (k) => k.required && !tutor.documents.some((d) => d.kind === k.value)
    );
    if (missingDocs.length > 0) {
      return NextResponse.json(
        { error: `Please upload required documents first: ${missingDocs.map((k) => k.label).join(", ")}.` },
        { status: 400 }
      );
    }
    if (!tutor.aadhaarNumber) {
      return NextResponse.json(
        { error: "Please enter your Aadhaar number in the personal details section." },
        { status: 400 }
      );
    }

    const updated = await prisma.tutorRegistration.update({
      where: { id: tutor.id },
      data: { documentsSubmittedAt: new Date() },
      select: { documentsSubmittedAt: true },
    });

    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin).replace(/\/+$/, "");
    await notifyTutorDocumentsSubmitted(
      {
        fullName: tutor.fullName,
        whatsappNumber: tutor.whatsappNumber,
        email: tutor.email,
        dateOfBirth: tutor.dateOfBirth,
        gender: tutor.gender,
        alternatePhone: tutor.alternatePhone,
        fullAddress: tutor.fullAddress,
        aadhaarNumber: tutor.aadhaarNumber,
        collegeName: tutor.collegeName,
        graduationYear: tutor.graduationYear,
        qualificationMarks: tutor.qualificationMarks,
      },
      tutor.documents.map((d) => ({ kindLabel: documentKindLabel(d.kind), fileName: d.fileName })),
      `${appUrl}/admin/tutors`
    );

    return NextResponse.json({ success: true, documentsSubmittedAt: updated.documentsSubmittedAt });
  } catch (error) {
    console.error("Tutor documents submit error:", error);
    return NextResponse.json({ error: "Failed to submit. Please try again." }, { status: 500 });
  }
}

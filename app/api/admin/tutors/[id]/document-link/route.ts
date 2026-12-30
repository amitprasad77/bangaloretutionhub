import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const tutor = await prisma.tutorRegistration.findUnique({
      where: { id: params.id },
      select: { id: true, documentToken: true },
    });
    if (!tutor) {
      return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
    }

    let token = tutor.documentToken;
    if (!token) {
      token = randomBytes(24).toString("base64url");
      await prisma.tutorRegistration.update({
        where: { id: tutor.id },
        data: { documentToken: token },
      });
    }

    return NextResponse.json({ success: true, token, path: `/teacher/documents/${token}` });
  } catch (error) {
    console.error("Document link error:", error);
    return NextResponse.json({ error: "Failed to create upload link" }, { status: 500 });
  }
}

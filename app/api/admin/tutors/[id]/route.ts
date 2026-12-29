import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

const ALLOWED_STATUSES = new Set(["new", "contacted", "verified", "rejected"]);

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const status = typeof body?.status === "string" ? body.status : "";
  if (!ALLOWED_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  try {
    const tutor = await prisma.tutorRegistration.update({
      where: { id: params.id },
      data: { status },
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    });
    return NextResponse.json({ success: true, tutor });
  } catch (error: any) {
    if (error?.code === "P2025") {
      return NextResponse.json({ error: "Tutor not found." }, { status: 404 });
    }
    console.error("Admin tutor update error:", error);
    return NextResponse.json({ error: "Unable to update tutor." }, { status: 500 });
  }
}

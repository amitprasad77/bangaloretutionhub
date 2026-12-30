import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";

const ALLOWED_STATUSES = new Set(["new", "contacted", "demo_scheduled", "converted", "closed"]);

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
    const enquiry = await prisma.parentEnquiry.update({
      where: { id: params.id },
      data: { status },
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    });
    return NextResponse.json({ success: true, enquiry });
  } catch (error: any) {
    if (error?.code === "P2025") {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    console.error("Admin enquiry update error:", error);
    return NextResponse.json({ error: "Unable to update enquiry." }, { status: 500 });
  }
}

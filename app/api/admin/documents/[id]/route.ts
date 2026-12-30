import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/adminAuth";
import { downloadDocumentFile } from "@/lib/storage";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const doc = await prisma.tutorDocument.findUnique({
      where: { id: params.id },
      select: { fileName: true, mimeType: true, storagePath: true },
    });
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const { bytes, contentType } = await downloadDocumentFile(doc.storagePath);
    const safeName = doc.fileName.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 120) || "document";

    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType || contentType,
        "Content-Disposition": `inline; filename="${safeName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Document download error:", error);
    return NextResponse.json({ error: "Failed to load document" }, { status: 500 });
  }
}

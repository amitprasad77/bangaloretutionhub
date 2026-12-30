import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deleteDocumentFile } from "@/lib/storage";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { token: string; docId: string } }
) {
  try {
    const tutor = await prisma.tutorRegistration.findUnique({
      where: { documentToken: params.token },
      select: { id: true },
    });
    if (!tutor) {
      return NextResponse.json({ error: "This upload link is not valid." }, { status: 404 });
    }

    const doc = await prisma.tutorDocument.findFirst({
      where: { id: params.docId, tutorId: tutor.id },
      select: { id: true, storagePath: true },
    });
    if (!doc) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    await deleteDocumentFile(doc.storagePath);
    await prisma.tutorDocument.delete({ where: { id: doc.id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Tutor document delete error:", error);
    return NextResponse.json({ error: "Failed to remove document." }, { status: 500 });
  }
}

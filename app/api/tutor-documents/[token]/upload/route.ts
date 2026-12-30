import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_DOCUMENT_TYPES,
  MAX_DOCUMENT_BYTES,
  deleteDocumentFile,
  uploadDocumentFile,
} from "@/lib/storage";
import { isDocumentKind } from "@/lib/tutorDocumentKinds";

export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  let uploadedPath: string | null = null;
  try {
    const tutor = await prisma.tutorRegistration.findUnique({
      where: { documentToken: params.token },
      select: { id: true },
    });
    if (!tutor) {
      return NextResponse.json({ error: "This upload link is not valid." }, { status: 404 });
    }

    const form = await req.formData();
    const kind = String(form.get("kind") || "");
    const file = form.get("file");

    if (!isDocumentKind(kind)) {
      return NextResponse.json({ error: "Unknown document type." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
    }
    if (!ALLOWED_DOCUMENT_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Please upload a PDF, JPG, PNG or WebP file." },
        { status: 400 }
      );
    }
    if (file.size <= 0) {
      return NextResponse.json({ error: "The selected file is empty." }, { status: 400 });
    }
    if (file.size > MAX_DOCUMENT_BYTES) {
      return NextResponse.json(
        { error: "Each file must be 4 MB or smaller." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "file";
    const storagePath = `tutors/${tutor.id}/${kind}/${Date.now()}-${randomBytes(4).toString("hex")}-${safeName}`;

    await uploadDocumentFile(storagePath, bytes, file.type);
    uploadedPath = storagePath;

    const doc = await prisma.tutorDocument.create({
      data: {
        tutorId: tutor.id,
        kind,
        fileName: file.name.slice(0, 120),
        mimeType: file.type,
        size: file.size,
        storagePath,
      },
      select: { id: true, kind: true, fileName: true, mimeType: true, size: true, createdAt: true },
    });
    uploadedPath = null;

    return NextResponse.json({ success: true, document: doc });
  } catch (error) {
    if (uploadedPath) {
      await deleteDocumentFile(uploadedPath);
    }
    console.error("Tutor document upload error:", error);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}

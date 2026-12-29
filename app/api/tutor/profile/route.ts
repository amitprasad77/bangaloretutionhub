import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { tutorProfileSchema } from "@/lib/validations/flows";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  if (user.role !== "TUTOR") {
    return NextResponse.json({ error: "Tutor accounts only." }, { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data." }, { status: 400 });
  }

  const parsed = tutorProfileSchema.safeParse({
    name: form.get("name") ?? "",
    bio: form.get("bio") ?? "",
    qualification: form.get("qualification") ?? "",
    experience: form.get("experience") ?? "0",
    teachingMode: form.get("teachingMode") ?? "home",
    serviceRadius: form.get("serviceRadius") ?? "10",
    availability: form.get("availability") ?? "",
    dateOfBirth: form.get("dateOfBirth") ?? "",
    isWorking: form.get("isWorking") ?? "false",
    companyName: form.get("companyName") ?? "",
    address: form.get("address") ?? "",
    altPhone: form.get("altPhone") ?? "",
    altEmail: form.get("altEmail") ?? "",
    subjects: form.getAll("subjects").map(String),
    boards: form.getAll("boards").map(String),
    areas: form.getAll("areas").map(String),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check the form." },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const profile = await prisma.tutorProfile.findUnique({ where: { userId: user.id } });
  if (!profile) return NextResponse.json({ error: "Tutor profile not found." }, { status: 404 });

  let profileImage: string | null | undefined;
  const file = form.get("image");
  if (file && typeof file !== "string" && file.size > 0) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) {
      return NextResponse.json({ error: "Image must be PNG, JPG or WebP." }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "Image must be 2 MB or less." }, { status: 400 });
    }
    const path = `tutors/${user.id}-${Date.now()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabaseAdmin.storage
      .from("avatars")
      .upload(path, buffer, { contentType: file.type, upsert: true });
    if (uploadError) {
      console.error("Image upload error:", uploadError.message);
      return NextResponse.json({ error: "Could not upload the image. Please try again." }, { status: 500 });
    }
    profileImage = supabaseAdmin.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  }

  try {
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { name: data.name } }),
      prisma.tutorProfile.update({
        where: { id: profile.id },
        data: {
          bio: data.bio || null,
          qualification: data.qualification || null,
          experience: data.experience,
          teachingMode: data.teachingMode,
          serviceRadius: data.serviceRadius,
          availability: data.availability || null,
          dateOfBirth: data.dateOfBirth ? new Date(`${data.dateOfBirth}T00:00:00.000Z`) : null,
          isWorking: data.isWorking,
          companyName: data.isWorking ? data.companyName || null : null,
          address: data.address || null,
          altPhone: data.altPhone || null,
          altEmail: data.altEmail || null,
          subjects: data.subjects,
          boards: data.boards,
          areas: data.areas,
          ...(profileImage ? { profileImage } : {}),
        },
      }),
    ]);

    return NextResponse.json({ ok: true, profileImage: profileImage ?? profile.profileImage });
  } catch (error) {
    console.error("Tutor profile update error:", error);
    return NextResponse.json({ error: "Could not save the profile. Please try again." }, { status: 500 });
  }
}

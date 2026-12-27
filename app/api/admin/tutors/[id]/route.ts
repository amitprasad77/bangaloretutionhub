import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { logAdminAction, notifyUser } from "@/lib/notifications";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Admin only." }, { status: 403 });

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (body.status !== "VERIFIED" && body.status !== "REJECTED") {
    return NextResponse.json({ error: "Status must be VERIFIED or REJECTED." }, { status: 400 });
  }

  const tutor = await prisma.tutorProfile.findUnique({ where: { id: params.id } });
  if (!tutor) return NextResponse.json({ error: "Tutor not found." }, { status: 404 });

  await prisma.tutorProfile.update({
    where: { id: tutor.id },
    data: { status: body.status, backgroundVerified: body.status === "VERIFIED" },
  });
  await notifyUser(
    tutor.userId,
    "profile",
    body.status === "VERIFIED" ? "Your tutor profile is verified" : "Your tutor profile was rejected",
    body.status === "VERIFIED"
      ? "Parents can now find your profile and send demo requests."
      : "Please update your profile details and contact support.",
    "/tutor-dashboard/profile"
  );
  await logAdminAction(user.id, body.status === "VERIFIED" ? "verified_tutor" : "rejected_tutor", "tutor", tutor.id);

  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { logAdminAction, notifyUser } from "@/lib/notifications";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Admin only." }, { status: 403 });

  let body: { status?: string; isActive?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const hasStatus = body.status !== undefined;
  const hasActive = typeof body.isActive === "boolean";
  if (!hasStatus && !hasActive) {
    return NextResponse.json({ error: "Send a status or isActive value." }, { status: 400 });
  }
  if (hasStatus && body.status !== "VERIFIED" && body.status !== "REJECTED") {
    return NextResponse.json({ error: "Status must be VERIFIED or REJECTED." }, { status: 400 });
  }

  const tutor = await prisma.tutorProfile.findUnique({ where: { id: params.id } });
  if (!tutor) return NextResponse.json({ error: "Tutor not found." }, { status: 404 });

  const status = hasStatus ? (body.status as "VERIFIED" | "REJECTED") : undefined;
  await prisma.tutorProfile.update({
    where: { id: tutor.id },
    data: {
      ...(status ? { status, backgroundVerified: status === "VERIFIED" } : {}),
      ...(hasActive ? { isActive: body.isActive } : {}),
    },
  });
  if (status) {
    await notifyUser(
      tutor.userId,
      "profile",
      status === "VERIFIED" ? "Your tutor profile is verified" : "Your tutor profile was rejected",
      status === "VERIFIED"
        ? "Parents can now find your profile and send demo requests."
        : "Please update your profile details and contact support.",
      "/tutor-dashboard/profile"
    );
    await logAdminAction(user.id, status === "VERIFIED" ? "verified_tutor" : "rejected_tutor", "tutor", tutor.id);
  }
  if (hasActive) {
    await logAdminAction(user.id, body.isActive ? "activated_tutor" : "deactivated_tutor", "tutor", tutor.id);
  }

  return NextResponse.json({ ok: true });
}

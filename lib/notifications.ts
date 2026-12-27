import { prisma } from "@/lib/prisma";

export async function notifyUser(
  userId: string,
  type: string,
  title: string,
  message: string,
  link?: string
) {
  try {
    await prisma.notification.create({ data: { userId, type, title, message, link } });
  } catch (error) {
    console.error("Notification error:", error);
  }
}

export async function notifyAdmins(type: string, title: string, message: string, link?: string) {
  try {
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true } });
    for (const admin of admins) {
      await prisma.notification.create({
        data: { userId: admin.id, type, title, message, link },
      });
    }
  } catch (error) {
    console.error("Admin notification error:", error);
  }
}

export async function logAdminAction(
  adminId: string,
  action: string,
  entityType: string,
  entityId: string,
  details?: Record<string, unknown>
) {
  try {
    await prisma.adminLog.create({
      data: {
        adminId,
        action,
        entityType,
        entityId,
        details: details ? JSON.stringify(details) : null,
      },
    });
  } catch (error) {
    console.error("Admin log error:", error);
  }
}

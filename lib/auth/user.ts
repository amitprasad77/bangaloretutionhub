import { createServerSupabaseClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export type AppUser = {
  id: string;
  authId: string;
  email: string;
  name: string;
  phone: string | null;
  role: "PARENT" | "TUTOR" | "ADMIN";
};

/**
 * Returns the signed-in user from the database, or null when there is no session.
 */
export async function getSessionUser(): Promise<AppUser | null> {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) return null;

    const dbUser = await prisma.user.findUnique({ where: { email: user.email } });
    if (!dbUser) return null;

    return {
      id: dbUser.id,
      authId: user.id,
      email: dbUser.email,
      name: dbUser.name,
      phone: dbUser.phone,
      role: dbUser.role,
    };
  } catch {
    return null;
  }
}

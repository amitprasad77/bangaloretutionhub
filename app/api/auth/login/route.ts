import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations/auth";
import { dashboardPath } from "@/lib/utils";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check your details." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;
  const supabase = createRouteHandlerClient({ cookies });
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.session) {
    return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
  }

  const dbUser = await prisma.user.findUnique({ where: { email } });
  const role = dbUser?.role ?? (data.session.user.app_metadata?.role as string) ?? "TUTOR";
  if (role !== "TUTOR" && role !== "ADMIN") {
    return NextResponse.json(
      { error: "Only tutor and admin accounts can log in. Parents do not need an account." },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true, redirect: dashboardPath(role) });
}

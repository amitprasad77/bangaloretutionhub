import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { signupSchema } from "@/lib/validations/auth";
import { dashboardPath } from "@/lib/utils";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check your details." },
      { status: 400 }
    );
  }

  const { name, email, phone, password, role } = parsed.data;

  let existing;
  try {
    existing = await prisma.user.findUnique({ where: { email } });
  } catch (error) {
    console.error("Signup DB error:", error);
    const detail = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Database error: ${detail}` },
      { status: 500 }
    );
  }
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists. Please log in." },
      { status: 409 }
    );
  }

  // 1. Create the Supabase Auth user (email confirmed so login works right away).
  let created, authError;
  try {
    const result = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role },
      user_metadata: { name, phone },
    });
    created = result.data;
    authError = result.error;
  } catch (error) {
    console.error("Signup auth error:", error);
    const detail = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Auth error: ${detail}` },
      { status: 500 }
    );
  }

  if (authError || !created.user) {
    const message = authError?.message?.includes("already")
      ? "An account with this email already exists. Please log in."
      : authError?.message ?? "Could not create the account. Please try again.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  // 2. Create the app user row plus the role profile.
  try {
    // Supabase Auth holds the real credential. This hash only fills the required column.
    const placeholder = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        email,
        password: placeholder,
        name,
        phone,
        role,
        ...(role === "TUTOR"
          ? { tutorProfile: { create: {} } }
          : { parentProfile: { create: {} } }),
      },
    });
  } catch (error) {
    await supabaseAdmin.auth.admin.deleteUser(created.user.id).catch(() => null);
    console.error("Signup profile error:", error);
    return NextResponse.json({ error: "Could not save your profile. Please try again." }, { status: 500 });
  }

  // 3. Start a session so the user is logged in after signup.
  const supabase = createRouteHandlerClient({ cookies });
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
    return NextResponse.json(
      { ok: true, redirect: "/login", message: "Account created. Please log in." },
      { status: 201 }
    );
  }

  return NextResponse.json({ ok: true, redirect: dashboardPath(role) }, { status: 201 });
}

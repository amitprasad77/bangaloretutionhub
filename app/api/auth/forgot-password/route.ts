import { NextResponse } from "next/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { forgotPasswordSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter a valid email." },
      { status: 400 }
    );
  }

  const supabase = createRouteHandlerClient({ cookies });
  const origin = request.headers.get("origin") ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/reset-password`,
  });

  if (error) {
    console.error("Password reset error:", error.message);
    if (error.message.toLowerCase().includes("invalid")) {
      return NextResponse.json(
        { error: "This email address cannot get mail. Use a real inbox, or set up custom email in Supabase." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Could not send the reset email now. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  // Same answer for known and unknown emails, so we do not leak which emails exist.
  return NextResponse.json({
    ok: true,
    message: "If this email is registered, a reset link is on the way. Check your inbox and spam folder.",
  });
}

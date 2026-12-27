import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs";
import { NextResponse, type NextRequest } from "next/server";

const roleRules = [
  { prefix: "/parent-dashboard", role: "PARENT" },
  { prefix: "/tutor-dashboard", role: "TUTOR" },
  { prefix: "/admin", role: "ADMIN" },
];

function dashboardPath(role: string): string {
  if (role === "ADMIN") return "/admin";
  if (role === "TUTOR") return "/tutor-dashboard";
  return "/parent-dashboard";
}

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const path = req.nextUrl.pathname;
  const rule = roleRules.find((r) => path === r.prefix || path.startsWith(`${r.prefix}/`));
  if (!rule) return res;

  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  const role = (session.user.app_metadata?.role as string) ?? "PARENT";
  if (role !== rule.role) {
    const url = req.nextUrl.clone();
    url.pathname = dashboardPath(role);
    url.search = "";
    return NextResponse.redirect(url);
  }

  return res;
}

export const config = {
  matcher: ["/parent-dashboard/:path*", "/tutor-dashboard/:path*", "/admin/:path*"],
};

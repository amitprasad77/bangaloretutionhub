import type { Metadata } from "next";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Sign up | Bangalore Tuition Hub",
};

export default function SignupPage({
  searchParams,
}: {
  searchParams: { role?: string };
}) {
  const defaultRole = searchParams.role?.toLowerCase() === "tutor" ? "TUTOR" : "PARENT";
  return <SignupForm defaultRole={defaultRole} />;
}

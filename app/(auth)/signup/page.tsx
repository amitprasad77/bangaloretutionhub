import type { Metadata } from "next";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Become a Tutor | Bangalore Tuition Hub",
};

export default function SignupPage() {
  return <SignupForm defaultRole="TUTOR" />;
}

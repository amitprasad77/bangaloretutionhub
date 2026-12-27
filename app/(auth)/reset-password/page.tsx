import type { Metadata } from "next";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password | Bangalore Tuition Hub",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}

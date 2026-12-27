import { Suspense } from "react";
import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";
import { PageLoader } from "@/components/ui/Spinner";

export const metadata: Metadata = {
  title: "Log in | Bangalore Tuition Hub",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading login..." />}>
      <LoginForm />
    </Suspense>
  );
}

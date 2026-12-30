import type { Metadata } from "next";
import TutorLoginForm from "./TutorLoginForm";

export const metadata: Metadata = {
  title: "Tutor Login | Bangalore Tuition Hub",
  description:
    "Sign in to your Bangalore Tuition Hub tutor account with your registered email or WhatsApp number.",
  robots: { index: false, follow: true },
};

export default function TutorLoginPage() {
  return <TutorLoginForm />;
}

import type { Metadata } from "next";
import Header from "@/components/clone/Header";
import Footer from "@/components/clone/Footer";
import TutorLoginForm from "./TutorLoginForm";

export const metadata: Metadata = {
  title: "Tutor Login | Bangalore Tuition Hub",
  description:
    "Sign in to your Bangalore Tuition Hub tutor account with your registered email or WhatsApp number.",
};

export default function TutorLoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <TutorLoginForm />
      <Footer />
    </div>
  );
}

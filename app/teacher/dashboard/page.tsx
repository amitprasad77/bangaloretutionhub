import type { Metadata } from "next";
import Header from "@/components/clone/Header";
import Footer from "@/components/clone/Footer";
import { TutorDashboardView } from "../login/TutorLoginForm";

export const metadata: Metadata = {
  title: "Tutor Dashboard | Bangalore Tuition Hub",
  description: "View your tutor verification status and teaching profile.",
  robots: { index: false, follow: true },
};

export default function TutorDashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <TutorDashboardView />
      <Footer />
    </div>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/clone/Header";
import Footer from "@/components/clone/Footer";
import ParentEnquiryForm from "@/components/clone/ParentEnquiryForm";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Request a Home Tutor in Bangalore | Parent Enquiry",
  description:
    "Tell us your child's class, board, subjects and locality, and Bangalore Tuition Hub will shortlist home or online tutors and arrange a demo class.",
  path: "/parent-enquiry",
});

export default function ParentEnquiryPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#eff6ff,transparent_50%),linear-gradient(to_bottom,#f8fafc,#f1f5f9)] font-sans text-slate-900 dark:bg-none dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <main>
        <Suspense>
          <ParentEnquiryForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

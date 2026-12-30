import Link from "next/link";
import Header from "@/components/clone/Header";
import Footer from "@/components/clone/Footer";

export const metadata = {
  title: "Thank You | Bangalore Tuition Hub",
  description: "Your enquiry has been received. Our team will contact you shortly.",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Header />
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Thank you!</h1>
        <p className="mt-3 text-lg text-slate-600 dark:text-slate-300">
          We have received your enquiry. Our team will contact you within 24 hours on phone or WhatsApp to arrange your free demo class.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-700">
            Back to home
          </Link>
          <a href="tel:+917525864470" className="rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:text-slate-200">
            Call +91 75258 64470 / +91 62011 67558
          </a>
        </div>
      </main>
      <Footer />
    </div>
  );
}

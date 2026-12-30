import Link from "next/link";
import { CheckCircle } from "lucide-react";

export const metadata = {
  title: "Thank You for Registering | Bangalore Tuition Hub",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="max-w-md text-center">
        <CheckCircle className="mx-auto mb-6 h-16 w-16 text-green-600" />
        <h1 className="mb-4 text-3xl font-bold text-slate-900">
          Thank you for registering!
        </h1>
        <p className="mb-6 text-lg text-slate-600">
          We've received your registration. Our team will review your details and contact you
          within 24 hours on WhatsApp.
        </p>
        <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
          <p className="mb-2 font-semibold">What happens next?</p>
          <ul className="space-y-1 text-left">
            <li>• We'll verify your details</li>
            <li>• Match you with families in your area</li>
            <li>• Help you schedule demo classes</li>
            <li>• Guide you through the onboarding process</li>
          </ul>
        </div>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

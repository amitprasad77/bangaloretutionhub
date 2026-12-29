import Link from "next/link";
import { Phone, Mail, MessageCircle, ArrowRight } from "lucide-react";

export default function Consultation() {
  return (
    <section className="relative z-10 -mt-8 md:-mt-10">
      <div className="container-custom">
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-xl shadow-primary-900/10 ring-1 ring-primary-100 md:grid-cols-12">
          <div className="bg-gradient-to-br from-primary-700 to-primary-900 p-8 text-white md:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-accent-300">Talk to us</p>
            <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">Bangalore Parent Consultation</h2>
            <p className="mt-3 text-sm text-primary-100">
              Get in touch with our curriculum coordinator to discuss syllabus tracking,
              tutor preferences, and timings.
            </p>
          </div>

          <div className="grid gap-4 p-8 sm:grid-cols-2 md:col-span-7 md:items-center">
            <a
              href="tel:+916201167558"
              className="flex items-start gap-3 rounded-2xl border border-primary-100 p-4 transition hover:border-primary-300 hover:bg-primary-50"
            >
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <Phone className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Call / WhatsApp
                </span>
                <span className="block font-bold text-primary-950">+91 62011 67558</span>
                <span className="block font-bold text-primary-950">+91 75258 64470</span>
              </span>
            </a>

            <div className="flex items-start gap-3 rounded-2xl border border-primary-100 p-4">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <Mail className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Email Address
                </span>
                <span className="block break-all font-bold text-primary-950">
                  bangaloretuitionhub@gmail.com
                </span>
              </span>
            </div>

            <Link
              href="/enquiry"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-accent-500 px-6 py-4 font-bold text-primary-950 transition hover:bg-accent-400 sm:col-span-2"
            >
              <MessageCircle className="h-5 w-5" />
              Enquire Now
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

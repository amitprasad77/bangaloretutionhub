"use client";

import { useState } from "react";
import { ChevronDown, Phone } from "lucide-react";
import type { FaqItem } from "@/lib/types";

export default function FAQ({ faqs }: { faqs: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 bg-white py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Questions</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-2xl border transition ${
                  isOpen ? "border-primary-300 bg-primary-50/50" : "border-slate-200 bg-white"
                }`}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="font-bold text-primary-950">{faq.question}</span>
                  <span
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition ${
                      isOpen ? "rotate-180 bg-primary-600 text-white" : "bg-slate-100 text-primary-700"
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm leading-relaxed text-slate-700">{faq.answer}</div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <p className="mb-4 text-slate-600">Still have questions?</p>
          <a
            href="tel:+918904457689"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-900 px-7 py-3.5 font-bold text-white transition hover:bg-primary-800"
          >
            <Phone className="h-5 w-5 text-accent-400" />
            Call Us: +91 89044 57689
          </a>
        </div>
      </div>
    </section>
  );
}

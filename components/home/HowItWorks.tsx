const steps = [
  { n: "01", title: "Choose Your Plan", text: "Select the plan that best suits your goals, style, and schedule." },
  { n: "02", title: "Get Matched With the Right Tutor", text: "We match a tutor based on your grade, board, and learning needs." },
  { n: "03", title: "Start Personalized Learning", text: "Begin 1-on-1 classes with a customized study approach." },
  { n: "04", title: "Weekly Progress Tracking", text: "Weekly tests and homework reviews ensure steady improvement." },
  { n: "05", title: "Monthly Parent Review", text: "Receive regular progress reports to stay informed of growth." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-white py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">How it works</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            A Simple Learning Journey
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            A simple and structured learning journey designed to ensure consistent academic growth
            and personalized guidance.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="group relative rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:-translate-y-1 hover:border-primary-300 hover:bg-white hover:shadow-xl hover:shadow-primary-900/10"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary-600 text-base font-extrabold text-white group-hover:bg-primary-700">
                {i + 1}
              </span>
              <h3 className="mt-4 text-base font-bold text-primary-950">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

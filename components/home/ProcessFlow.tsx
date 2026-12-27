const steps = [
  { n: 1, title: "Submit Requirement", text: "Share your child's class, board, subjects, location, and budget with us." },
  { n: 2, title: "Tutor Shortlisting", text: "Our team selects the most suitable and experienced tutors for your requirements." },
  { n: 3, title: "Demo Class", text: "Evaluate the teacher's style and chemistry with a free, no-obligation demo class." },
  { n: 4, title: "Start Learning", text: "Begin classes at home or online with scheduled progress reviews." },
];

export default function ProcessFlow() {
  return (
    <section className="bg-white py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Process Flow</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            How Our Tutor Matching Process Works
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Four simple steps to match your child with their perfect private home tutor.
          </p>
        </div>

        <div className="relative grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="absolute left-0 right-0 top-7 hidden h-0.5 bg-gradient-to-r from-primary-200 via-primary-400 to-accent-400 md:block" />
          {steps.map((s) => (
            <div key={s.n} className="relative">
              <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-900 text-xl font-extrabold text-accent-400 shadow-lg shadow-primary-900/20 ring-4 ring-white">
                {s.n}
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-primary-950">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

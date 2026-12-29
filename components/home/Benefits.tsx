import {
  ShieldCheck, UserCheck, MonitorSmartphone, ClipboardCheck, Clock, BookOpen,
  Wallet, PlayCircle, TrendingUp, Award, CalendarCheck, Headset,
} from "lucide-react";

const benefits = [
  { icon: ShieldCheck, title: "Verified & Experienced Tutors", text: "All our tutors undergo strict background checks and academic evaluations." },
  { icon: UserCheck, title: "One-to-One Personalized Classes", text: "Customized attention mapping to your child's learning pace." },
  { icon: MonitorSmartphone, title: "Home & Online Tuition Available", text: "Flexible modes—learn offline at home or online via live interactive classes." },
  { icon: ClipboardCheck, title: "Bi-Weekly Tests & Tracking", text: "Bi-weekly academic tests, progress reviews, and parent updates for close performance monitoring." },
  { icon: Clock, title: "Flexible Timings", text: "Sessions scheduled around your child's school and daily routine." },
  { icon: BookOpen, title: "Tutors for All Major Boards", text: "Expert syllabus mapping for CBSE, ICSE, IGCSE, IB, and State Board." },
  { icon: Wallet, title: "Affordable Fee Structure", text: "High-quality academic support customized to fit family budgets." },
  { icon: PlayCircle, title: "Free Demo Class Available", text: "Book a trial class with no commitment to test compatibility." },
  { icon: TrendingUp, title: "Fast Learning Progress", text: "Concept clarity, regular practice, and doubt-solving for steady improvement." },
  { icon: Award, title: "Expert Subject Teachers", text: "Qualified and experienced teachers specialized in their subjects." },
  { icon: CalendarCheck, title: "Regular Attendance & Updates", text: "Daily attendance tracking and regular updates shared with parents." },
  { icon: Headset, title: "Parent Support & Guidance", text: "Dedicated support to help parents stay informed and involved." },
];

export default function Benefits() {
  return (
    <section id="benefits" className="scroll-mt-24 bg-slate-50 py-16 md:py-20">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">Core Benefits</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-primary-950 md:text-4xl">
            Why Parents Prefer Bangalore Tuition Hub
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            We stand apart through our student-first philosophy, matching children with vetted
            subject-matter experts who act as academic mentors.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-primary-300 hover:shadow-lg hover:shadow-primary-900/5"
              >
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-bold text-primary-950">{b.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{b.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

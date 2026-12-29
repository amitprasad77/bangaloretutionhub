import Link from "next/link";
import { UserCheck, GraduationCap, MonitorSmartphone, BookOpenCheck, Headset, ArrowRight } from "lucide-react";

const items = [
  {
    icon: UserCheck,
    title: "Personalised Home Tutoring",
    text: "One student, one tutor. Lessons follow your child's school syllabus and pace, and you can ask for a tutor who speaks a particular language, has a certain teaching style, or is male or female.",
  },
  {
    icon: GraduationCap,
    title: "Experienced Subject Tutors",
    text: "Choose the experience level through the plan: 0–2 years (Foundation), 2–5 years (Advance Growth) or 5–12 years (Elite Mentor). Tutors are background-verified and sign a tutor agreement before teaching.",
  },
  {
    icon: MonitorSmartphone,
    title: "Online and Offline Tuition",
    text: "Classes at your home, or live one-to-one online tuition with a tutor from the same panel, at about 30% lower fees.",
  },
  {
    icon: BookOpenCheck,
    title: "Class-wise and Subject-wise Tuition",
    text: "Classes 1 to 12 and degree courses, including Class 10 and Class 12 board years, and Maths, Physics, Chemistry, Biology and English tutors.",
  },
  {
    icon: Headset,
    title: "Parent and Student Support",
    text: "The Parents Portal logs every class and the topics covered, tests are set according to your plan, and our team arranges a replacement tutor if the first one isn't the right fit.",
  },
];

export default function Overview() {
  return (
    <section id="about" className="scroll-mt-24 bg-primary-950 py-16 text-white md:py-20">
      <div className="container-custom">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-widest text-accent-400">Overview</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
              Best Home Tuition Services in Bangalore
            </h2>
            <p className="mt-5 text-primary-100">
              Bangalore Tuition Hub provides personalised home tuition in Bangalore for students from
              Class 1 to 12 and degree courses. We match each student with an experienced private
              tutor for one-to-one classes at home or online, across CBSE, ICSE, IGCSE, IB and the
              Karnataka State Board, in areas including Whitefield, Marathahalli, Bellandur,
              Sarjapur Road, HSR Layout, Indiranagar, Koramangala, Jayanagar and Electronic City.
            </p>
            <p className="mt-4 text-primary-200">
              Parents share the class, board, subjects, locality and preferred timings. We shortlist
              suitable tutors, send their profiles, and arrange a demo class before regular classes
              begin.
            </p>
            <Link
              href="#subjects"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-accent-500 px-5 py-3 font-bold text-primary-950 transition hover:bg-accent-400"
            >
              Explore Our Tuition Pages <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {items.map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`rounded-2xl border border-white/10 bg-white/5 p-6 ${
                    i === items.length - 1 ? "sm:col-span-2" : ""
                  }`}
                >
                  <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent-500 text-primary-950">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm text-primary-200">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import type { TutorCardData } from "@/lib/tutors";

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-dashed border-slate-200 py-2 text-sm last:border-b-0">
      <span className="flex-shrink-0 text-slate-500">{label}</span>
      <span className="text-right font-semibold text-slate-900">{value}</span>
    </div>
  );
}

export default function TutorCard({ tutor }: { tutor: TutorCardData }) {
  const nearArea = tutor.areas[0] ?? "Bangalore";
  const mainSubjects = tutor.subjects.slice(0, 2);
  const extraSubjects = tutor.subjects.length - mainSubjects.length;
  const demoHref = `/enquiry?tutorId=${tutor.id}&tutor=${encodeURIComponent(tutor.name)}`;

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      {/* Card header strip, like an ID badge */}
      <div className="relative bg-gradient-to-r from-primary-700 to-primary-500 px-4 pb-10 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-white/90">
            Bangalore Tuition Hub
          </span>
          <span className="rounded-md bg-accent-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-primary-950">
            Tutor
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4">
        <div className="-mt-9 flex items-end justify-between">
          <div className="relative">
            {tutor.profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tutor.profileImage}
                alt={tutor.name}
                className="h-20 w-20 rounded-xl border-4 border-white bg-white object-cover shadow"
              />
            ) : (
              <span className="flex h-20 w-20 items-center justify-center rounded-xl border-4 border-white bg-primary-100 text-lg font-bold text-primary-700 shadow">
                {initials(tutor.name)}
              </span>
            )}
          </div>
          {tutor.verified && (
            <span className="-rotate-6 rounded-md border-2 border-emerald-600 bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">
              Verified
            </span>
          )}
        </div>

        <p className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          ✓ Teaches {tutor.subjects[0] ?? "tuition"} near {nearArea}
        </p>

        <h3 className="mt-2 text-lg font-extrabold leading-snug text-slate-900">
          <Link href={`/tutors/${tutor.id}`} className="hover:text-primary-700">
            {tutor.name}
          </Link>
        </h3>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {mainSubjects.map((s) => (
            <span key={s} className="rounded-full bg-primary-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              {s}
            </span>
          ))}
          {extraSubjects > 0 && (
            <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-500">
              +{extraSubjects} more
            </span>
          )}
        </div>

        <div className="mt-3">
          <Row label="Area" value={tutor.areas.slice(0, 2).join(", ") || "Bangalore"} />
          <Row label="Experience" value={`${tutor.experience}+ years`} />
          <Row label="Teaches" value={tutor.mode} />
          <Row label="Studied" value={tutor.qualification ?? "Qualified tutor"} />
          {tutor.distance != null && <Row label="Distance" value={`About ${tutor.distance} km`} />}
        </div>

        {tutor.bio && (
          <p className="mt-3 line-clamp-2 text-sm italic text-slate-600">{tutor.bio}</p>
        )}

        {/* Decorative barcode */}
        <div
          aria-hidden
          className="mx-auto mt-4 h-7 w-40 opacity-70"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #1e293b 0 2px, transparent 2px 4px, #1e293b 4px 5px, transparent 5px 8px, #1e293b 8px 11px, transparent 11px 13px)",
          }}
        />

        <div className="mt-auto space-y-2 pt-3">
          <Link
            href={demoHref}
            className="block w-full rounded-lg bg-primary-600 px-4 py-2.5 text-center text-sm font-bold text-white transition hover:bg-primary-700"
          >
            Ask for a demo
          </Link>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/tutors/${tutor.id}`}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
            >
              View profile
            </Link>
            <Link
              href={demoHref}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
            >
              Pay for demo
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

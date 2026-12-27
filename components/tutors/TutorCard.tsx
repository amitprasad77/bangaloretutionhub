import Link from "next/link";
import { BadgeCheck, GraduationCap, MapPin, Star, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import type { TutorCardData } from "@/lib/tutors";
import { BOARD_LABELS } from "@/lib/tutors";

function initials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function TutorCard({ tutor }: { tutor: TutorCardData }) {
  return (
    <Card className="flex h-full flex-col transition hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          {tutor.profileImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={tutor.profileImage}
              alt={tutor.name}
              className="h-14 w-14 flex-shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-base font-bold text-primary-700">
              {initials(tutor.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-base font-bold text-slate-900">
                <Link href={`/tutors/${tutor.id}`} className="hover:text-primary-700">
                  {tutor.name}
                </Link>
              </h3>
              {tutor.verified && (
                <BadgeCheck className="h-4 w-4 flex-shrink-0 text-emerald-600" aria-label="Verified tutor" />
              )}
            </div>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
              <GraduationCap className="h-3.5 w-3.5" />
              {tutor.qualification ?? "Qualified tutor"}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {tutor.rating.toFixed(1)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {tutor.experience} yrs exp
              </span>
              <span>{tutor.mode}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {tutor.subjects.slice(0, 4).map((s) => (
            <span
              key={s}
              className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="mt-3 space-y-1 text-xs text-slate-600">
          <p className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary-500" />
            <span>
              {tutor.areas.slice(0, 3).join(", ")}
              {tutor.areas.length > 3 ? ` +${tutor.areas.length - 3} more` : ""}
            </span>
          </p>
          <p>Boards: {tutor.boards.map((b) => BOARD_LABELS[b] ?? b).join(" / ")}</p>
          {tutor.distance != null && (
            <p className="font-medium text-primary-700">About {tutor.distance} km from the selected area</p>
          )}
        </div>

        <div className="mt-5 flex gap-2 pt-2">
          <ButtonLink href={`/tutors/${tutor.id}`} variant="outline" size="sm" className="flex-1">
            View profile
          </ButtonLink>
          <ButtonLink
            href={`/enquiry?tutorId=${tutor.id}&tutor=${encodeURIComponent(tutor.name)}`}
            variant="accent"
            size="sm"
            className="flex-1"
          >
            Request Demo
          </ButtonLink>
        </div>
      </CardContent>
    </Card>
  );
}

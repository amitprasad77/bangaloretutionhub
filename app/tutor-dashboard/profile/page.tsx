import type { Metadata } from "next";
import TutorProfileForm, { type TutorProfileData } from "@/components/tutor/TutorProfileForm";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/user";
import { BOARD_LABELS } from "@/lib/tutors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "My Profile | Tutor Dashboard | Bangalore Tuition Hub" };

const DEFAULT_SUBJECTS = [
  "Maths",
  "Physics",
  "Chemistry",
  "Biology",
  "Science",
  "English",
  "Hindi",
  "Social Science",
  "Accounts",
  "Economics",
  "Business Studies",
  "Computer Science",
];

export default async function TutorProfilePage() {
  const user = await getSessionUser();
  if (!user) return null;

  const [tutor, areaRows, subjectRows, subjectData] = await Promise.all([
    prisma.tutorProfile.findUnique({ where: { userId: user.id }, include: { user: true } }),
    prisma.area.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
    prisma.tutorProfile.findMany({ select: { subjects: true } }),
    prisma.subject.findMany({ select: { name: true } }),
  ]);

  if (!tutor) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
        Tutor profile not found. Please log out and log in again.
      </div>
    );
  }

  const subjectSet = new Set<string>(DEFAULT_SUBJECTS);
  for (const row of subjectRows) for (const s of row.subjects) subjectSet.add(s);
  for (const s of subjectData) subjectSet.add(s.name.replace(/\s*Tuition$/i, ""));
  for (const s of tutor.subjects) subjectSet.add(s);

  const profile: TutorProfileData = {
    name: tutor.user.name,
    bio: tutor.bio ?? "",
    qualification: tutor.qualification ?? "",
    experience: tutor.experience,
    teachingMode: tutor.teachingMode,
    serviceRadius: tutor.serviceRadius,
    availability: tutor.availability ?? "",
    email: tutor.user.email,
    phone: tutor.user.phone ?? "",
    dateOfBirth: tutor.dateOfBirth ? tutor.dateOfBirth.toISOString().slice(0, 10) : "",
    isWorking: tutor.isWorking,
    companyName: tutor.companyName ?? "",
    address: tutor.address ?? "",
    altPhone: tutor.altPhone ?? "",
    altEmail: tutor.altEmail ?? "",
    class10Marks: tutor.class10Marks ?? "",
    class12Marks: tutor.class12Marks ?? "",
    govIdType: tutor.govIdType ?? "",
    govIdNumber: tutor.govIdNumber ?? "",
    govIdDocument: tutor.govIdDocument ?? "",
    documents: tutor.documents ?? [],
    profileImage: tutor.profileImage,
    status: tutor.status,
    subjects: tutor.subjects,
    boards: tutor.boards,
    areas: tutor.areas,
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          This is what parents see on your public profile. Changes go live at once.
        </p>
      </div>
      <TutorProfileForm
        profile={profile}
        subjectOptions={Array.from(subjectSet).sort()}
        boardOptions={Object.entries(BOARD_LABELS).map(([value, label]) => ({ value, label }))}
        areaOptions={areaRows.map((a) => a.name)}
      />
    </div>
  );
}

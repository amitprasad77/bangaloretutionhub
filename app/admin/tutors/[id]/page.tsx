import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/Card";
import TutorApprovalButton from "@/components/admin/TutorApprovalButton";
import TutorActiveToggle from "@/components/admin/TutorActiveToggle";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { BOARD_LABELS } from "@/lib/tutors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Tutor Details | Admin | Bangalore Tuition Hub" };

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  VERIFIED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700",
};

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-0.5 break-words text-sm font-semibold text-slate-900">{value || "-"}</p>
    </div>
  );
}

export default async function AdminTutorDetailPage({ params }: { params: { id: string } }) {
  const tutor = await prisma.tutorProfile.findUnique({
    where: { id: params.id },
    include: { user: { select: { name: true, email: true, phone: true, createdAt: true } } },
  });
  if (!tutor) notFound();

  const modeLabel =
    tutor.teachingMode === "online" ? "Online classes" : tutor.teachingMode === "both" ? "Home and online" : "Home tuition";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/tutors" className="text-sm font-semibold text-primary-700 hover:underline">
            ← All tutors
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{tutor.user.name}</h1>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                statusStyles[tutor.status] ?? "bg-slate-100 text-slate-700"
              }`}
            >
              {tutor.status.toLowerCase()}
            </span>
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                tutor.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
              }`}
            >
              {tutor.isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <TutorActiveToggle tutorId={tutor.id} isActive={tutor.isActive} />
          <TutorApprovalButton tutorId={tutor.id} status="VERIFIED" />
          <TutorApprovalButton tutorId={tutor.id} status="REJECTED" />
        </div>
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <h2 className="text-lg font-bold text-slate-900">Account and contact</h2>
          <div className="flex flex-wrap items-center gap-4">
            {tutor.profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tutor.profileImage} alt={tutor.user.name} className="h-20 w-20 rounded-full object-cover" />
            ) : (
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-500">
                No photo
              </span>
            )}
            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Full name" value={tutor.user.name} />
              <Field label="Email" value={tutor.user.email} />
              <Field label="Phone" value={tutor.user.phone} />
              <Field label="Alternate phone" value={tutor.altPhone} />
              <Field label="Alternate email" value={tutor.altEmail} />
              <Field label="Joined" value={formatDate(tutor.createdAt)} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5">
          <h2 className="text-lg font-bold text-slate-900">Personal details</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Date of birth" value={tutor.dateOfBirth ? formatDate(tutor.dateOfBirth) : ""} />
            <Field label="Currently working" value={tutor.isWorking ? "Yes" : "No"} />
            <Field label="Company name" value={tutor.companyName} />
            <div className="sm:col-span-3">
              <Field label="Address" value={tutor.address} />
            </div>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Bio</p>
            <p className="mt-0.5 whitespace-pre-line text-sm text-slate-700">{tutor.bio || "-"}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5">
          <h2 className="text-lg font-bold text-slate-900">Teaching details</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Qualification" value={tutor.qualification} />
            <Field label="Experience" value={`${tutor.experience} years`} />
            <Field label="Teaching mode" value={modeLabel} />
            <Field label="Travel radius" value={`${tutor.serviceRadius} km`} />
            <Field label="Availability" value={tutor.availability} />
            <Field label="Rating" value={`${tutor.rating} (${tutor.totalReviews} reviews)`} />
            <Field label="Subjects" value={tutor.subjects.join(", ")} />
            <Field
              label="Boards"
              value={tutor.boards.map((b) => BOARD_LABELS[b as keyof typeof BOARD_LABELS] ?? b).join(", ")}
            />
            <Field label="Areas served" value={tutor.areas.join(", ")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5">
          <h2 className="text-lg font-bold text-slate-900">Marks and documents</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Class 10 marks" value={tutor.class10Marks} />
            <Field label="Class 12 marks" value={tutor.class12Marks} />
            <Field label="ID proof type" value={tutor.govIdType} />
            <Field label="ID number" value={tutor.govIdNumber} />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">ID proof document</p>
            {tutor.govIdDocument ? (
              <a
                href={tutor.govIdDocument}
                target="_blank"
                rel="noreferrer"
                className="mt-0.5 inline-block text-sm font-semibold text-primary-700 hover:underline"
              >
                View ID document
              </a>
            ) : (
              <p className="mt-0.5 text-sm text-slate-500">Not uploaded</p>
            )}
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Other documents</p>
            {tutor.documents.length > 0 ? (
              <ul className="mt-1 space-y-1 text-sm">
                {tutor.documents.map((url, i) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer" className="font-semibold text-primary-700 hover:underline">
                      Document {i + 1}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-0.5 text-sm text-slate-500">None uploaded</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

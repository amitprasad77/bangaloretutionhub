"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { FormInput, FormSelect, FormTextarea } from "@/components/ui/FormFields";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

export type TutorProfileData = {
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  isWorking: boolean;
  companyName: string;
  address: string;
  altPhone: string;
  altEmail: string;
  bio: string;
  qualification: string;
  experience: number;
  teachingMode: string;
  serviceRadius: number;
  availability: string;
  profileImage: string | null;
  status: string;
  subjects: string[];
  boards: string[];
  areas: string[];
};

type ChipField = "subjects" | "boards" | "areas";

function ChipGroup({
  options,
  selected,
  onToggle,
  trailing,
}: {
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (value: string) => void;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(opt.value)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition",
              active
                ? "border-primary-500 bg-primary-50 text-primary-700"
                : "border-slate-300 text-slate-600 hover:bg-slate-50"
            )}
          >
            {opt.label}
          </button>
        );
      })}
      {trailing}
    </div>
  );
}

export default function TutorProfileForm({
  profile,
  subjectOptions,
  boardOptions,
  areaOptions,
}: {
  profile: TutorProfileData;
  subjectOptions: string[];
  boardOptions: { value: string; label: string }[];
  areaOptions: string[];
}) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(profile.profileImage);
  const [file, setFile] = useState<File | null>(null);
  const [subjects, setSubjects] = useState<string[]>(profile.subjects);
  const [boards, setBoards] = useState<string[]>(profile.boards);
  const [areas, setAreas] = useState<string[]>(profile.areas);
  const [otherOpen, setOtherOpen] = useState<Record<ChipField, boolean>>({
    subjects: false,
    boards: false,
    areas: false,
  });
  const [otherText, setOtherText] = useState<Record<ChipField, string>>({
    subjects: "",
    boards: "",
    areas: "",
  });
  const [isWorking, setIsWorking] = useState(profile.isWorking);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggle = (list: string[], setList: (v: string[]) => void, value: string) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const customOpts = (selected: string[], options: { value: string; label: string }[]) =>
    selected
      .filter((v) => !options.some((o) => o.value === v))
      .map((v) => ({ value: v, label: v }));

  const addOther = (key: ChipField, list: string[], setList: (v: string[]) => void) => {
    const value = otherText[key].trim();
    if (!value) return;
    if (!list.includes(value)) setList([...list, value]);
    setOtherText((t) => ({ ...t, [key]: "" }));
    setOtherOpen((o) => ({ ...o, [key]: false }));
  };

  const otherControl = (
    key: ChipField,
    list: string[],
    setList: (v: string[]) => void,
    placeholder: string
  ) => (
    <>
      <button
        type="button"
        aria-pressed={otherOpen[key]}
        onClick={() => setOtherOpen((o) => ({ ...o, [key]: !o[key] }))}
        className={cn(
          "rounded-full border border-dashed px-3 py-1.5 text-sm font-medium transition",
          otherOpen[key]
            ? "border-primary-500 bg-primary-50 text-primary-700"
            : "border-slate-400 text-slate-600 hover:bg-slate-50"
        )}
      >
        + Other
      </button>
      {otherOpen[key] && (
        <div className="mt-2 flex w-full max-w-sm gap-2">
          <input
            autoFocus
            value={otherText[key]}
            onChange={(e) => setOtherText((t) => ({ ...t, [key]: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addOther(key, list, setList);
              }
            }}
            maxLength={60}
            placeholder={placeholder}
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
          />
          <button
            type="button"
            onClick={() => addOther(key, list, setList)}
            className="rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Add
          </button>
        </div>
      )}
    </>
  );

  const onPickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      setError("Image must be 2 MB or less.");
      return;
    }
    setError(null);
    setFile(f);
    // Show the new image at once (optimistic preview).
    setPreview(URL.createObjectURL(f));
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (subjects.length === 0) return setError("Pick at least one subject.");
    if (boards.length === 0) return setError("Pick at least one board.");
    if (areas.length === 0) return setError("Pick at least one area.");

    const form = new FormData(e.currentTarget);
    form.delete("image");
    for (const s of subjects) form.append("subjects", s);
    for (const b of boards) form.append("boards", b);
    for (const a of areas) form.append("areas", a);
    if (file) form.append("image", file);

    setBusy(true);
    try {
      const res = await fetch("/api/tutor/profile", { method: "PUT", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not save the profile.");
        return;
      }
      if (data.profileImage) setPreview(data.profileImage);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      toast.success("Profile saved", "Your changes are live.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const subjectOpts = subjectOptions.map((s) => ({ value: s, label: s }));
  const areaOpts = areaOptions.map((a) => ({ value: a, label: a }));

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-center gap-4">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
            ) : (
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100 text-xl font-bold text-primary-700">
                {profile.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
              </span>
            )}
            <div>
              <p className="text-base font-bold text-slate-900">{profile.name}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                {profile.status === "VERIFIED" ? (
                  <><BadgeCheck className="h-4 w-4 text-emerald-600" /> Verified by admin</>
                ) : profile.status === "PENDING" ? (
                  <><Clock className="h-4 w-4 text-amber-600" /> Waiting for admin review</>
                ) : (
                  <span className="text-red-600">Rejected. Update your profile and contact support.</span>
                )}
              </p>
              <label className="mt-2 inline-block cursor-pointer text-sm font-semibold text-primary-700 hover:underline">
                Change profile photo
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onPickImage} />
              </label>
              <p className="text-xs text-slate-500">PNG, JPG or WebP. Up to 2 MB.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5">
          <h2 className="text-lg font-bold text-slate-900">Account details</h2>
          <div className="grid grid-cols-1 gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Full name</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{profile.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Email</p>
              <p className="mt-0.5 break-all text-sm font-semibold text-slate-900">{profile.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Phone</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{profile.phone || "Not added"}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            These details come from your signup and cannot be changed here. Contact support to change them.
          </p>
          <input type="hidden" name="name" value={profile.name} />
          <h2 className="text-lg font-bold text-slate-900">About you</h2>
          <FormTextarea
            label="Bio"
            name="bio"
            defaultValue={profile.bio}
            placeholder="Tell parents about your teaching style and results."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput label="Qualification" name="qualification" defaultValue={profile.qualification} placeholder="e.g. M.Sc, B.Ed" />
            <FormInput label="Experience (years)" name="experience" type="number" min={0} max={50} defaultValue={profile.experience} required />
            <FormSelect label="Teaching mode" name="teachingMode" defaultValue={profile.teachingMode}>
              <option value="home">Home tuition</option>
              <option value="online">Online classes</option>
              <option value="both">Home and online</option>
            </FormSelect>
            <FormInput label="Travel radius (km)" name="serviceRadius" type="number" min={1} max={50} defaultValue={profile.serviceRadius} required />
          </div>
          <FormInput
            label="Availability"
            name="availability"
            defaultValue={profile.availability}
            placeholder="e.g. Mon-Fri 5pm-8pm, Sat 10am-1pm"
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5">
          <h2 className="text-lg font-bold text-slate-900">Personal details</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput label="Date of birth" name="dateOfBirth" type="date" defaultValue={profile.dateOfBirth} />
            <FormSelect
              label="Are you currently working?"
              name="isWorking"
              defaultValue={profile.isWorking ? "true" : "false"}
              onChange={(e) => setIsWorking(e.target.value === "true")}
            >
              <option value="false">No</option>
              <option value="true">Yes</option>
            </FormSelect>
            {isWorking && (
              <FormInput
                label="Company name"
                name="companyName"
                defaultValue={profile.companyName}
                placeholder="Where do you work?"
              />
            )}
            <FormInput
              label="Address"
              name="address"
              defaultValue={profile.address}
              placeholder="Your full address"
            />
            <FormInput
              label="Alternate phone number"
              name="altPhone"
              type="tel"
              defaultValue={profile.altPhone}
              placeholder="Optional second phone number"
            />
            <FormInput
              label="Alternate email"
              name="altEmail"
              type="email"
              defaultValue={profile.altEmail}
              placeholder="Optional second email"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-5 p-5">
          <div>
            <h2 className="mb-2 text-lg font-bold text-slate-900">Subjects you teach</h2>
            <ChipGroup
              options={[...subjectOpts, ...customOpts(subjects, subjectOpts)]}
              selected={subjects}
              onToggle={(v) => toggle(subjects, setSubjects, v)}
              trailing={otherControl("subjects", subjects, setSubjects, "Type a subject name")}
            />
            {subjects.length === 0 && <p className="mt-1 text-xs text-slate-500">Pick at least one subject.</p>}
          </div>
          <div>
            <h2 className="mb-2 text-lg font-bold text-slate-900">Boards</h2>
            <ChipGroup
              options={[...boardOptions, ...customOpts(boards, boardOptions)]}
              selected={boards}
              onToggle={(v) => toggle(boards, setBoards, v)}
              trailing={otherControl("boards", boards, setBoards, "Type a board name")}
            />
          </div>
          <div>
            <h2 className="mb-2 text-lg font-bold text-slate-900">Areas you serve</h2>
            <ChipGroup
              options={[...areaOpts, ...customOpts(areas, areaOpts)]}
              selected={areas}
              onToggle={(v) => toggle(areas, setAreas, v)}
              trailing={otherControl("areas", areas, setAreas, "Type an area name")}
            />
          </div>
        </CardContent>
      </Card>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" size="lg" loading={busy}>Save profile</Button>
      </div>
    </form>
  );
}

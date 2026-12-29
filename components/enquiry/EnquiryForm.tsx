"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { enquirySchema, type EnquiryInput, BOARD_VALUES, DAY_NAMES } from "@/lib/validations/flows";
import { BOARD_LABELS } from "@/lib/tutors";
import { FormInput, FormSelect, FormTextarea } from "@/components/ui/FormFields";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const CLASSES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
const STEPS = ["Student", "Requirements", "Review"];

export default function EnquiryForm({
  subjects,
  areas,
  defaultTutorId,
  defaultTutorName,
  defaultSubject,
  defaultArea,
  defaultClass,
}: {
  subjects: string[];
  areas: string[];
  defaultTutorId?: string;
  defaultTutorName?: string;
  defaultSubject?: string;
  defaultArea?: string;
  defaultClass?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      parentName: "",
      parentPhone: "",
      parentEmail: "",
      studentName: "",
      studentClass: defaultClass ?? "",
      board: "CBSE",
      subjects: defaultSubject && subjects.includes(defaultSubject) ? [defaultSubject] : [],
      area: defaultArea && areas.includes(defaultArea) ? defaultArea : "",
      mode: "home",
      preferredDays: [],
      preferredTime: "",
      notes: "",
      requestedTutorId: defaultTutorId ?? "",
    },
  });

  const values = watch();
  const mode = values.mode;

  const next = async () => {
    const fields: (keyof EnquiryInput)[] =
      step === 0
        ? ["parentName", "parentPhone", "parentEmail", "studentName", "studentClass", "board", "subjects"]
        : ["area", "mode", "preferredDays", "preferredTime", "notes"];
    const ok = await trigger(fields);
    if (ok) setStep((s) => Math.min(s + 1, 2));
  };

  const onSubmit = async (data: EnquiryInput) => {
    setFormError(null);
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFormError(json.error ?? "Could not send the enquiry. Please try again.");
      return;
    }
    setCreatedId(json.id as string);
    toast.success("Enquiry sent!", "Our team will contact you soon.");
  };

  if (createdId) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Check className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-slate-900">Your enquiry is sent</h2>
          <p className="mt-2 text-sm text-slate-600">
            Our team will check your requirement and call you on your mobile number. We will suggest suitable
            verified tutors, and then you can schedule a free demo class. No account is needed.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/" variant="primary">
              Back to home
            </ButtonLink>
            <ButtonLink href="/tutors" variant="outline">
              Browse tutors
            </ButtonLink>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        {defaultTutorName && (
          <p className="mb-4 rounded-lg bg-primary-50 px-3 py-2 text-sm text-primary-800">
            Demo request for <span className="font-semibold">{defaultTutorName}</span>. The first demo class is free.
          </p>
        )}

        <ol className="mb-6 flex items-center gap-2">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  "flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  i < step ? "bg-emerald-500 text-white" : i === step ? "bg-primary-600 text-white" : "bg-slate-200 text-slate-600"
                )}
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={cn("text-xs font-medium sm:text-sm", i === step ? "text-primary-700" : "text-slate-500")}>
                {label}
              </span>
              {i < STEPS.length - 1 && <span className="hidden h-px flex-1 bg-slate-200 sm:block" />}
            </li>
          ))}
        </ol>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {step === 0 && (
            <>
              <FormInput
                label="Your name"
                autoComplete="name"
                placeholder="Parent or guardian name"
                required
                error={errors.parentName?.message}
                {...register("parentName")}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormInput
                  label="Mobile number"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="10-digit mobile number"
                  required
                  error={errors.parentPhone?.message}
                  {...register("parentPhone")}
                />
                <FormInput
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  error={errors.parentEmail?.message}
                  {...register("parentEmail")}
                />
              </div>
              <FormInput
                label="Student full name"
                placeholder="e.g. Aarav Sharma"
                required
                error={errors.studentName?.message}
                {...register("studentName")}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormSelect label="Class" required error={errors.studentClass?.message} {...register("studentClass")}>
                  <option value="">Select class</option>
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </FormSelect>
                <FormSelect label="Board" required error={errors.board?.message} {...register("board")}>
                  {BOARD_VALUES.map((b) => (
                    <option key={b} value={b}>{BOARD_LABELS[b] ?? b}</option>
                  ))}
                </FormSelect>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-medium text-slate-700">
                  Subjects <span className="text-red-500">*</span>
                </legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {subjects.map((s) => (
                    <label key={s} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                      <input type="checkbox" value={s} className="h-4 w-4 accent-indigo-600" {...register("subjects")} />
                      {s}
                    </label>
                  ))}
                </div>
                {errors.subjects?.message && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.subjects.message}</p>
                )}
              </fieldset>
            </>
          )}

          {step === 1 && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormSelect label="Your area in Bangalore" required error={errors.area?.message} {...register("area")}>
                  <option value="">Select area</option>
                  {areas.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </FormSelect>
                <div>
                  <p className="mb-1.5 text-sm font-medium text-slate-700">Class mode <span className="text-red-500">*</span></p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: "home", label: "At home" },
                      { value: "online", label: "Online" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setValue("mode", opt.value as "home" | "online", { shouldValidate: true })}
                        className={cn(
                          "h-10 rounded-lg border text-sm font-semibold transition",
                          mode === opt.value
                            ? "border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-200"
                            : "border-slate-300 text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-medium text-slate-700">
                  Preferred days <span className="text-red-500">*</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {DAY_NAMES.map((d) => (
                    <label key={d} className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                      <input type="checkbox" value={d} className="h-4 w-4 accent-indigo-600" {...register("preferredDays")} />
                      {d.slice(0, 3)}
                    </label>
                  ))}
                </div>
                {errors.preferredDays?.message && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.preferredDays.message}</p>
                )}
              </fieldset>

              <FormInput
                label="Preferred time (optional)"
                placeholder="e.g. 5pm to 7pm"
                error={errors.preferredTime?.message}
                {...register("preferredTime")}
              />
              <FormTextarea
                label="Notes for us (optional)"
                placeholder="Anything else we should know? e.g. weak in algebra, exam next month"
                error={errors.notes?.message}
                {...register("notes")}
              />
            </>
          )}

          {step === 2 && (
            <div className="space-y-3 text-sm">
              <h3 className="font-bold text-slate-900">Check your enquiry</h3>
              <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {[
                  ["Your name", values.parentName],
                  ["Mobile", values.parentPhone],
                  ["Email", values.parentEmail],
                  ["Student", values.studentName],
                  ["Class", `Class ${values.studentClass || "-"}`],
                  ["Board", BOARD_LABELS[values.board] ?? values.board],
                  ["Subjects", values.subjects?.join(", ") || "-"],
                  ["Area", values.area || "-"],
                  ["Mode", values.mode === "online" ? "Online" : "At home"],
                  ["Preferred days", values.preferredDays?.join(", ") || "-"],
                  ["Preferred time", values.preferredTime || "Any"],
                  ["Notes", values.notes || "-"],
                ].map(([label, value]) => (
                  <div key={label} className="flex gap-4 px-4 py-2.5">
                    <dt className="w-32 flex-shrink-0 text-slate-500">{label}</dt>
                    <dd className="text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs text-slate-500">
                After you submit, our team matches up to 3 tutors. The first demo class is free.
              </p>
            </div>
          )}

          {formError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            {step > 0 ? (
              <Button type="button" variant="ghost" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            ) : (
              <Link href="/" className="text-sm text-slate-500 hover:text-slate-800">
                Cancel
              </Link>
            )}

            {step < 2 ? (
              <Button type="button" onClick={next}>
                Next step
              </Button>
            ) : (
              <Button type="submit" variant="accent" loading={isSubmitting}>
                Send enquiry
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

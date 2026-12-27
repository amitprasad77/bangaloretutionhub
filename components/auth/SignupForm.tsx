"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GraduationCap, Users } from "lucide-react";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { FormInput } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

export default function SignupForm({ defaultRole = "PARENT" }: { defaultRole?: "PARENT" | "TUTOR" }) {
  const router = useRouter();
  const toast = useToast();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", role: defaultRole },
  });

  const role = watch("role");

  const onSubmit = async (values: SignupInput) => {
    setFormError(null);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setFormError(data.error ?? "Could not create the account. Please try again.");
      return;
    }

    toast.success("Account created!", data.message ?? "Welcome to Bangalore Tuition Hub.");
    router.push(data.redirect || "/login");
    router.refresh();
  };

  const roleOptions = [
    {
      value: "PARENT" as const,
      title: "I am a Parent",
      text: "Find a tutor for your child.",
      icon: Users,
    },
    {
      value: "TUTOR" as const,
      title: "I am a Tutor",
      text: "Join and get tuition requests.",
      icon: GraduationCap,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create your account</CardTitle>
        <CardDescription>Pick your role, then fill in your details.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
            {roleOptions.map((opt) => {
              const Icon = opt.icon;
              const selected = role === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setValue("role", opt.value, { shouldValidate: true })}
                  className={cn(
                    "rounded-lg border p-3 text-left transition",
                    selected
                      ? "border-primary-500 bg-primary-50 ring-2 ring-primary-200"
                      : "border-slate-200 hover:border-primary-300 hover:bg-slate-50"
                  )}
                >
                  <Icon className={cn("h-5 w-5", selected ? "text-primary-600" : "text-slate-500")} />
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">{opt.title}</p>
                  <p className="text-xs text-slate-500">{opt.text}</p>
                </button>
              );
            })}
          </div>

          <FormInput
            label="Full name"
            autoComplete="name"
            placeholder="Your name"
            required
            error={errors.name?.message}
            {...register("name")}
          />
          <FormInput
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            error={errors.email?.message}
            {...register("email")}
          />
          <FormInput
            label="Mobile number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="10-digit mobile number"
            required
            error={errors.phone?.message}
            {...register("phone")}
          />
          <FormInput
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters, with a letter and a number"
            required
            error={errors.password?.message}
            {...register("password")}
          />

          {formError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {formError}
            </p>
          )}

          <Button type="submit" fullWidth loading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="mt-5 text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary-700 hover:underline">
            Log in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

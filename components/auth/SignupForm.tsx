"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GraduationCap } from "lucide-react";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { FormInput } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";

export default function SignupForm({ defaultRole = "TUTOR" }: { defaultRole?: "TUTOR" }) {
  const router = useRouter();
  const toast = useToast();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", role: defaultRole },
  });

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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2 text-primary-700">
          <GraduationCap className="h-6 w-6" />
          <span className="text-sm font-bold uppercase tracking-wide">Become a Tutor</span>
        </div>
        <CardTitle>Create your tutor account</CardTitle>
        <CardDescription>
          Join our tutor panel and get tuition requests from parents in Bangalore. Parents do not need an account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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

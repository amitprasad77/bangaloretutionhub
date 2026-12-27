"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, type ResetPasswordInput } from "@/lib/validations/auth";
import { FormInput } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageLoader } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/lib/supabase/client";

type Stage = "checking" | "ready" | "invalid" | "done";

export default function ResetPasswordForm() {
  const router = useRouter();
  const toast = useToast();
  const [stage, setStage] = useState<Stage>("checking");
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    let active = true;

    const check = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!active) return;
      setStage(session ? "ready" : "invalid");
    };

    check();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setStage("ready");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const onSubmit = async (values: ResetPasswordInput) => {
    setFormError(null);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setFormError(error.message);
      return;
    }
    await supabase.auth.signOut();
    setStage("done");
    toast.success("Password updated", "Log in with your new password.");
    setTimeout(() => router.push("/login"), 1500);
  };

  if (stage === "checking") {
    return <PageLoader label="Checking your reset link..." />;
  }

  if (stage === "invalid") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Reset link is not valid</CardTitle>
          <CardDescription>This link is old or already used.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-slate-600">
          <p>Open the reset link from your email again. Or request a new link.</p>
          <div className="flex gap-3">
            <Link href="/forgot-password" className="font-semibold text-primary-700 hover:underline">
              Request a new link
            </Link>
            <Link href="/login" className="font-medium text-slate-600 hover:underline">
              Back to login
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Set a new password</CardTitle>
        <CardDescription>Use 8 or more characters, with a letter and a number.</CardDescription>
      </CardHeader>
      <CardContent>
        {stage === "done" ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            Password updated. Taking you to the login page...
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormInput
              label="New password"
              type="password"
              autoComplete="new-password"
              required
              error={errors.password?.message}
              {...register("password")}
            />
            <FormInput
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              required
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />
            {formError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                {formError}
              </p>
            )}
            <Button type="submit" fullWidth loading={isSubmitting}>
              Update password
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

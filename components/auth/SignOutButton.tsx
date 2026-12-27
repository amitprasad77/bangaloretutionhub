"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/components/auth/AuthProvider";

export default function SignOutButton({ variant = "outline" }: { variant?: "outline" | "ghost" }) {
  const { signOut } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const onClick = async () => {
    setBusy(true);
    try {
      await signOut();
      toast.info("Logged out", "See you again soon.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant={variant} size="sm" onClick={onClick} loading={busy}>
      <LogOut className="h-4 w-4" aria-hidden />
      Log out
    </Button>
  );
}

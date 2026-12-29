"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function TutorActiveToggle({
  tutorId,
  isActive,
}: {
  tutorId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const update = async () => {
    setBusy(true);
    try {
      const next = !isActive;
      const res = await fetch(`/api/admin/tutors/${tutorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error("Could not update tutor", data.error);
        return;
      }
      toast.success(next ? "Tutor is now active" : "Tutor is now inactive");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button size="sm" variant={isActive ? "outline" : "primary"} onClick={update} loading={busy}>
      {isActive ? "Deactivate" : "Activate"}
    </Button>
  );
}

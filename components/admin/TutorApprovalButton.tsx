"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export default function TutorApprovalButton({ tutorId, status }: { tutorId: string; status: "VERIFIED" | "REJECTED" }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const update = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/tutors/${tutorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error("Could not update tutor", data.error);
        return;
      }
      toast.success(status === "VERIFIED" ? "Tutor verified" : "Tutor rejected");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      size="sm"
      variant={status === "VERIFIED" ? "primary" : "outline"}
      onClick={update}
      loading={busy}
    >
      {status === "VERIFIED" ? "Verify" : "Reject"}
    </Button>
  );
}

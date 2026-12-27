"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatTime } from "@/lib/format";

export type DemoRequest = {
  matchId: string;
  studentName: string;
  parentName: string;
  subjects: string[];
  area: string;
  mode: string;
  demoDate: string | null;
  demoTime: string | null;
  demoStatus: string;
};

export default function DemoRequestList({
  demos,
  readOnly = false,
}: {
  demos: DemoRequest[];
  readOnly?: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  const complete = async (matchId: string) => {
    setBusyId(matchId);
    try {
      const res = await fetch("/api/demos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId, action: "complete" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error("Could not update the demo", data.error);
        return;
      }
      toast.success("Demo marked complete", "The parent can now confirm the booking.");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  if (demos.length === 0) {
    return <p className="text-sm text-slate-600">No demo classes right now.</p>;
  }

  return (
    <ul className="divide-y divide-slate-100">
      {demos.map((d) => (
        <li key={d.matchId} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {d.studentName} · {d.subjects.join(", ")}
            </p>
            <p className="text-xs text-slate-500">
              Parent: {d.parentName} · {d.area} · {d.mode === "online" ? "Online" : "At home"}
            </p>
            <p className="mt-0.5 text-xs font-medium text-primary-700">
              {d.demoDate ? `${formatDate(d.demoDate)} at ${formatTime(d.demoTime)}` : "Demo date not fixed"}
            </p>
          </div>
          {!readOnly && d.demoStatus === "SCHEDULED" && (
            <Button size="sm" onClick={() => complete(d.matchId)} loading={busyId === d.matchId}>
              Mark demo completed
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

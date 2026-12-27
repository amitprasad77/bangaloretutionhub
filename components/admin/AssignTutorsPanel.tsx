"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star, Users } from "lucide-react";
import type { ScoredTutor } from "@/lib/matching";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

export default function AssignTutorsPanel({
  enquiryId,
  candidates,
  assignedIds,
}: {
  enquiryId: string;
  candidates: ScoredTutor[];
  assignedIds: string[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [selected, setSelected] = useState<string[]>(assignedIds.slice(0, 3));
  const [saving, setSaving] = useState(false);

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast.info("Limit reached", "You can assign up to 3 tutors.");
        return prev;
      }
      return [...prev, id];
    });
  };

  const save = async () => {
    if (selected.length === 0) {
      toast.error("Pick at least one tutor");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${enquiryId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tutorIds: selected }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error("Could not assign tutors", data.error);
        return;
      }
      toast.success("Tutors assigned", `${selected.length} tutor(s) notified.`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Ranked by subject, board, area, distance, rating and experience. Pick up to 3 tutors.
        </p>
        <Button onClick={save} loading={saving} size="sm">
          Assign selected ({selected.length}/3)
        </Button>
      </div>

      {candidates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
          No verified tutor teaches these subjects. Check tutor profiles or add a new tutor.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {candidates.map((c) => {
            const isSelected = selected.includes(c.tutorId);
            return (
              <Card
                key={c.tutorId}
                className={cn("cursor-pointer transition", isSelected ? "border-primary-500 ring-2 ring-primary-200" : "hover:border-primary-300")}
                onClick={() => toggle(c.tutorId)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                        className="h-4 w-4 accent-indigo-600"
                        aria-label={`Select ${c.name}`}
                      />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{c.name}</p>
                        <p className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-0.5 text-amber-600">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {c.rating.toFixed(1)}
                          </span>
                          · {c.experience} yrs · {c.teachingMode}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-bold text-primary-700">
                      Score {c.score}
                    </span>
                  </div>
                  <ul className="mt-3 space-y-1 text-xs text-slate-600">
                    {c.reasons.map((r) => (
                      <li key={r} className="flex items-start gap-1.5">
                        <Users className="mt-0.5 h-3 w-3 flex-shrink-0 text-primary-500" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

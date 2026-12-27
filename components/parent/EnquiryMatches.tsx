"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, Star } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { FormInput } from "@/components/ui/FormFields";
import { useToast } from "@/components/ui/Toast";
import { formatDate, formatTime } from "@/lib/format";

export type ParentMatch = {
  id: string;
  tutorId: string;
  tutorName: string;
  subjects: string[];
  areas: string[];
  rating: number;
  mode: string;
  demoStatus: string;
  demoDate: string | null;
  demoTime: string | null;
  demoNotes: string | null;
  demoPaid: boolean;
  confirmed: boolean;
};

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-amber-50 text-amber-700",
  SCHEDULED: "bg-primary-50 text-primary-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
};

export default function EnquiryMatches({ matches }: { matches: ParentMatch[] }) {
  const router = useRouter();
  const toast = useToast();
  const [openId, setOpenId] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("17:00");
  const [busyId, setBusyId] = useState<string | null>(null);

  const post = async (matchId: string, body: Record<string, unknown>, okMsg: string) => {
    setBusyId(matchId);
    try {
      const res = await fetch("/api/demos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId, ...body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error("Could not update the demo", data.error);
        return;
      }
      toast.success(okMsg, data.demoPaid ? "This demo is a paid demo. Your first demo was free." : undefined);
      setOpenId(null);
      setDate("");
      setTime("17:00");
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  if (matches.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-slate-600">
          No tutors are matched yet. Our team will match up to 3 tutors and you will get a notification.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        <CalendarCheck className="mr-1 inline h-4 w-4 text-primary-600" />
        The first demo class is free. More demos after that are paid.
      </p>
      {matches.map((m) => (
        <Card key={m.id}>
          <CardContent className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Link href={`/tutors/${m.tutorId}`} className="text-base font-bold text-slate-900 hover:text-primary-700">
                  {m.tutorName}
                </Link>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-0.5 text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {m.rating.toFixed(1)}
                  </span>
                  <span>{m.subjects.slice(0, 3).join(", ")}</span>
                  <span>· {m.areas.slice(0, 2).join(", ")}</span>
                </p>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[m.demoStatus] ?? "bg-slate-100 text-slate-700"}`}>
                {m.demoStatus === "REQUESTED" ? "Demo requested" : m.demoStatus.toLowerCase()}
                {m.demoPaid ? " · paid" : ""}
              </span>
            </div>

            {m.demoDate && (
              <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                Demo: <span className="font-semibold">{formatDate(m.demoDate)}</span> at{" "}
                <span className="font-semibold">{formatTime(m.demoTime)}</span>
                {m.demoNotes ? ` — ${m.demoNotes}` : ""}
              </p>
            )}

            {m.confirmed ? (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
                Tutor confirmed. A booking is created.{" "}
                <Link href="/parent-dashboard/bookings" className="font-semibold underline">
                  View my bookings
                </Link>
              </p>
            ) : m.demoStatus === "COMPLETED" ? (
              <div className="mt-4 flex flex-wrap gap-2">
                <ButtonLink href={`/parent-dashboard/book/${m.id}`} variant="accent" size="sm">
                  Confirm tutor & choose plan
                </ButtonLink>
              </div>
            ) : (
              <>
                {(m.demoStatus === "SCHEDULED" || m.demoStatus === "REQUESTED" || m.demoStatus === "CANCELLED") && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={openId === m.id ? "outline" : "primary"}
                      onClick={() => setOpenId(openId === m.id ? null : m.id)}
                    >
                      {m.demoStatus === "SCHEDULED" ? "Reschedule demo" : "Schedule demo class"}
                    </Button>
                    {m.demoStatus === "SCHEDULED" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        loading={busyId === m.id}
                        onClick={() => post(m.id, { action: "cancel" }, "Demo cancelled")}
                      >
                        Cancel demo
                      </Button>
                    )}
                  </div>
                )}

                {openId === m.id && (
                  <div className="mt-3 flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 p-3">
                    <div className="w-44">
                      <FormInput label="Demo date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                    </div>
                    <div className="w-36">
                      <FormInput label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
                    </div>
                    <Button
                      size="sm"
                      loading={busyId === m.id}
                      onClick={() =>
                        post(
                          m.id,
                          { action: m.demoStatus === "SCHEDULED" ? "reschedule" : "schedule", date, time },
                          m.demoStatus === "SCHEDULED" ? "Demo rescheduled" : "Demo scheduled"
                        )
                      }
                    >
                      Save demo slot
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

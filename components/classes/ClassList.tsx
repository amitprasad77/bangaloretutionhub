"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FormInput, FormSelect, FormTextarea } from "@/components/ui/FormFields";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

export type ClassRow = {
  id: string;
  date: string | Date;
  startTime: string;
  endTime: string;
  subject: string;
  status: string;
  topics: string[];
  notes: string | null;
  studentName: string;
  tutorName?: string;
};

function dateStr(d: string | Date): string {
  const x = typeof d === "string" ? new Date(d) : d;
  return x.toISOString().slice(0, 10);
}

function dayLabel(d: string | Date): string {
  const x = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(x);
}

function timeLabel(t: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!m) return t;
  const h = parseInt(m[1], 10);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m[2]} ${suffix}`;
}

const statusStyles: Record<string, string> = {
  scheduled: "bg-primary-50 text-primary-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
};

export default function ClassList({
  classes,
  allowActions = false,
  showTutor = false,
}: {
  classes: ClassRow[];
  allowActions?: boolean;
  showTutor?: boolean;
}) {
  const router = useRouter();
  const toast = useToast();

  const [active, setActive] = useState<ClassRow | null>(null);
  const [mode, setMode] = useState<"complete" | "reschedule" | "cancel" | null>(null);
  const [busy, setBusy] = useState(false);

  // complete form
  const [notes, setNotes] = useState("");
  const [topics, setTopics] = useState("");
  // reschedule form
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const openModal = (cls: ClassRow, m: "complete" | "reschedule" | "cancel") => {
    setActive(cls);
    setMode(m);
    setNotes(cls.notes ?? "");
    setTopics(cls.topics.join(", "));
    setDate(dateStr(cls.date));
    setStartTime(cls.startTime);
    setEndTime(cls.endTime);
  };

  const closeModal = () => {
    if (busy) return;
    setActive(null);
    setMode(null);
  };

  const send = async (body: Record<string, unknown>) => {
    if (!active) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/classes/${active.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error("Could not update the class", data.error);
        return;
      }
      toast.success(
        mode === "complete" ? "Class marked complete" : mode === "cancel" ? "Class cancelled" : "Class rescheduled"
      );
      setActive(null);
      setMode(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const submitModal = () => {
    if (mode === "complete") {
      return send({
        action: "complete",
        notes,
        topics: topics.split(",").map((t) => t.trim()).filter(Boolean),
      });
    }
    if (mode === "cancel") return send({ action: "cancel" });
    if (mode === "reschedule") return send({ action: "reschedule", date, startTime, endTime });
  };

  if (classes.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 p-5 text-sm text-slate-600">
        No classes yet.
      </p>
    );
  }

  return (
    <>
      <ul className="divide-y divide-slate-100">
        {classes.map((c) => (
          <li key={c.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                <CalendarDays className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {dayLabel(c.date)} · {timeLabel(c.startTime)} - {timeLabel(c.endTime)}
                </p>
                <p className="text-xs text-slate-500">
                  {c.subject} · {c.studentName}
                  {showTutor && c.tutorName ? ` · ${c.tutorName}` : ""}
                </p>
                {c.topics.length > 0 && (
                  <p className="mt-1 text-xs text-slate-600">Topics: {c.topics.join(", ")}</p>
                )}
                {c.notes && <p className="mt-0.5 text-xs text-slate-600">Notes: {c.notes}</p>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", statusStyles[c.status] ?? "bg-slate-100 text-slate-700")}>
                {c.status === "scheduled" && <Clock className="h-3 w-3" />}
                {c.status === "completed" && <CheckCircle2 className="h-3 w-3" />}
                {c.status === "cancelled" && <XCircle className="h-3 w-3" />}
                {c.status}
              </span>
              {allowActions && c.status !== "completed" && c.status !== "cancelled" && (
                <>
                  <Button size="sm" onClick={() => openModal(c, "complete")}>Complete</Button>
                  <Button size="sm" variant="outline" onClick={() => openModal(c, "reschedule")}>Reschedule</Button>
                  <Button size="sm" variant="ghost" onClick={() => openModal(c, "cancel")}>Cancel</Button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={!!active && mode !== null}
        onClose={closeModal}
        title={
          mode === "complete" ? "Mark class complete" : mode === "cancel" ? "Cancel this class?" : "Reschedule class"
        }
        footer={
          <>
            <Button variant="ghost" onClick={closeModal} disabled={busy}>Close</Button>
            <Button variant={mode === "cancel" ? "danger" : "primary"} onClick={submitModal} loading={busy}>
              {mode === "complete" ? "Save and complete" : mode === "cancel" ? "Cancel class" : "Save new time"}
            </Button>
          </>
        }
      >
        {active && mode === "complete" && (
          <div className="space-y-3">
            <FormInput label="Topics covered" placeholder="e.g. Quadratic equations, Exercise 4.2" value={topics} onChange={(e) => setTopics(e.target.value)} />
            <FormTextarea label="Class notes" placeholder="How did the class go? What should the student revise?" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        )}
        {active && mode === "reschedule" && (
          <div className="space-y-3">
            <FormInput label="New date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <FormInput label="Start time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              <FormInput label="End time" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
        )}
        {active && mode === "cancel" && (
          <p className="text-sm text-slate-600">
            {dayLabel(active.date)} at {timeLabel(active.startTime)} for {active.studentName} will be cancelled.
            You can schedule a new class from the booking.
          </p>
        )}
      </Modal>
    </>
  );
}

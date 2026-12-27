"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FormInput, FormSelect } from "@/components/ui/FormFields";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

const WEEKDAYS = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
  { value: 0, label: "Sun" },
];

export default function ClassScheduleForm({
  bookingId,
  subjects,
  defaultWeekdays,
}: {
  bookingId: string;
  subjects: string[];
  defaultWeekdays: number[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("17:00");
  const [endTime, setEndTime] = useState("18:00");
  const [subject, setSubject] = useState(subjects[0] ?? "Class");
  const [weeks, setWeeks] = useState("4");
  const [days, setDays] = useState<number[]>(defaultWeekdays);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleDay = (d: number) => {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const submit = async () => {
    setError(null);
    if (!startDate) return setError("Pick a start date.");
    if (days.length === 0) return setError("Pick at least one day.");
    setBusy(true);
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          startDate,
          weekdays: days,
          startTime,
          endTime,
          subject,
          weeks: parseInt(weeks, 10),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not create the classes.");
        return;
      }
      toast.success("Classes scheduled", `${data.created} class(es) created${data.skipped ? `, ${data.skipped} skipped (already booked)` : ""}.`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <FormInput label="Start date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
        <FormInput label="Start time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
        <FormInput label="End time" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
        <FormSelect label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
          {subjects.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </FormSelect>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">Repeat on</p>
          <div className="flex flex-wrap gap-1.5">
            {WEEKDAYS.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => toggleDay(d.value)}
                className={cn(
                  "h-9 w-11 rounded-lg border text-xs font-semibold transition",
                  days.includes(d.value)
                    ? "border-primary-500 bg-primary-50 text-primary-700"
                    : "border-slate-300 text-slate-600 hover:bg-slate-50"
                )}
                aria-pressed={days.includes(d.value)}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div className="w-28">
          <FormSelect label="Weeks" value={weeks} onChange={(e) => setWeeks(e.target.value)}>
            {["1", "2", "3", "4", "6", "8"].map((w) => (
              <option key={w} value={w}>{w} week{w === "1" ? "" : "s"}</option>
            ))}
          </FormSelect>
        </div>
        <Button onClick={submit} loading={busy}>Generate schedule</Button>
      </div>
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      <p className="text-xs text-slate-500">
        Recurring classes are created for the selected days and weeks. There is no extra charge for rescheduling classes.
      </p>
    </div>
  );
}

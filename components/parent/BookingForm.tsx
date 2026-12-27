"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

type Plan = { plan: string; label: string; description: string; features: string[] };
type Schedule = { daysPerWeek: number; hoursPerClass: number };

export default function BookingForm({
  matchId,
  mode,
  plans,
  schedules,
  priceMap,
  defaultStartDate,
}: {
  matchId: string;
  mode: "home" | "online";
  plans: Plan[];
  schedules: Schedule[];
  priceMap: Record<string, number>;
  defaultStartDate: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [plan, setPlan] = useState(plans[1]?.plan ?? plans[0]?.plan ?? "ADVANCE");
  const [schedule, setSchedule] = useState<Schedule>(schedules[0]);
  const [startDate, setStartDate] = useState(defaultStartDate);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const price = useMemo(
    () => priceMap[`${schedule.daysPerWeek}|${schedule.hoursPerClass}|${plan}`] ?? 0,
    [priceMap, schedule, plan]
  );

  const submit = async () => {
    setError(null);
    if (!startDate) return setError("Pick a start date.");
    if (!price) return setError("No price for this option. Pick another option.");
    setBusy(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          plan,
          mode,
          daysPerWeek: schedule.daysPerWeek,
          hoursPerClass: schedule.hoursPerClass,
          startDate,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not create the booking. Please try again.");
        return;
      }
      toast.success("Booking confirmed!", "Your classes are booked.");
      router.push(`/parent-dashboard/bookings?created=${data.bookingId}`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">1. Pick a plan</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {plans.map((p) => (
              <button
                key={p.plan}
                type="button"
                onClick={() => setPlan(p.plan)}
                className={cn(
                  "rounded-xl border p-4 text-left transition",
                  plan === p.plan
                    ? "border-primary-500 bg-primary-50 ring-2 ring-primary-200"
                    : "border-slate-200 hover:border-primary-300"
                )}
              >
                <p className="text-sm font-bold text-slate-900">{p.label}</p>
                <p className="mt-1 text-xs text-slate-600">{p.description}</p>
                <p className="mt-2 text-lg font-extrabold text-primary-700">
                  {formatCurrency(priceMap[`${schedule.daysPerWeek}|${schedule.hoursPerClass}|${p.plan}`] ?? 0)}
                  <span className="text-xs font-medium text-slate-500"> /month</span>
                </p>
                <ul className="mt-2 space-y-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-1.5 text-xs text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-3 w-3 flex-shrink-0 text-emerald-600" /> {f}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-lg font-bold text-slate-900">2. Pick the schedule</h2>
          <p className="mt-1 text-xs text-slate-500">
            Mode: {mode === "online" ? "Online classes" : "Classes at your home"}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {schedules.map((s) => {
              const selected = s.daysPerWeek === schedule.daysPerWeek && s.hoursPerClass === schedule.hoursPerClass;
              return (
                <button
                  key={`${s.daysPerWeek}-${s.hoursPerClass}`}
                  type="button"
                  onClick={() => setSchedule(s)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm font-medium transition",
                    selected
                      ? "border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-200"
                      : "border-slate-300 text-slate-700 hover:bg-slate-50"
                  )}
                >
                  {s.daysPerWeek} days/week · {s.hoursPerClass}h
                </button>
              );
            })}
          </div>

          <div className="mt-4 max-w-xs">
            <label htmlFor="start-date" className="mb-1 block text-sm font-medium text-slate-700">
              Start date
            </label>
            <input
              id="start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="text-sm text-slate-600">Monthly fee</p>
            <p className="text-2xl font-extrabold text-slate-900">
              {formatCurrency(price)}
              <span className="text-sm font-medium text-slate-500"> /month</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {plans.find((p) => p.plan === plan)?.label} plan · {schedule.daysPerWeek} classes/week ·{" "}
              {schedule.hoursPerClass}h per class
            </p>
          </div>
          <Button variant="accent" size="lg" onClick={submit} loading={busy}>
            Confirm booking
          </Button>
        </CardContent>
      </Card>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

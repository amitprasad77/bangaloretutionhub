"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

const CLASSES = [
  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6",
  "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12", "Degree Courses",
];
const BOARDS = ["CBSE", "ICSE", "IGCSE", "IB", "Karnataka State Board", "NIOS"];
const SUBJECTS = [
  "Maths", "Science", "Physics", "Chemistry", "Biology", "English",
  "Social Science", "Hindi", "Kannada", "Computers",
  "Accounts", "Economics", "Business Studies",
];
const AREAS = [
  "Whitefield", "Marathahalli", "Bellandur", "Sarjapur Road", "HSR Layout",
  "Koramangala", "Indiranagar", "Jayanagar", "Electronic City", "Yelahanka",
  "BTM Layout", "JP Nagar", "Bannerghatta Road", "Other",
];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const inputCls =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";
const labelCls = "mb-2 block text-sm font-bold text-slate-800 dark:text-slate-100";

export default function ParentEnquiryForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [form, setForm] = useState({
    parentName: "",
    parentPhone: "",
    parentEmail: "",
    studentName: "",
    className: "Class 10",
    board: "CBSE",
    subjects: [] as string[],
    area: "Koramangala",
    preferredDays: [] as string[],
    preferredTime: "",
    mode: "home",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const cls = params.get("class");
    const sub = params.get("subject");
    const area = params.get("area");
    const board = params.get("board");
    const course = params.get("course");
    setForm((prev) => ({
      ...prev,
      className: cls ? (cls === "Degree Courses" ? "Degree Courses" : `Class ${cls}`) : prev.className,
      subjects: sub && sub !== "all subjects" ? [sub] : prev.subjects,
      area: area && area !== "Bangalore" ? area : prev.area,
      board: board && BOARDS.includes(board) ? board : prev.board,
      notes: course ? `I'm interested in the ${course}.` : prev.notes,
    }));
  }, [params]);

  const toggle = (key: "subjects" | "preferredDays", value: string) =>
    setForm((prev) => {
      const list = prev[key];
      return { ...prev, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] };
    });

  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.parentName || !form.parentPhone || form.subjects.length === 0) {
      setError("Please add your name, phone number and at least one subject.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, className: form.className }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit enquiry");
      }
      router.push("/thank-you");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit enquiry");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8 text-center">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
          Parent Enquiry
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Request a home tutor
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Tell us your child&apos;s class, board, subjects and locality. We shortlist home or online
          tutors and arrange a free demo class.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/40 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/20 sm:p-9"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="parentName">
              Parent&apos;s name <span className="text-red-500">*</span>
            </label>
            <input
              id="parentName"
              className={inputCls}
              value={form.parentName}
              onChange={(e) => set("parentName", e.target.value)}
              placeholder="e.g. Priya Sharma"
              required
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="parentPhone">
              Phone / WhatsApp <span className="text-red-500">*</span>
            </label>
            <input
              id="parentPhone"
              type="tel"
              className={inputCls}
              value={form.parentPhone}
              onChange={(e) => set("parentPhone", e.target.value)}
              placeholder="10-digit mobile number"
              required
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="parentEmail">
              Email <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="parentEmail"
              type="email"
              className={inputCls}
              value={form.parentEmail}
              onChange={(e) => set("parentEmail", e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="studentName">
              Student&apos;s name <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="studentName"
              className={inputCls}
              value={form.studentName}
              onChange={(e) => set("studentName", e.target.value)}
              placeholder="Child's name"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="className">
              Class <span className="text-red-500">*</span>
            </label>
            <select
              id="className"
              className={inputCls}
              value={form.className}
              onChange={(e) => set("className", e.target.value)}
            >
              {CLASSES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="board">
              Board <span className="text-red-500">*</span>
            </label>
            <select
              id="board"
              className={inputCls}
              value={form.board}
              onChange={(e) => set("board", e.target.value)}
            >
              {BOARDS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className={labelCls}>
            Subjects needed <span className="text-red-500">*</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((s) => {
              const on = form.subjects.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggle("subjects", s)}
                  aria-pressed={on}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    on
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="area">
              Locality / Area <span className="text-red-500">*</span>
            </label>
            <select
              id="area"
              className={inputCls}
              value={form.area}
              onChange={(e) => set("area", e.target.value)}
            >
              {AREAS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="preferredTime">
              Preferred time <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="preferredTime"
              className={inputCls}
              value={form.preferredTime}
              onChange={(e) => set("preferredTime", e.target.value)}
              placeholder="e.g. 5:00 PM – 6:00 PM"
            />
          </div>
        </div>

        <div>
          <span className={labelCls}>
            Tuition mode <span className="text-red-500">*</span>
          </span>
          <div className="flex flex-wrap gap-3">
            {[
              { value: "home", label: "At home" },
              { value: "online", label: "Online" },
            ].map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => set("mode", m.value)}
                aria-pressed={form.mode === m.value}
                className={`rounded-xl border-2 px-6 py-3 text-sm font-bold transition ${
                  form.mode === m.value
                    ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className={labelCls}>
            Preferred days <span className="font-normal text-slate-400">(optional)</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((d) => {
              const on = form.preferredDays.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggle("preferredDays", d)}
                  aria-pressed={on}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    on
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  }`}
                >
                  {d.slice(0, 3)}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className={labelCls} htmlFor="notes">
            Anything else? <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea
            id="notes"
            rows={3}
            className={inputCls}
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Any special request, exam target or schedule preference"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Request a free demo"}
          </button>
          <a
            href="https://wa.me/917525864470"
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-sm font-bold text-green-700 underline-offset-4 hover:underline dark:text-green-400"
          >
            Or WhatsApp us: +91 75258 64470 / +91 62011 67558
          </a>
        </div>
      </form>
    </div>
  );
}

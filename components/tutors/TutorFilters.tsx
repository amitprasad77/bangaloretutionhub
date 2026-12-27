import Link from "next/link";
import { inputClasses } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export type TutorFilterValues = {
  subject?: string;
  board?: string;
  area?: string;
  mode?: string;
  minExp?: string;
  minRating?: string;
  sort?: string;
};

export default function TutorFilters({
  options,
  values,
}: {
  options: { subjects: string[]; areas: string[]; boards: { value: string; label: string }[] };
  values: TutorFilterValues;
}) {
  const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500";
  const selectCls = `${inputClasses} h-10`;

  return (
    <form method="GET" action="/tutors" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className={labelCls} htmlFor="f-subject">Subject</label>
          <select id="f-subject" name="subject" defaultValue={values.subject ?? ""} className={selectCls}>
            <option value="">All subjects</option>
            {options.subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-board">Board</label>
          <select id="f-board" name="board" defaultValue={values.board ?? ""} className={selectCls}>
            <option value="">All boards</option>
            {options.boards.map((b) => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-area">Area</label>
          <select id="f-area" name="area" defaultValue={values.area ?? ""} className={selectCls}>
            <option value="">All areas</option>
            {options.areas.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-mode">Class mode</label>
          <select id="f-mode" name="mode" defaultValue={values.mode ?? ""} className={selectCls}>
            <option value="">Home or online</option>
            <option value="home">Home tuition</option>
            <option value="online">Online class</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-exp">Experience</label>
          <select id="f-exp" name="minExp" defaultValue={values.minExp ?? ""} className={selectCls}>
            <option value="">Any experience</option>
            <option value="3">3+ years</option>
            <option value="5">5+ years</option>
            <option value="8">8+ years</option>
            <option value="10">10+ years</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-rating">Rating</label>
          <select id="f-rating" name="minRating" defaultValue={values.minRating ?? ""} className={selectCls}>
            <option value="">Any rating</option>
            <option value="4">4.0 and above</option>
            <option value="4.5">4.5 and above</option>
            <option value="4.8">4.8 and above</option>
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="f-sort">Sort by</label>
          <select id="f-sort" name="sort" defaultValue={values.sort ?? "rating"} className={selectCls}>
            <option value="rating">Top rated</option>
            <option value="experience">Most experienced</option>
            <option value="distance">Nearest to area</option>
          </select>
        </div>
        <div className="flex items-end gap-2">
          <Button type="submit" className="flex-1">Apply filters</Button>
          <Link
            href="/tutors"
            className="inline-flex h-10 items-center justify-center rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Clear
          </Link>
        </div>
      </div>
    </form>
  );
}

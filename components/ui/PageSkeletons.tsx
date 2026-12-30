import { cn } from "@/lib/utils";

function Bar({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-slate-200 dark:bg-slate-800", className)}
    />
  );
}

function Status({ label = "Loading page" }: { label?: string }) {
  return (
    <span role="status" aria-live="polite" className="sr-only">
      {label}
    </span>
  );
}

function SiteHeaderSkeleton() {
  return (
    <header
      aria-hidden="true"
      className="flex h-20 items-center justify-between gap-4 border-b border-slate-200/70 bg-white px-4 sm:px-8 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-3">
        <Bar className="h-10 w-10 rounded-full" />
        <div className="space-y-2">
          <Bar className="h-4 w-32" />
          <Bar className="h-2.5 w-20" />
        </div>
      </div>
      <div className="hidden items-center gap-6 lg:flex">
        <Bar className="h-4 w-16" />
        <Bar className="h-4 w-20" />
        <Bar className="h-4 w-14" />
        <Bar className="h-4 w-24" />
      </div>
      <Bar className="h-10 w-28 rounded-full sm:w-36" />
    </header>
  );
}

function SiteFooterSkeleton() {
  return (
    <footer
      aria-hidden="true"
      className="border-t border-slate-200 bg-slate-50 px-4 py-12 sm:px-8 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Bar className="h-10 w-10 rounded-full" />
            <Bar className="h-4 w-36" />
          </div>
          <Bar className="h-3 w-full" />
          <Bar className="h-3 w-5/6" />
          <Bar className="h-3 w-2/3" />
        </div>
        {[0, 1, 2].map((col) => (
          <div key={col} className="space-y-3">
            <Bar className="h-4 w-24" />
            <Bar className="h-3 w-28" />
            <Bar className="h-3 w-24" />
            <Bar className="h-3 w-32" />
            <Bar className="h-3 w-20" />
          </div>
        ))}
      </div>
    </footer>
  );
}

export function SitePageSkeleton() {
  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Status />
      <SiteHeaderSkeleton />
      <main aria-hidden="true" className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-8">
        <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="space-y-5">
            <Bar className="h-5 w-44 rounded-full" />
            <div className="space-y-3">
              <Bar className="h-10 w-full sm:h-12" />
              <Bar className="h-10 w-4/5 sm:h-12" />
            </div>
            <Bar className="h-4 w-full" />
            <Bar className="h-4 w-11/12" />
            <Bar className="h-4 w-3/4" />
            <div className="flex flex-wrap gap-3 pt-2">
              <Bar className="h-12 w-40 rounded-full" />
              <Bar className="h-12 w-36 rounded-full" />
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200 p-6 dark:border-slate-800">
            <Bar className="mb-5 h-52 w-full rounded-2xl" />
            <div className="space-y-3">
              <Bar className="h-4 w-2/3" />
              <Bar className="h-3 w-full" />
              <Bar className="h-3 w-4/5" />
            </div>
          </div>
        </section>
        <section className="space-y-6">
          <div className="space-y-3">
            <Bar className="h-4 w-28 rounded-full" />
            <Bar className="h-8 w-72 max-w-full" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((card) => (
              <div
                key={card}
                className="space-y-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-800"
              >
                <Bar className="h-10 w-10 rounded-xl" />
                <Bar className="h-5 w-2/3" />
                <Bar className="h-3 w-full" />
                <Bar className="h-3 w-5/6" />
                <Bar className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        </section>
        <section className="grid gap-6 rounded-3xl border border-slate-200 p-6 sm:p-10 lg:grid-cols-2 dark:border-slate-800">
          <div className="space-y-4">
            <Bar className="h-8 w-3/4" />
            <Bar className="h-4 w-full" />
            <Bar className="h-4 w-5/6" />
            <Bar className="h-11 w-40 rounded-full" />
          </div>
          <div className="space-y-3">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Bar className="h-8 w-8 rounded-full" />
                <Bar className="h-4 flex-1" />
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooterSkeleton />
    </div>
  );
}

export function CrashCourseSkeleton() {
  return (
    <div className="min-h-screen bg-stone-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Status label="Loading crash courses" />
      <SiteHeaderSkeleton />
      <main aria-hidden="true" className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-8">
        <section className="space-y-5">
          <Bar className="h-7 w-52 rounded-full" />
          <div className="space-y-3">
            <Bar className="h-10 w-full max-w-2xl sm:h-12" />
            <Bar className="h-10 w-3/4 max-w-xl sm:h-12" />
          </div>
          <Bar className="h-4 w-full max-w-2xl" />
          <Bar className="h-4 w-5/6 max-w-xl" />
          <div className="flex flex-wrap gap-3 pt-1">
            <Bar className="h-12 w-48 rounded-2xl" />
            <Bar className="h-12 w-40 rounded-2xl" />
          </div>
        </section>
        <section className="grid gap-6 lg:grid-cols-2">
          {[0, 1, 2, 3].map((card) => (
            <div
              key={card}
              className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start gap-4">
                <Bar className="h-12 w-12 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <Bar className="h-3 w-24" />
                  <Bar className="h-6 w-2/3" />
                  <Bar className="h-3 w-40" />
                </div>
              </div>
              <Bar className="h-4 w-full" />
              <Bar className="h-4 w-5/6" />
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex items-center gap-2.5">
                  <Bar className="h-4 w-4 rounded-full" />
                  <Bar className="h-3 flex-1" />
                </div>
              ))}
              <Bar className="h-11 w-36 rounded-xl" />
            </div>
          ))}
        </section>
      </main>
      <SiteFooterSkeleton />
    </div>
  );
}

export function FormPageSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Status label="Loading form" />
      <SiteHeaderSkeleton />
      <main className="mx-auto px-4 py-12 sm:px-8">
        <div className={cn("mx-auto space-y-6", wide ? "max-w-3xl" : "max-w-xl")}>
          <div aria-hidden="true" className="space-y-3 text-center">
            <Bar className="mx-auto h-5 w-36 rounded-full" />
            <Bar className="mx-auto h-9 w-80 max-w-full" />
            <Bar className="mx-auto h-4 w-2/3" />
          </div>
          <div
            aria-hidden="true"
            className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
          >
            {[0, 1, 2].map((row) => (
              <div key={row} className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Bar className="h-3 w-24" />
                  <Bar className="h-12 w-full rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Bar className="h-3 w-20" />
                  <Bar className="h-12 w-full rounded-xl" />
                </div>
              </div>
            ))}
            <div className="space-y-2">
              <Bar className="h-3 w-28" />
              <div className="flex flex-wrap gap-2">
                <Bar className="h-10 w-28 rounded-full" />
                <Bar className="h-10 w-32 rounded-full" />
                <Bar className="h-10 w-24 rounded-full" />
              </div>
            </div>
            <div className="space-y-2">
              <Bar className="h-3 w-32" />
              <Bar className="h-28 w-full rounded-xl" />
            </div>
            <Bar className="h-12 w-44 rounded-full" />
          </div>
        </div>
      </main>
      <SiteFooterSkeleton />
    </div>
  );
}

export function TutorLoginSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-2 dark:bg-slate-950 dark:text-slate-100">
      <Status label="Loading tutor login" />
      <aside
        aria-hidden="true"
        className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-950 p-10 lg:flex lg:flex-col lg:justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 animate-pulse rounded-2xl bg-white/20" />
          <div className="space-y-2">
            <div className="h-4 w-40 animate-pulse rounded bg-white/25" />
            <div className="h-2.5 w-24 animate-pulse rounded bg-white/15" />
          </div>
        </div>
        <div className="max-w-md space-y-6">
          <div className="h-4 w-28 animate-pulse rounded-full bg-white/20" />
          <div className="space-y-3">
            <div className="h-11 w-full animate-pulse rounded-lg bg-white/20" />
            <div className="h-11 w-5/6 animate-pulse rounded-lg bg-white/20" />
          </div>
          <div className="h-4 w-full animate-pulse rounded bg-white/10" />
          <div className="space-y-3 pt-4">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <div className="h-5 w-5 animate-pulse rounded-full bg-white/20" />
                <div className="h-3 flex-1 animate-pulse rounded bg-white/15" />
              </div>
            ))}
          </div>
        </div>
        <div className="h-3 w-56 animate-pulse rounded bg-white/15" />
      </aside>
      <div aria-hidden="true" className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between p-6">
          <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-200 lg:hidden dark:bg-slate-800" />
          <div className="ml-auto h-10 w-10 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
        </div>
        <main className="flex flex-1 items-center justify-center px-6 pb-12">
          <div className="w-full max-w-sm space-y-6">
            <div className="space-y-2">
              <div className="h-8 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-64 max-w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="h-12 w-full animate-pulse rounded-xl bg-indigo-200 dark:bg-indigo-900" />
            <div className="h-3 w-64 max-w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="flex justify-between gap-4 pt-4">
              <div className="h-3 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export function TutorDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Status label="Loading tutor dashboard" />
      <SiteHeaderSkeleton />
      <main aria-hidden="true" className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <Bar className="h-4 w-28 rounded-full" />
            <Bar className="h-9 w-64 max-w-full" />
            <Bar className="h-4 w-80 max-w-full" />
          </div>
          <Bar className="h-11 w-32 rounded-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((card) => (
            <div
              key={card}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <Bar className="h-3 w-24" />
              <Bar className="h-8 w-20" />
              <Bar className="h-3 w-32" />
            </div>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <Bar className="h-5 w-40" />
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <Bar className="h-10 w-10 rounded-full" />
                  <div className="space-y-2">
                    <Bar className="h-4 w-36" />
                    <Bar className="h-3 w-24" />
                  </div>
                </div>
                <Bar className="h-8 w-24 rounded-full" />
              </div>
            ))}
          </div>
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <Bar className="h-5 w-32" />
            <Bar className="h-4 w-full" />
            <Bar className="h-4 w-5/6" />
            <Bar className="h-11 w-full rounded-full" />
          </div>
        </div>
      </main>
      <SiteFooterSkeleton />
    </div>
  );
}

export function AdminLoginSkeleton() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Status label="Loading admin login" />
      <div
        aria-hidden="true"
        className="w-full max-w-sm space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="space-y-3">
          <Bar className="h-9 w-44" />
          <Bar className="h-4 w-full" />
        </div>
        <div className="space-y-2">
          <Bar className="h-3 w-20" />
          <Bar className="h-12 w-full rounded-xl" />
        </div>
        <div className="space-y-2">
          <Bar className="h-3 w-24" />
          <Bar className="h-12 w-full rounded-xl" />
        </div>
        <Bar className="h-12 w-full rounded-xl bg-slate-300 dark:bg-slate-700" />
      </div>
    </div>
  );
}

export function TestimonialsSkeleton() {
  return (
    <div className="min-h-screen bg-[#FFF9F1] font-sans text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <Status label="Loading testimonials" />
      <SiteHeaderSkeleton />
      <main aria-hidden="true" className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:py-20">
        <div className="max-w-2xl space-y-3">
          <Bar className="h-3 w-28 rounded-full" />
          <Bar className="h-10 w-80 max-w-full sm:h-11" />
          <Bar className="h-4 w-full" />
          <Bar className="h-4 w-5/6" />
        </div>
        <div className="space-y-4 rounded-3xl border border-amber-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:p-10">
          <Bar className="h-12 w-12 rounded-2xl" />
          <Bar className="h-7 w-64 max-w-full" />
          <div className="space-y-2 pt-1">
            <Bar className="h-4 w-full max-w-2xl" />
            <Bar className="h-4 w-5/6 max-w-xl" />
            <Bar className="h-4 w-2/3 max-w-lg" />
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Bar className="h-12 w-60 rounded-2xl" />
            <Bar className="h-12 w-36 rounded-2xl" />
            <Bar className="h-12 w-44 rounded-2xl" />
          </div>
        </div>
      </main>
      <SiteFooterSkeleton />
    </div>
  );
}

export function AdminPanelSkeleton() {
  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8 text-slate-900 sm:px-8 dark:bg-slate-950 dark:text-slate-100">
      <Status label="Loading admin panel" />
      <div aria-hidden="true" className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-3">
            <Bar className="h-4 w-28 rounded-full" />
            <Bar className="h-9 w-56 max-w-full" />
          </div>
          <div className="flex gap-3">
            <Bar className="h-10 w-28 rounded-full" />
            <Bar className="h-10 w-24 rounded-full" />
          </div>
        </div>
        <div className="flex gap-2">
          <Bar className="h-10 w-24 rounded-full" />
          <Bar className="h-10 w-24 rounded-full" />
          <Bar className="h-10 w-28 rounded-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((card) => (
            <div
              key={card}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <Bar className="h-3 w-24" />
              <Bar className="h-8 w-20" />
            </div>
          ))}
        </div>
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 last:border-0 last:pb-0 dark:border-slate-800"
            >
              <div className="flex items-center gap-3">
                <Bar className="h-11 w-11 rounded-full" />
                <div className="space-y-2">
                  <Bar className="h-4 w-40" />
                  <Bar className="h-3 w-52 max-w-full" />
                </div>
              </div>
              <div className="flex gap-2">
                <Bar className="h-9 w-24 rounded-full" />
                <Bar className="h-9 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

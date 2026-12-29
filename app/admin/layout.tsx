import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | Bangalore Tuition Hub",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {children}
    </div>
  );
}

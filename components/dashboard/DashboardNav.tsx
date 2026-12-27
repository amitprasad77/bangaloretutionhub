"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string };

export default function DashboardNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-1 border-b border-slate-200 bg-white">
      <div className="container-custom flex flex-wrap gap-1">
        {items.map((item) => {
          const active =
            item.href === pathname || (item.href !== "/admin" && item.href !== "/parent-dashboard" && item.href !== "/tutor-dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "border-b-2 px-3 py-3 text-sm font-medium transition",
                active
                  ? "border-primary-600 text-primary-700"
                  : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-primary-50 via-white to-white">
      <div className="container-custom flex h-20 items-center">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-md">
            <GraduationCap className="h-6 w-6" />
          </span>
          <span className="text-lg font-extrabold leading-tight tracking-tight text-primary-950 md:text-xl">
            Bangalore <span className="text-primary-600">Tuition Hub</span>
          </span>
        </Link>
      </div>
      <main className="container-custom flex flex-1 items-start justify-center py-8 sm:py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}

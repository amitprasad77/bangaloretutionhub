import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { SpeedInsights } from "@vercel/speed-insights/next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Best Home Tuition in Bangalore | Bangalore Tuition Hub",
  description:
    "Home tuition in Bangalore for Class 6 to 12 and graduation. Verified home tutors and online classes for CBSE, ICSE, IGCSE, IB and State Board students. Book a free demo class.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}

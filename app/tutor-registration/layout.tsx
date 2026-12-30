import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Become a Home Tutor in Bangalore | Tutor Registration",
  description:
    "Register as a home or online tutor with Bangalore Tuition Hub. Share your subjects, boards and preferred areas in Bangalore to get student enquiries near you.",
  path: "/tutor-registration",
});

export default function TutorRegistrationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

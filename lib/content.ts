import { prisma } from "@/lib/prisma";
import type { AreaItem, FaqItem, ReviewItem, SubjectItem, TutorItem } from "@/lib/types";
import {
  fallbackAreas,
  fallbackFaqs,
  fallbackReviews,
  fallbackSubjects,
  fallbackTutors,
} from "@/lib/fallback-data";

const HOT_AREAS = ["whitefield", "marathahalli", "bellandur", "sarjapur-road"];

const boardLabel: Record<string, string> = {
  CBSE: "CBSE",
  ICSE: "ICSE",
  IGCSE: "IGCSE",
  IB: "IB",
  STATE_BOARD: "State Board",
  NIOS: "NIOS",
};

const modeLabel: Record<string, string> = {
  home: "Home",
  online: "Online",
  both: "Home & Online",
};

export async function getSubjects(): Promise<SubjectItem[]> {
  try {
    const rows = await prisma.subject.findMany({
      orderBy: [{ category: "desc" }, { order: "asc" }],
    });
    if (rows.length === 0) return fallbackSubjects;
    return rows.map((s) => ({
      name: s.name,
      slug: s.slug,
      description: s.description ?? "",
      category: s.category,
    }));
  } catch {
    return fallbackSubjects;
  }
}

export async function getAreas(): Promise<AreaItem[]> {
  try {
    const rows = await prisma.area.findMany({
      orderBy: { name: "asc" },
    });
    if (rows.length === 0) return fallbackAreas;
    const list = rows.map((a) => ({
      name: a.name,
      slug: a.slug,
      hot: HOT_AREAS.includes(a.slug),
    }));
    return [...list.filter((a) => a.hot), ...list.filter((a) => !a.hot)];
  } catch {
    return fallbackAreas;
  }
}

export async function getFaqs(): Promise<FaqItem[]> {
  try {
    const rows = await prisma.fAQ.findMany({
      where: { published: true },
      orderBy: [{ category: "asc" }, { order: "asc" }],
    });
    if (rows.length === 0) return fallbackFaqs;
    return rows.map((f) => ({ question: f.question, answer: f.answer }));
  } catch {
    return fallbackFaqs;
  }
}

export async function getTutors(): Promise<TutorItem[]> {
  try {
    const rows = await prisma.tutorProfile.findMany({
      where: { status: "VERIFIED", isActive: true },
      include: { user: true },
      orderBy: [{ rating: "desc" }, { experience: "desc" }],
      take: 12,
    });
    if (rows.length === 0) return fallbackTutors;
    return rows.map((t) => ({
      id: t.id,
      name: t.user.name,
      subject: t.subjects.slice(0, 2).join(" & ") || "All subjects",
      board: t.boards.map((b) => boardLabel[b] ?? b).join(" / "),
      exp: String(t.experience),
      area: t.areas[0] ?? "Bangalore",
      rating: t.rating,
      mode: modeLabel[t.teachingMode] ?? "Home",
      verified: t.backgroundVerified || t.status === "VERIFIED",
    }));
  } catch {
    return fallbackTutors;
  }
}

export async function getFeaturedReviews(): Promise<ReviewItem[]> {
  try {
    const rows = await prisma.review.findMany({
      where: { featured: true },
      orderBy: { createdAt: "asc" },
      take: 6,
    });
    if (rows.length === 0) return fallbackReviews;
    return rows.map((r) => ({
      name: r.reviewerName,
      role: r.reviewerRole,
      text: r.comment,
    }));
  } catch {
    return fallbackReviews;
  }
}

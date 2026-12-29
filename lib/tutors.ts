import { prisma } from "@/lib/prisma";
import { calculateDistance } from "@/lib/geo";

export const BOARD_LABELS: Record<string, string> = {
  CBSE: "CBSE",
  ICSE: "ICSE",
  IGCSE: "IGCSE",
  IB: "IB",
  STATE_BOARD: "State Board",
  NIOS: "NIOS",
};

export const MODE_LABELS: Record<string, string> = {
  home: "Home",
  online: "Online",
  both: "Home & Online",
};

export type TutorCardData = {
  id: string;
  name: string;
  bio: string | null;
  qualification: string | null;
  subjects: string[];
  boards: string[];
  areas: string[];
  experience: number;
  rating: number;
  totalClasses: number;
  totalReviews: number;
  mode: string;
  verified: boolean;
  profileImage: string | null;
  latitude: number | null;
  longitude: number | null;
  serviceRadius: number;
  distance: number | null;
};

export type TutorForCard = {
  id: string;
  bio: string | null;
  qualification: string | null;
  subjects: string[];
  boards: string[];
  areas: string[];
  experience: number;
  rating: number;
  totalClasses: number;
  totalReviews: number;
  teachingMode: string;
  status: string;
  backgroundVerified: boolean;
  profileImage: string | null;
  latitude: number | null;
  longitude: number | null;
  serviceRadius: number;
  user: { name: string };
};

export function mapTutorCard(t: TutorForCard, userLat?: number | null, userLng?: number | null): TutorCardData {
  let distance: number | null = null;
  if (userLat != null && userLng != null && t.latitude != null && t.longitude != null) {
    distance = calculateDistance(userLat, userLng, t.latitude, t.longitude);
  }
  return {
    id: t.id,
    name: t.user.name,
    bio: t.bio,
    qualification: t.qualification,
    subjects: t.subjects,
    boards: t.boards,
    areas: t.areas,
    experience: t.experience,
    rating: t.rating,
    totalClasses: t.totalClasses,
    totalReviews: t.totalReviews,
    mode: MODE_LABELS[t.teachingMode] ?? t.teachingMode,
    verified: t.backgroundVerified || t.status === "VERIFIED",
    profileImage: t.profileImage,
    latitude: t.latitude,
    longitude: t.longitude,
    serviceRadius: t.serviceRadius,
    distance,
  };
}

export type TutorSearchParams = {
  subject?: string;
  board?: string;
  area?: string;
  mode?: string;
  minExp?: number;
  minRating?: number;
  sort?: string;
  page?: number;
  perPage?: number;
};

export const TUTORS_PER_PAGE = 6;

export async function searchTutors(params: TutorSearchParams) {
  const page = Math.max(1, params.page ?? 1);
  const perPage = params.perPage ?? TUTORS_PER_PAGE;

  const where: Record<string, unknown> = { status: "VERIFIED" as const, isActive: true };
  if (params.subject) where.subjects = { has: params.subject };
  if (params.board) where.boards = { has: params.board };
  if (params.area) where.areas = { has: params.area };
  if (params.mode === "online") where.teachingMode = { in: ["online", "both"] };
  if (params.mode === "home") where.teachingMode = { in: ["home", "both"] };
  if (params.minExp) where.experience = { gte: params.minExp };
  if (params.minRating) where.rating = { gte: params.minRating };

  const sort = params.sort === "experience" || params.sort === "distance" ? params.sort : "rating";

  const rows = await prisma.tutorProfile.findMany({
    where,
    include: { user: { select: { name: true } } },
    orderBy:
      sort === "experience"
        ? [{ experience: "desc" }, { rating: "desc" }]
        : [{ rating: "desc" }, { experience: "desc" }],
  });

  // Distance from the selected area (or anywhere if no area is selected).
  let originLat: number | null = null;
  let originLng: number | null = null;
  if (params.area) {
    const areaRow = await prisma.area.findUnique({ where: { name: params.area } });
    originLat = areaRow?.latitude ?? null;
    originLng = areaRow?.longitude ?? null;
  }

  let mapped = rows.map((t) => mapTutorCard(t, originLat, originLng));

  if (sort === "distance" && originLat != null && originLng != null) {
    mapped = mapped.sort((a, b) => {
      const da = a.distance ?? Number.MAX_SAFE_INTEGER;
      const db = b.distance ?? Number.MAX_SAFE_INTEGER;
      return da - db || b.rating - a.rating;
    });
  }

  const total = mapped.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;

  return {
    tutors: mapped.slice(start, start + perPage),
    total,
    page: safePage,
    totalPages,
    perPage,
  };
}

export async function getTutorFilterOptions() {
  const [areas, distinct] = await Promise.all([
    prisma.area.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
    prisma.tutorProfile.findMany({ where: { status: "VERIFIED", isActive: true }, select: { subjects: true } }),
  ]);

  const subjectSet = new Set<string>();
  for (const row of distinct) for (const s of row.subjects) subjectSet.add(s);

  return {
    subjects: Array.from(subjectSet).sort(),
    areas: areas.map((a) => a.name),
    boards: Object.entries(BOARD_LABELS).map(([value, label]) => ({ value, label })),
  };
}

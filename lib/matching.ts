/**
 * Subject keyword normalizer. Subject names in the Subject table look like
 * "Mathematics Tuition"; tutor profiles use short names like "Maths".
 */
const SYNONYMS: Record<string, string[]> = {
  mathematics: ["maths", "math", "mathematics"],
  maths: ["maths", "math", "mathematics"],
  math: ["maths", "math", "mathematics"],
  science: ["science", "physics", "chemistry", "biology"],
  social: ["social", "social science", "history", "geography", "civics"],
  accounts: ["accounts", "accountancy", "accounting"],
  economics: ["economics", "economy"],
  business: ["business", "business studies"],
  english: ["english"],
  hindi: ["hindi"],
  physics: ["physics"],
  chemistry: ["chemistry"],
  biology: ["biology"],
};

export function subjectKeywords(subject: string): string[] {
  const base = subject.toLowerCase().replace(/tuition/g, "").trim();
  const words = base.split(/\s+/);
  const keys = new Set<string>();
  for (const w of words) {
    for (const syn of SYNONYMS[w] ?? [w]) keys.add(syn);
  }
  keys.add(base);
  return Array.from(keys);
}

/** True when a subject (e.g. "Mathematics Tuition") matches a tutor subject (e.g. "Maths"). */
export function subjectMatches(wanted: string, tutorSubject: string): boolean {
  const t = tutorSubject.toLowerCase().trim();
  if (!t) return false;
  const keys = subjectKeywords(wanted);
  const base = wanted.toLowerCase().replace(/tuition/g, "").trim();
  if (t.includes(base) || base.includes(t)) return true;
  return keys.some((k) => t.includes(k) || k.includes(t));
}

export type MatchTutorRow = {
  id: string;
  subjects: string[];
  boards: string[];
  areas: string[];
  latitude: number | null;
  longitude: number | null;
  serviceRadius: number;
  rating: number;
  experience: number;
  teachingMode: string;
  user: { name: string };
  enquiryMatches?: { enquiryId: string }[];
};

export type ScoredTutor = {
  tutorId: string;
  name: string;
  score: number;
  reasons: string[];
  subjects: string[];
  boards: string[];
  areas: string[];
  rating: number;
  experience: number;
  teachingMode: string;
};

export function scoreTutorForEnquiry(
  tutor: MatchTutorRow,
  enquiry: {
    subjects: string[];
    board: string;
    area: string;
    mode: string;
  },
  distanceKm: number | null
): ScoredTutor | null {
  const reasons: string[] = [];
  let score = 0;

  const matchedSubjects = enquiry.subjects.filter((s) => tutor.subjects.some((ts) => subjectMatches(s, ts)));
  if (matchedSubjects.length === 0) return null;
  score += matchedSubjects.length * 40;
  reasons.push(`Teaches ${matchedSubjects.join(", ")}`);

  if (tutor.boards.includes(enquiry.board as never)) {
    score += 20;
    reasons.push(`Handles ${enquiry.board}`);
  }

  const areaMatch = tutor.areas.some((a) => a.toLowerCase() === enquiry.area.toLowerCase());
  if (areaMatch) {
    score += 25;
    reasons.push(`Teaches in ${enquiry.area}`);
  } else if (distanceKm != null) {
    if (distanceKm <= tutor.serviceRadius) {
      const bonus = Math.max(8, Math.round(20 - distanceKm));
      score += bonus;
      reasons.push(`${distanceKm} km away (within travel radius)`);
    } else {
      score -= 10;
    }
  }

  if (enquiry.mode === "online" && (tutor.teachingMode === "online" || tutor.teachingMode === "both")) {
    score += 10;
    reasons.push("Online classes available");
  } else if (enquiry.mode === "home" && (tutor.teachingMode === "home" || tutor.teachingMode === "both")) {
    score += 10;
    reasons.push("Home visits available");
  } else {
    score -= 15;
  }

  score += Math.round(tutor.rating * 4);
  score += Math.min(tutor.experience, 15);
  reasons.push(`${tutor.rating.toFixed(1)} rating, ${tutor.experience} yrs experience`);

  return {
    tutorId: tutor.id,
    name: tutor.user.name,
    score: Math.max(0, score),
    reasons,
    subjects: tutor.subjects,
    boards: tutor.boards,
    areas: tutor.areas,
    rating: tutor.rating,
    experience: tutor.experience,
    teachingMode: tutor.teachingMode,
  };
}

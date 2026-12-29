export type PlanId = "foundation" | "advance" | "elite";
export type GradeGroup =
  | "Grades 1–5"
  | "Grade 6"
  | "Grade 7"
  | "Grade 8"
  | "Grade 9"
  | "Grade 10"
  | "Grade 11"
  | "Grade 12"
  | "Degree";

const GROUPS: GradeGroup[] = [
  "Grades 1–5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
  "Grade 11",
  "Grade 12",
  "Degree",
];

const GRADE_6_AND_UP = GROUPS.slice(GROUPS.indexOf("Grade 6"));
const UP_TO_GRADE_10 = GROUPS.slice(0, GROUPS.indexOf("Grade 11"));

const round50 = (n: number) => Math.round(n / 50) * 50;
const roundUp = (n: number) => Math.round((n * 5) / 3 / 50) * 50;

const make3 = (a: number, b: number, c: number) => ({
  "3_1.0": a,
  "3_1.5": b,
  "3_2.0": c,
  "5_1.0": roundUp(a),
  "5_1.5": roundUp(b),
  "5_2.0": roundUp(c),
});

const makeSenior = (p: { "3_1.5": number; "3_2.0": number; "5_1.5": number; "5_2.0": number }) => {
  const oneHour = Math.round(p["3_1.5"] / 1.5 / 50) * 50;
  return { "3_1.0": oneHour, "5_1.0": roundUp(oneHour), ...p };
};

export const ADVANCE_PRICES: Record<GradeGroup, Record<string, number>> = {
  "Grades 1–5": make3(4500, 6750, 9000),
  "Grade 6": make3(5500, 6750, 7800),
  "Grade 7": make3(6000, 7200, 8500),
  "Grade 8": make3(5700, 7500, 9000),
  "Grade 9": make3(6500, 8000, 9500),
  "Grade 10": make3(7000, 8500, 10200),
  "Grade 11": makeSenior({ "3_1.5": 9500, "3_2.0": 11200, "5_1.5": 12500, "5_2.0": 14500 }),
  "Grade 12": makeSenior({ "3_1.5": 10500, "3_2.0": 12500, "5_1.5": 14000, "5_2.0": 16000 }),
  Degree: makeSenior({ "3_1.5": 11000, "3_2.0": 13000, "5_1.5": 15000, "5_2.0": 17500 }),
};

export const PLAN_MULTIPLIERS: Record<PlanId, number> = {
  foundation: 0.82,
  advance: 1,
  elite: 1.35,
};

export const BOARD_MULTIPLIERS: Record<string, number> = {
  CBSE: 1,
  ICSE: 1,
  IGCSE: 1.25,
  IB: 1.4,
  StateBoard: 1,
  NIOS: 1,
};

export const AVAILABILITY: Record<
  PlanId,
  { combo: string; groups: GradeGroup[] }[]
> = {
  foundation: [
    { combo: "3_1.5", groups: GRADE_6_AND_UP },
    { combo: "3_2.0", groups: GRADE_6_AND_UP },
    { combo: "5_1.5", groups: GRADE_6_AND_UP },
    { combo: "5_2.0", groups: GRADE_6_AND_UP },
  ],
  advance: [
    { combo: "3_1.0", groups: UP_TO_GRADE_10 },
    { combo: "3_1.5", groups: GROUPS },
    { combo: "3_2.0", groups: GROUPS },
    { combo: "5_1.0", groups: UP_TO_GRADE_10 },
    { combo: "5_1.5", groups: GROUPS },
    { combo: "5_2.0", groups: GROUPS },
  ],
  elite: [
    { combo: "3_1.0", groups: GROUPS },
    { combo: "3_1.5", groups: GROUPS },
    { combo: "5_1.0", groups: GROUPS },
    { combo: "5_1.5", groups: GROUPS },
  ],
};

export const ONBOARDING_FEE_PERCENT = 59;

export const PLAN_META: Record<
  PlanId,
  {
    id: PlanId;
    title: string;
    homeTitle: string;
    shortTitle: string;
    badge?: string;
    years: string;
    list: string[];
    none: string;
    cardBenefits: string[];
    defaultSchedule: { days: number; hours: number };
    theme: "steel" | "brass" | "black";
  }
> = {
  foundation: {
    id: "foundation",
    title: "Foundation Plan",
    homeTitle: "Foundation Starter",
    shortTitle: "Foundation",
    badge: "SAVE UP TO 18%",
    years: "0 to 2 years",
    list: ["Homework support", "Background-verified tutor"],
    none: "This plan starts at Class 6.",
    cardBenefits: [
      "Tutor Experience: 0–2 Years",
      "Beginner-Friendly Tutors",
      "Background Verified Tutors",
      "Homework Support",
      "Tutor Replacement Within 2 Weeks",
    ],
    defaultSchedule: { days: 5, hours: 1.5 },
    theme: "steel",
  },
  advance: {
    id: "advance",
    title: "Advance Growth Plan",
    homeTitle: "Advance Growth",
    shortTitle: "Advance Growth",
    badge: "Most recommended",
    years: "2 to 5 years",
    list: ["A test or assignment every month", "Tutor from 5 to 8 km around you"],
    none: "",
    cardBenefits: [
      "Tutor Experience: 2–5 Years",
      "Complete Background Verified Tutors",
      "Academic Strategy, Deadlines & Monthly Internal Test/Assignment",
      "Tutor Allocation (5–8 km)",
      "Tutor Replacement Within 2–4 Days",
    ],
    defaultSchedule: { days: 3, hours: 2 },
    theme: "brass",
  },
  elite: {
    id: "elite",
    title: "Elite Mentor Plan",
    homeTitle: "Elite Premium",
    shortTitle: "Elite Mentor",
    badge: "Premium Mentors",
    years: "5 to 12 years",
    list: [
      "A test or assignment every two weeks",
      "Doubts answered on WhatsApp",
      "Nearest tutor first",
    ],
    none: "",
    cardBenefits: [
      "Tutor Experience: 5.1–12 Years",
      "Priority Tutor Allocation",
      "Online Academic Doubt Support",
      "Bi-Weekly Test/Assignment",
      "Priority Tutor Replacement",
      "Attendance & Compensation Access",
    ],
    defaultSchedule: { days: 3, hours: 1 },
    theme: "black",
  },
};

export const PLAN_IDS: PlanId[] = ["foundation", "advance", "elite"];

export function toGradeGroup(grade: string): GradeGroup | null {
  if (/^Grade\s+\d+$/i.test(grade)) return grade.replace(/^Grade\s+/i, "Grade ") as GradeGroup;
  if (grade === "Grades 1–5" || grade === "Grades 1-5" || grade === "1-5" || grade === "1–5") {
    return "Grades 1–5";
  }
  if (/^[1-5]$/.test(grade)) return "Grades 1–5";
  if (/^(6|7|8|9|10|11|12)$/.test(grade)) return `Grade ${grade}` as GradeGroup;
  if (grade === "Degree" || grade === "Degree Courses" || /degree/i.test(grade)) return "Degree";
  return null;
}

export function toBoardKey(board: string): keyof typeof BOARD_MULTIPLIERS {
  const b = board.replace(/\s+/g, "");
  if (b.includes("CBSE")) return "CBSE";
  if (b.includes("ICSE") || b.includes("ISC")) return "ICSE";
  if (b.includes("IGCSE")) return "IGCSE";
  if (b.includes("IB")) return "IB";
  if (b.includes("StateBoard") || b.includes("PUC") || b.includes("State")) return "StateBoard";
  if (b.includes("NIOS")) return "NIOS";
  return "CBSE";
}

export function roundTo(n: number, step: number) {
  return Math.round(n / step) * step;
}

function applyMode(price: number, online: boolean) {
  return online ? roundTo(price * 0.7, 50) : roundTo(price, 50);
}

export function boardMultiplier(board: string) {
  return BOARD_MULTIPLIERS[toBoardKey(board)] ?? 1;
}

export function comboKey(days: number, hours: number) {
  return `${days}_${Number(hours).toFixed(1)}`;
}

export function isComboAvailable(plan: PlanId, grade: string, days: number, hours: number) {
  const group = toGradeGroup(grade);
  if (!group) return false;
  const entry = AVAILABILITY[plan].find((a) => a.combo === comboKey(days, hours));
  return !!entry && entry.groups.includes(group);
}

export function calcPrice(
  plan: PlanId,
  grade: string,
  board: string,
  days: number,
  hours: number,
  online: boolean
): number | null {
  if (!isComboAvailable(plan, grade, days, hours)) return null;
  const group = toGradeGroup(grade);
  if (!group) return null;
  const base = ADVANCE_PRICES[group][comboKey(days, hours)];
  if (typeof base !== "number") return null;
  return applyMode(base * boardMultiplier(board) * PLAN_MULTIPLIERS[plan], online);
}

export function advanceListPrice(
  grade: string,
  board: string,
  days: number,
  hours: number,
  online: boolean
): number | null {
  const group = toGradeGroup(grade);
  if (!group) return null;
  if (!isComboAvailable("advance", grade, days, hours)) return null;
  const base = ADVANCE_PRICES[group][comboKey(days, hours)];
  if (typeof base !== "number") return null;
  return applyMode(base * boardMultiplier(board), online);
}

export function availableOptions(plan: PlanId, grade: string, board: string, online: boolean) {
  const group = toGradeGroup(grade);
  if (!group) return [];
  return AVAILABILITY[plan]
    .filter((a) => a.groups.includes(group))
    .map(({ combo }) => {
      const [days, hours] = combo.split("_").map(Number);
      const price = calcPrice(plan, grade, board, days, hours, online);
      return { days, hours, price };
    })
    .filter((o): o is { days: number; hours: number; price: number } => typeof o.price === "number");
}

export function minPlanFee(
  plan: PlanId,
  grade: string,
  board: string,
  online: boolean
): number | null {
  const options = availableOptions(plan, grade, board, online);
  if (!options.length) return null;
  return Math.min(...options.map((o) => o.price));
}

export function lowestFeeAnyPlan(grade: string, board: string, online: boolean): number | null {
  const fees = PLAN_IDS.map((p) => minPlanFee(p, grade, board, online)).filter(
    (n): n is number => typeof n === "number"
  );
  return fees.length ? Math.min(...fees) : null;
}

export function hourlyFee(price: number, days: number, hours: number) {
  const total = days * hours * 4;
  return total ? Math.round(price / total) : price;
}

export function onboardingFee(price: number) {
  return Math.round((price * ONBOARDING_FEE_PERCENT) / 100);
}

export function formatINR(n: number) {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export const CLASS_OPTIONS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "Degree Courses",
] as const;

export function classLabel(grade: string) {
  return grade === "Degree Courses" || grade === "Degree" ? "Degree" : `Class ${grade}`;
}

export const BOARD_OPTIONS = [
  { value: "CBSE", label: "CBSE" },
  { value: "ICSE", label: "ICSE / ISC" },
  { value: "StateBoard", label: "State Board" },
  { value: "NIOS", label: "NIOS" },
  { value: "IGCSE", label: "IGCSE" },
  { value: "IB", label: "IB" },
];

export function boardShortLabel(board: string) {
  return board === "StateBoard" ? "State Board" : board;
}

export const SEVEN_SEG: Record<string, string> = {
  "0": "3E5149453E",
  "1": "00427F4000",
  "2": "4261514946",
  "3": "2141454B31",
  "4": "1814127F10",
  "5": "2745454539",
  "6": "3C4A494930",
  "7": "0171090503",
  "8": "3649494936",
  "9": "064949291E",
  A: "7E1111117E",
  B: "7F49494936",
  C: "3E41414122",
  D: "7F4141221C",
  E: "7F49494941",
  F: "7F09090901",
  G: "3E4149497A",
  H: "7F0808087F",
  I: "00417F4100",
  J: "2040413F01",
  K: "7F08142241",
  L: "7F40404040",
  M: "7F020C027F",
  N: "7F0408107F",
  O: "3E4141413E",
  P: "7F09090906",
  Q: "3E4151215E",
  R: "7F09192946",
  S: "4649494931",
  T: "01017F0101",
  U: "3F4040403F",
  V: "1F2040201F",
  W: "3F4038403F",
  X: "6314081463",
  Y: "0708700807",
  Z: "6151494543",
  "+": "08083E0808",
  "-": "0808080808",
  _: "4040404040",
};

export function ledPath(text: string, top: number) {
  let d = "";
  text
    .toUpperCase()
    .slice(0, 16)
    .split("")
    .forEach((ch, i) => {
    const code = SEVEN_SEG[ch];
    if (!code) return;
    for (let col = 0; col < 5; col += 1) {
      const bits = parseInt(code.slice(col * 2, col * 2 + 2), 16);
      for (let row = 0; row < 7; row += 1) {
        if (bits & (1 << row)) d += `M${i * 6 + col + 0.5} ${top + row + 0.5}h0`;
      }
    }
  });
  return d;
}

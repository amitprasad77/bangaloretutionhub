import { z } from "zod";

export const BOARD_VALUES = ["CBSE", "ICSE", "IGCSE", "IB", "STATE_BOARD", "NIOS"] as const;
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export const enquirySchema = z.object({
  parentName: z.string().trim().min(2, "Enter your name").max(80),
  parentPhone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  parentEmail: z.string().trim().toLowerCase().email("Enter a valid email"),
  studentName: z.string().trim().min(2, "Enter the student name").max(80),
  studentClass: z.string().trim().min(1, "Select the class").max(20),
  board: z.enum(BOARD_VALUES, { errorMap: () => ({ message: "Select the board" }) }),
  subjects: z.array(z.string().trim().min(1)).min(1, "Pick at least one subject"),
  area: z.string().trim().min(1, "Pick your area"),
  mode: z.enum(["home", "online"]),
  preferredDays: z.array(z.string()).min(1, "Pick at least one day"),
  preferredTime: z.string().trim().max(40).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  requestedTutorId: z.string().trim().optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const demoActionSchema = z.object({
  matchId: z.string().min(1),
  action: z.enum(["schedule", "reschedule", "cancel", "complete"]),
  date: z.string().optional(),
  time: z.string().optional(),
  notes: z.string().trim().max(500).optional(),
});

export const bookingSchema = z.object({
  matchId: z.string().min(1),
  plan: z.enum(["FOUNDATION", "ADVANCE", "ELITE"]),
  mode: z.enum(["home", "online"]),
  daysPerWeek: z.union([z.literal(3), z.literal(5)]),
  hoursPerClass: z.union([z.literal(1), z.literal(2)]),
  startDate: z.string().min(1, "Pick a start date"),
});

export const classCreateSchema = z.object({
  bookingId: z.string().min(1),
  startDate: z.string().min(1, "Pick a start date"),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1, "Pick at least one day"),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm format"),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm format"),
  subject: z.string().trim().min(1, "Enter the subject"),
  weeks: z.number().int().min(1).max(8),
});

export const classUpdateSchema = z.object({
  action: z.enum(["complete", "cancel", "reschedule"]),
  notes: z.string().trim().max(1000).optional(),
  topics: z.array(z.string().trim().min(1)).optional(),
  date: z.string().optional(),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
});

export const tutorProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  bio: z.string().trim().max(1000).optional().or(z.literal("")),
  qualification: z.string().trim().max(120).optional().or(z.literal("")),
  experience: z.coerce.number().int().min(0).max(50),
  teachingMode: z.enum(["home", "online", "both"]),
  serviceRadius: z.coerce.number().min(1).max(50),
  availability: z.string().trim().max(240).optional().or(z.literal("")),
  dateOfBirth: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth"),
  isWorking: z.enum(["true", "false"]).transform((v) => v === "true"),
  companyName: z.string().trim().max(120).optional().or(z.literal("")),
  address: z.string().trim().min(5, "Enter your address").max(500),
  class10Marks: z.string().trim().min(1, "Enter your Class 10 marks").max(40),
  class12Marks: z.string().trim().min(1, "Enter your Class 12 marks").max(40),
  govIdType: z.string().trim().min(1, "Select an ID type"),
  govIdNumber: z.string().trim().min(4, "Enter your ID number").max(40),
  altPhone: z
    .string()
    .trim()
    .max(20)
    .regex(/^[0-9+\-\s]*$/, "Enter a valid alternate phone number")
    .optional()
    .or(z.literal("")),
  altEmail: z
    .string()
    .trim()
    .email("Enter a valid alternate email")
    .max(120)
    .optional()
    .or(z.literal("")),
  subjects: z.array(z.string().trim().min(1)).min(1, "Pick at least one subject"),
  boards: z.array(z.string().trim().min(1).max(60)).min(1, "Pick at least one board"),
  areas: z.array(z.string().trim().min(1)).min(1, "Pick at least one area"),
});

export function parseDateOnly(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const d = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)));
  return Number.isNaN(d.getTime()) ? null : d;
}

import { prisma } from "@/lib/prisma";
import type { Board, PlanType } from "@prisma/client";

export type PlanOption = {
  plan: PlanType;
  label: string;
  description: string;
  baseFee: number;
  monthlyFee: number;
  features: string[];
};

export const PLAN_META: Record<PlanType, { label: string; description: string; features: string[] }> = {
  FOUNDATION: {
    label: "Foundation",
    description: "Build basics and clear school doubts.",
    features: ["3 classes per week options", "School syllabus coverage", "Monthly progress check"],
  },
  ADVANCE: {
    label: "Advance",
    description: "Regular practice with tests and revision.",
    features: ["Everything in Foundation", "Weekly tests and worksheets", "Exam writing practice"],
  },
  ELITE: {
    label: "Elite",
    description: "Full exam preparation with extra focus.",
    features: ["Everything in Advance", "Past paper solving", "Extra doubt-clearing classes"],
  },
};

export const SCHEDULE_OPTIONS = [
  { daysPerWeek: 3, hoursPerClass: 1 },
  { daysPerWeek: 3, hoursPerClass: 2 },
  { daysPerWeek: 5, hoursPerClass: 1 },
  { daysPerWeek: 5, hoursPerClass: 2 },
];

export async function getPlanOptions(input: {
  class: string;
  board: Board;
  mode: string;
  daysPerWeek: number;
  hoursPerClass: number;
}): Promise<PlanOption[]> {
  const rows = await prisma.pricingPlan.findMany({
    where: {
      class: input.class,
      board: input.board,
      mode: input.mode,
      daysPerWeek: input.daysPerWeek,
      hoursPerClass: input.hoursPerClass,
    },
  });

  const plans: PlanType[] = ["FOUNDATION", "ADVANCE", "ELITE"];
  return plans
    .map((plan) => {
      const row = rows.find((r) => r.plan === plan);
      const meta = PLAN_META[plan];
      return {
        plan,
        label: meta.label,
        description: meta.description,
        baseFee: row?.baseFee ?? 0,
        monthlyFee: row?.baseFee ?? 0,
        features: meta.features,
      };
    })
    .filter((p) => p.monthlyFee > 0);
}

export async function getPlanPrice(input: {
  class: string;
  board: Board;
  plan: PlanType;
  mode: string;
  daysPerWeek: number;
  hoursPerClass: number;
}): Promise<number | null> {
  const row = await prisma.pricingPlan.findUnique({
    where: {
      class_board_plan_mode_daysPerWeek_hoursPerClass: {
        class: input.class,
        board: input.board,
        plan: input.plan,
        mode: input.mode,
        daysPerWeek: input.daysPerWeek,
        hoursPerClass: input.hoursPerClass,
      },
    },
  });
  return row?.baseFee ?? null;
}

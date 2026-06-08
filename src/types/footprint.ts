export type EmissionCategory = "transport" | "diet" | "energy";

export type CategoryFootprint = Record<EmissionCategory, number>;

export type BaselineFootprint = CategoryFootprint;

export type EcoAction = {
  id: string;
  label: string;
  category: EmissionCategory;
  reductionKg: number;
};

export type CompletedActionsByDate = Record<string, string[]>;

export type FootprintSnapshot = {
  baselineTotalKg: number;
  currentWeeklyScoreKg: number;
  currentDailyScoreKg: number;
  todayReductionKg: number;
  weeklyReductionKg: number;
  weeklyGoalProgress: number;
  highestCategory: EmissionCategory | null;
};

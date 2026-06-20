"use client";

import {
  Bike,
  Bus,
  CheckCircle2,
  Circle,
  Leaf,
  RotateCcw,
  Shirt,
  Thermometer
} from "lucide-react";
import { useFootprint } from "@/context/FootprintContext";
import type { EmissionCategory } from "@/types/footprint";

type ActionItem = {
  id: string;
  label: string;
  category: EmissionCategory;
  reductionKg: number;
  Icon: typeof Bus;
};

const actionItems: ActionItem[] = [
  {
    id: "public-transit",
    label: "Took public transit",
    category: "transport",
    reductionKg: 2.5,
    Icon: Bus
  },
  {
    id: "walk-bike-short-trip",
    label: "Walked or biked for a short trip",
    category: "transport",
    reductionKg: 1.4,
    Icon: Bike
  },
  {
    id: "plant-based-meal",
    label: "Ate a plant-based meal",
    category: "diet",
    reductionKg: 1.8,
    Icon: Leaf
  },
  {
    id: "line-dried-clothes",
    label: "Line-dried clothes",
    category: "energy",
    reductionKg: 0.9,
    Icon: Shirt
  },
  {
    id: "lowered-thermostat",
    label: "Adjusted thermostat efficiently",
    category: "energy",
    reductionKg: 1.2,
    Icon: Thermometer
  }
];

const categoryLabels: Record<EmissionCategory, string> = {
  transport: "Transport",
  diet: "Diet",
  energy: "Energy"
};

export function ActionTracker() {
  const {
    currentDailyScoreKg,
    todayReductionKg,
    toggleAction,
    isActionCompleted,
    resetToday
  } = useFootprint();

  const completedCount = actionItems.filter((action) =>
    isActionCompleted(action.id)
  ).length;

  return (
    <section className="rounded-lg border border-carbon-line bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-carbon-muted">Action tracker</p>
          <h2 className="mt-2 text-2xl font-semibold text-carbon-ink">
            Today&apos;s choices
          </h2>
        </div>
        <button
          type="button"
          onClick={resetToday}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-carbon-line text-carbon-muted transition hover:bg-carbon-mist hover:text-carbon-ink focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-carbon-leaf"
          aria-label="Reset today's actions"
          title="Reset today's actions"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3" aria-live="polite" aria-atomic="true">
        <div className="rounded-md bg-carbon-mist p-3">
          <p className="text-xs font-medium text-carbon-muted">Saved today</p>
          <p className="mt-1 text-xl font-semibold text-carbon-ink">
            {todayReductionKg} kg
          </p>
        </div>
        <div className="rounded-md bg-carbon-mist p-3">
          <p className="text-xs font-medium text-carbon-muted">Daily score</p>
          <p className="mt-1 text-xl font-semibold text-carbon-ink">
            {currentDailyScoreKg} kg
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {actionItems.map((action) => {
          const checked = isActionCompleted(action.id);
          const Icon = action.Icon;

          return (
            <button
              key={action.id}
              type="button"
              onClick={() => toggleAction(action.id)}
              className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-carbon-leaf ${
                checked
                  ? "border-carbon-leaf bg-carbon-leaf/10"
                  : "border-carbon-line bg-white hover:bg-carbon-mist"
              }`}
              aria-pressed={checked}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${
                  checked
                    ? "bg-carbon-leaf text-white"
                    : "bg-carbon-mist text-carbon-muted"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>

              <span className="min-w-0 flex-1">
                <span
                  className={`block text-sm font-semibold ${
                    checked
                      ? "text-carbon-forest line-through"
                      : "text-carbon-ink"
                  }`}
                >
                  {action.label}
                </span>
                <span className="mt-1 block text-xs font-medium text-carbon-muted">
                  {categoryLabels[action.category]} · saves {action.reductionKg}{" "}
                  kg CO2e
                </span>
              </span>

              {checked ? (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-carbon-leaf"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="h-5 w-5 shrink-0 text-carbon-muted"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-sm leading-6 text-carbon-muted">
        {completedCount} of {actionItems.length} actions completed today.
      </p>
    </section>
  );
}

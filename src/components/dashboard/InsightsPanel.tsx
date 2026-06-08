"use client";

import { Bike, Home, Lightbulb, Leaf } from "lucide-react";
import { useFootprint } from "@/context/FootprintContext";
import type { EmissionCategory } from "@/types/footprint";

type TipConfig = {
  label: string;
  Icon: typeof Bike;
  tips: string[];
};

const tipConfig: Record<EmissionCategory, TipConfig> = {
  transport: {
    label: "Transport",
    Icon: Bike,
    tips: [
      "Replace one solo car trip this week with transit, biking, walking, or carpooling.",
      "Batch nearby errands into one route to cut duplicated driving miles."
    ]
  },
  diet: {
    label: "Diet",
    Icon: Leaf,
    tips: [
      "Choose two plant-based lunches this week and repeat the one you actually enjoy.",
      "Plan one meal around beans, lentils, tofu, or vegetables before buying meat."
    ]
  },
  energy: {
    label: "Energy",
    Icon: Home,
    tips: [
      "Shift laundry to cold water and full loads to reduce electricity demand.",
      "Set a thermostat schedule so heating or cooling eases back when you are asleep or away."
    ]
  }
};

export function InsightsPanel() {
  const { highestCategory } = useFootprint();
  const category = highestCategory ?? "transport";
  const insight = tipConfig[category];
  const Icon = insight.Icon;

  return (
    <section className="rounded-lg border border-carbon-line bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-carbon-forest text-white">
          <Lightbulb className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-medium text-carbon-muted">Tip of the day</p>
          <h2 className="mt-2 text-2xl font-semibold text-carbon-ink">
            Focus on {insight.label.toLowerCase()}
          </h2>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-carbon-line bg-carbon-mist p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-carbon-forest">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold text-carbon-ink">
            Your largest category is {insight.label}.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {insight.tips.map((tip, index) => (
          <div
            key={tip}
            className="rounded-md border border-carbon-line bg-white p-4"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-carbon-leaf">
              Tip {index + 1}
            </p>
            <p className="mt-2 text-sm leading-6 text-carbon-muted">{tip}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

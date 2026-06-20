"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Bike, Home, Lightbulb, Leaf, Sparkles, Zap } from "lucide-react";
import { useFootprint } from "@/context/FootprintContext";
import type { EmissionCategory } from "@/types/footprint";

type Difficulty = "Easy" | "Medium" | "Hard";

type Insight = {
  category: EmissionCategory;
  title: string;
  reductionEstimateKg: number;
  difficulty: Difficulty;
};

type TipConfig = {
  label: string;
  Icon: typeof Bike;
  fallbackInsights: Insight[];
};

type InsightMode = "loading" | "ai" | "fallback";

const tipConfig: Record<EmissionCategory, TipConfig> = {
  transport: {
    label: "Transport",
    Icon: Bike,
    fallbackInsights: [
      {
        category: "transport",
        title: "Replace one solo car trip with public transit",
        reductionEstimateKg: 2.5,
        difficulty: "Easy"
      },
      {
        category: "transport",
        title: "Batch nearby errands into one efficient route",
        reductionEstimateKg: 1.8,
        difficulty: "Easy"
      }
    ]
  },
  diet: {
    label: "Diet",
    Icon: Leaf,
    fallbackInsights: [
      {
        category: "diet",
        title: "Choose two plant-based lunches this week",
        reductionEstimateKg: 3.4,
        difficulty: "Easy"
      },
      {
        category: "diet",
        title: "Swap one beef meal for beans or lentils",
        reductionEstimateKg: 2.8,
        difficulty: "Medium"
      }
    ]
  },
  energy: {
    label: "Energy",
    Icon: Home,
    fallbackInsights: [
      {
        category: "energy",
        title: "Run laundry on cold with full loads",
        reductionEstimateKg: 1.1,
        difficulty: "Easy"
      },
      {
        category: "energy",
        title: "Use a thermostat schedule overnight",
        reductionEstimateKg: 1.6,
        difficulty: "Medium"
      }
    ]
  }
};

const categoryLabels: Record<EmissionCategory, string> = {
  transport: "Transport",
  diet: "Diet",
  energy: "Energy"
};

const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isInsight(value: unknown): value is Insight {
  if (!isRecord(value)) {
    return false;
  }

  return (
    (value.category === "transport" ||
      value.category === "diet" ||
      value.category === "energy") &&
    typeof value.title === "string" &&
    typeof value.reductionEstimateKg === "number" &&
    Number.isFinite(value.reductionEstimateKg) &&
    difficulties.includes(value.difficulty as Difficulty)
  );
}

function getFallbackInsights(category: EmissionCategory) {
  return tipConfig[category].fallbackInsights;
}

function InsightSkeleton() {
  return (
    <div className="mt-5 space-y-3" aria-label="Loading insights">
      {[0, 1].map((item) => (
        <div
          key={item}
          className="rounded-md border border-carbon-line bg-white p-4"
        >
          <div className="h-3 w-20 animate-pulse rounded-full bg-carbon-line" />
          <div className="mt-3 h-4 w-11/12 animate-pulse rounded-full bg-carbon-line" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded-full bg-carbon-line" />
        </div>
      ))}
    </div>
  );
}

export function InsightsPanel() {
  const {
    baseline,
    baselineTotalKg,
    completedActionsByDate,
    highestCategory
  } = useFootprint();
  const category = highestCategory ?? "transport";
  const insightMeta = tipConfig[category];
  const Icon = insightMeta.Icon;
  const [mode, setMode] = useState<InsightMode>("loading");
  const [insights, setInsights] = useState<Insight[]>([]);

  const fallbackInsights = useMemo(() => getFallbackInsights(category), [category]);

  const useFallbackInsights = useCallback(() => {
    setInsights(fallbackInsights);
    setMode("fallback");
  }, [fallbackInsights]);

  const fetchInsights = useCallback(async () => {
    if (baselineTotalKg <= 0) {
      return;
    }

    setMode("loading");

    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          baseline,
          completedActionsByDate
        })
      });

      if (!response.ok) {
        throw new Error("AI insights request failed.");
      }

      const data = (await response.json()) as unknown;

      if (!Array.isArray(data) || !data.every(isInsight)) {
        throw new Error("AI insights response was invalid.");
      }

      setInsights(data);
      setMode("ai");
    } catch {
      useFallbackInsights();
    }
  }, [
    baseline,
    baselineTotalKg,
    completedActionsByDate,
    useFallbackInsights
  ]);

  useEffect(() => {
    void fetchInsights();
  }, [fetchInsights]);

  return (
    <section className="rounded-lg border border-carbon-line bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-carbon-forest text-white">
            <Lightbulb className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-medium text-carbon-muted">
              Tip of the day
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-carbon-ink">
              Focus on {insightMeta.label.toLowerCase()}
            </h2>
          </div>
        </div>

        {mode !== "loading" ? (
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
              mode === "ai"
                ? "bg-carbon-sky/10 text-carbon-sky"
                : "bg-carbon-amber/10 text-carbon-amber"
            }`}
          >
            {mode === "ai" ? (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {mode === "ai" ? "✨ AI Generated" : "⚡ Offline Mode"}
          </span>
        ) : null}
      </div>

      <div className="mt-5 rounded-lg border border-carbon-line bg-carbon-mist p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-carbon-forest">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold text-carbon-ink">
            Your largest category is {insightMeta.label}.
          </p>
        </div>
      </div>

      {mode === "loading" ? (
        <InsightSkeleton />
      ) : (
        <div className="mt-5 space-y-3" aria-live="polite">
          {insights.map((insight, index) => (
            <div
              key={`${insight.category}-${insight.title}`}
              className="rounded-md border border-carbon-line bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-carbon-leaf">
                  Tip {index + 1}
                </p>
                <span className="rounded-md bg-carbon-mist px-2 py-1 text-xs font-semibold text-carbon-muted">
                  {insight.difficulty}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold leading-6 text-carbon-ink">
                {insight.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-carbon-muted">
                {categoryLabels[insight.category]} · estimated{" "}
                {insight.reductionEstimateKg} kg CO2e/week saved
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

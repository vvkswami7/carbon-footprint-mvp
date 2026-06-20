"use client";

import { ActionTracker } from "@/components/dashboard/ActionTracker";
import { CarbonChart } from "@/components/dashboard/CarbonChart";
import { InsightsPanel } from "@/components/dashboard/InsightsPanel";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { OnboardingCalculator } from "@/components/OnboardingCalculator";
import { useFootprint } from "@/context/FootprintContext";

function MetricCard({
  label,
  value,
  helper
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-lg border border-carbon-line bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-carbon-muted">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-carbon-ink">{value}</p>
      <p className="mt-2 text-sm leading-6 text-carbon-muted">{helper}</p>
    </div>
  );
}

export default function Home() {
  const {
    isHydrated,
    baselineTotalKg,
    currentWeeklyScoreKg,
    weeklyReductionKg,
    weeklyGoalProgress,
    resetAllData
  } = useFootprint();

  if (!isHydrated) {
    return (
      <DashboardLayout
        title="Carbon dashboard"
        subtitle="Loading your saved footprint data."
      >
        <div className="rounded-lg border border-carbon-line bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-carbon-muted">
            Preparing dashboard
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (baselineTotalKg <= 0) {
    return <OnboardingCalculator />;
  }

  return (
    <DashboardLayout
      title="Carbon dashboard"
      subtitle="Your weekly footprint baseline, daily actions, and personalized insights."
      actions={
        <button
          type="button"
          onClick={resetAllData}
          className="rounded-md border border-carbon-line bg-white px-4 py-2 text-sm font-semibold text-carbon-muted transition hover:bg-carbon-mist hover:text-carbon-ink focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-carbon-leaf"
        >
          Start over
        </button>
      }
    >
      <div className="space-y-5">
        <section className="grid gap-4 md:grid-cols-3">
          <MetricCard
            label="Baseline"
            value={`${baselineTotalKg} kg`}
            helper="Estimated weekly footprint."
          />
          <MetricCard
            label="Current score"
            value={`${currentWeeklyScoreKg} kg`}
            helper={`${weeklyReductionKg} kg reduced this week.`}
          />
          <MetricCard
            label="Weekly goal"
            value={`${weeklyGoalProgress}%`}
            helper="Progress toward your reduction target."
          />
        </section>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)]">
          <div className="min-w-0">
            <CarbonChart />
          </div>

          <div className="grid gap-5">
            <ActionTracker />
            <InsightsPanel />
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

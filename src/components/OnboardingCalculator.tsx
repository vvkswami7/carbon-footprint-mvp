"use client";

import { FormEvent, useMemo, useState } from "react";
import { useFootprint } from "@/context/FootprintContext";
import type { BaselineFootprint } from "@/types/footprint";

const steps = ["Transport", "Diet", "Energy"] as const;

type DietProfile = "mostly-plant" | "low-meat" | "mixed" | "meat-heavy";

const dietProfiles: Record<DietProfile, { label: string; weeklyKg: number }> = {
  "mostly-plant": {
    label: "Mostly plant-based",
    weeklyKg: 12
  },
  "low-meat": {
    label: "Meat a few times a week",
    weeklyKg: 20
  },
  mixed: {
    label: "Meat most days",
    weeklyKg: 32
  },
  "meat-heavy": {
    label: "Meat with most meals",
    weeklyKg: 45
  }
};

function calculateBaseline(
  weeklyDrivingMiles: number,
  dietProfile: DietProfile,
  monthlyElectricBill: number
): BaselineFootprint {
  const transport = weeklyDrivingMiles * 0.404;
  const diet = dietProfiles[dietProfile].weeklyKg;
  const estimatedKwh = monthlyElectricBill / 0.18;
  const energy = (estimatedKwh * 0.386) / 4.33;

  return {
    transport: Number(transport.toFixed(2)),
    diet: Number(diet.toFixed(2)),
    energy: Number(energy.toFixed(2))
  };
}

export function OnboardingCalculator() {
  const { setBaseline, setWeeklyReductionGoal } = useFootprint();
  const [currentStep, setCurrentStep] = useState(0);
  const [weeklyDrivingMiles, setWeeklyDrivingMiles] = useState(80);
  const [dietProfile, setDietProfile] = useState<DietProfile>("mixed");
  const [monthlyElectricBill, setMonthlyElectricBill] = useState(120);

  const previewBaseline = useMemo(
    () =>
      calculateBaseline(weeklyDrivingMiles, dietProfile, monthlyElectricBill),
    [weeklyDrivingMiles, dietProfile, monthlyElectricBill]
  );

  const previewTotal = Number(
    (
      previewBaseline.transport +
      previewBaseline.diet +
      previewBaseline.energy
    ).toFixed(2)
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (currentStep < steps.length - 1) {
      setCurrentStep((step) => step + 1);
      return;
    }

    setBaseline(previewBaseline);
    setWeeklyReductionGoal(Math.max(5, Number((previewTotal * 0.08).toFixed(2))));
  }

  return (
    <main className="min-h-screen bg-carbon-mist px-4 py-8 text-carbon-ink sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-carbon-leaf">
            Carbon MVP
          </p>
          <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-normal text-carbon-ink sm:text-5xl">
            Set your weekly footprint baseline
          </h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-carbon-muted">
            Answer three quick questions to unlock your dashboard.
          </p>

          <div className="mt-8 grid max-w-md grid-cols-3 gap-2">
            {steps.map((step, index) => (
              <div key={step}>
                <div
                  className={`h-2 rounded-full ${
                    index <= currentStep ? "bg-carbon-leaf" : "bg-carbon-line"
                  }`}
                />
                <p className="mt-2 text-xs font-medium text-carbon-muted">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-carbon-line bg-white p-5 shadow-shell sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-carbon-leaf">
                Step {currentStep + 1} of {steps.length}
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-carbon-ink">
                {steps[currentStep]}
              </h2>
            </div>
            <div className="rounded-md bg-carbon-mist px-3 py-2 text-right">
              <p className="text-xs font-medium text-carbon-muted">Estimate</p>
              <p className="text-sm font-semibold text-carbon-ink">
                {previewTotal} kg/week
              </p>
            </div>
          </div>

          <div className="mt-8">
            {currentStep === 0 ? (
              <label className="block">
                <span className="text-sm font-medium text-carbon-ink">
                  How many miles do you drive in a typical week?
                </span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={weeklyDrivingMiles}
                  onChange={(event) =>
                    setWeeklyDrivingMiles(Number(event.target.value))
                  }
                  className="mt-3 w-full rounded-md border border-carbon-line bg-white px-4 py-3 text-base text-carbon-ink outline-none transition focus:border-carbon-leaf focus:ring-4 focus:ring-carbon-leaf/15"
                />
              </label>
            ) : null}

            {currentStep === 1 ? (
              <fieldset>
                <legend className="text-sm font-medium text-carbon-ink">
                  How often do you eat meat?
                </legend>
                <div className="mt-3 grid gap-3">
                  {(Object.entries(dietProfiles) as [
                    DietProfile,
                    (typeof dietProfiles)[DietProfile]
                  ][]).map(([value, profile]) => (
                    <label
                      key={value}
                      className={`flex cursor-pointer items-center justify-between rounded-md border px-4 py-3 transition ${
                        dietProfile === value
                          ? "border-carbon-leaf bg-carbon-leaf/10"
                          : "border-carbon-line bg-white hover:bg-carbon-mist"
                      }`}
                    >
                      <span className="text-sm font-medium text-carbon-ink">
                        {profile.label}
                      </span>
                      <input
                        type="radio"
                        name="diet-profile"
                        value={value}
                        checked={dietProfile === value}
                        onChange={() => setDietProfile(value)}
                        className="h-4 w-4 accent-carbon-leaf"
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {currentStep === 2 ? (
              <label className="block">
                <span className="text-sm font-medium text-carbon-ink">
                  What is your average monthly electricity bill?
                </span>
                <div className="mt-3 flex rounded-md border border-carbon-line bg-white focus-within:border-carbon-leaf focus-within:ring-4 focus-within:ring-carbon-leaf/15">
                  <span className="border-r border-carbon-line px-4 py-3 text-carbon-muted">
                    $
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={monthlyElectricBill}
                    onChange={(event) =>
                      setMonthlyElectricBill(Number(event.target.value))
                    }
                    className="w-full rounded-r-md px-4 py-3 text-base text-carbon-ink outline-none"
                  />
                </div>
              </label>
            ) : null}
          </div>

          <div className="mt-8 grid gap-3 border-t border-carbon-line pt-5 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-carbon-muted">Transport</p>
              <p className="mt-1 text-lg font-semibold text-carbon-ink">
                {previewBaseline.transport} kg
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-carbon-muted">Diet</p>
              <p className="mt-1 text-lg font-semibold text-carbon-ink">
                {previewBaseline.diet} kg
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-carbon-muted">Energy</p>
              <p className="mt-1 text-lg font-semibold text-carbon-ink">
                {previewBaseline.energy} kg
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => setCurrentStep((step) => Math.max(0, step - 1))}
              disabled={currentStep === 0}
              className="rounded-md border border-carbon-line px-4 py-3 text-sm font-semibold text-carbon-muted transition hover:bg-carbon-mist disabled:cursor-not-allowed disabled:opacity-45 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-carbon-leaf disabled:focus:ring-carbon-line"
            >
              Back
            </button>
            <button
              type="submit"
              className="rounded-md bg-carbon-forest px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-carbon-leaf focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-carbon-forest"
            >
              {currentStep === steps.length - 1 ? "View dashboard" : "Continue"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

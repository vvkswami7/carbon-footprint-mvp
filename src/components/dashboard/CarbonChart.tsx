"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip
} from "recharts";
import { useFootprint } from "@/context/FootprintContext";
import type { EmissionCategory } from "@/types/footprint";

type ChartDatum = {
  name: string;
  category: EmissionCategory;
  value: number;
  color: string;
};

type ChartTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: ChartDatum;
  }>;
};

const categoryMeta: Record<
  EmissionCategory,
  { name: string; color: string; description: string }
> = {
  transport: {
    name: "Transport",
    color: "#2b6cb0",
    description: "Driving, transit, and weekly travel"
  },
  diet: {
    name: "Diet",
    color: "#207a57",
    description: "Food choices and meal patterns"
  },
  energy: {
    name: "Energy",
    color: "#b7791f",
    description: "Electricity use at home"
  }
};

function ChartTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload?.[0]) {
    return null;
  }

  const datum = payload[0].payload;

  return (
    <div className="rounded-md border border-carbon-line bg-white px-3 py-2 shadow-sm">
      <p className="text-sm font-semibold text-carbon-ink">{datum.name}</p>
      <p className="text-sm text-carbon-muted">{datum.value} kg CO2e/week</p>
    </div>
  );
}

export function CarbonChart() {
  const { baseline, baselineTotalKg } = useFootprint();

  const data = (Object.keys(categoryMeta) as EmissionCategory[])
    .map((category) => ({
      name: categoryMeta[category].name,
      category,
      value: baseline[category],
      color: categoryMeta[category].color
    }))
    .filter((item) => item.value > 0);

  if (baselineTotalKg <= 0) {
    return (
      <div className="rounded-lg border border-carbon-line bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-carbon-muted">Emissions mix</p>
        <p className="mt-3 text-lg font-semibold text-carbon-ink">
          Complete onboarding to see your breakdown.
        </p>
      </div>
    );
  }

  return (
    <section className="rounded-lg border border-carbon-line bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-carbon-muted">
            Emissions breakdown
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-carbon-ink">
            {baselineTotalKg} kg CO2e/week
          </h2>

          <div className="relative mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="88%"
                  paddingAngle={3}
                  stroke="none"
                >
                  {data.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-carbon-muted">
                  Total
                </p>
                <p className="mt-1 text-3xl font-semibold text-carbon-ink">
                  {Math.round(baselineTotalKg)}
                </p>
                <p className="text-xs font-medium text-carbon-muted">
                  kg/week
                </p>
              </div>
            </div>
          </div>

          {/* Visually hidden semantic table for screen readers */}
          <table className="sr-only">
            <caption>
              Emissions breakdown by category for {Math.round(baselineTotalKg)} kg CO2e/week
            </caption>
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">Emissions (kg CO2e/week)</th>
                <th scope="col">Percentage</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => {
                const percent = Math.round((item.value / baselineTotalKg) * 100);
                return (
                  <tr key={item.category}>
                    <td scope="row">{item.name}</td>
                    <td>{item.value}</td>
                    <td>{percent}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 lg:w-72">
          {data.map((item) => {
            const percent = Math.round((item.value / baselineTotalKg) * 100);

            return (
              <div
                key={item.category}
                className="rounded-md border border-carbon-line bg-carbon-mist p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <p className="text-sm font-semibold text-carbon-ink">
                      {item.name}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-carbon-ink">
                    {percent}%
                  </p>
                </div>
                <p className="mt-2 text-sm leading-6 text-carbon-muted">
                  {categoryMeta[item.category].description}
                </p>
                <p className="mt-2 text-sm font-medium text-carbon-ink">
                  {item.value} kg CO2e/week
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

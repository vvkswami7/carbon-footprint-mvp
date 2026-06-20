import { useEffect } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FootprintProvider, useFootprint } from "@/context/FootprintContext";
import type { BaselineFootprint } from "@/types/footprint";
import { InsightsPanel } from "./InsightsPanel";

function InitializeBaseline({ baseline }: { baseline: BaselineFootprint }) {
  const { isHydrated, setBaseline } = useFootprint();

  useEffect(() => {
    if (isHydrated) {
      setBaseline(baseline);
    }
  }, [baseline, isHydrated, setBaseline]);

  return null;
}

function renderInsightsPanel(baseline: BaselineFootprint) {
  render(
    <FootprintProvider>
      <InitializeBaseline baseline={baseline} />
      <InsightsPanel />
    </FootprintProvider>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("InsightsPanel", () => {
  it("renders AI-generated insights when the API request succeeds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [
          {
            category: "diet",
            title: "Swap two beef meals for lentil bowls",
            reductionEstimateKg: 4.2,
            difficulty: "Medium"
          }
        ]
      })
    );

    renderInsightsPanel({
      transport: 12,
      diet: 55,
      energy: 20
    });

    expect(screen.getByLabelText("Loading insights")).toBeInTheDocument();

    await waitFor(() =>
      expect(screen.getByText("✨ AI Generated")).toBeInTheDocument()
    );

    expect(
      screen.getByText("Swap two beef meals for lentil bowls")
    ).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      "/api/insights",
      expect.objectContaining({
        method: "POST"
      })
    );
  });

  it("falls back to deterministic offline insights when the API fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500
      })
    );

    renderInsightsPanel({
      transport: 80,
      diet: 18,
      energy: 12
    });

    await waitFor(() =>
      expect(screen.getByText("⚡ Offline Mode")).toBeInTheDocument()
    );

    expect(screen.getByText("Focus on transport")).toBeInTheDocument();
    expect(
      screen.getByText("Replace one solo car trip with public transit")
    ).toBeInTheDocument();
  });
});

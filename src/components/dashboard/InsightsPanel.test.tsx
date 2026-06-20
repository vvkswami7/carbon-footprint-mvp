import { useEffect } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FootprintProvider, useFootprint } from "@/context/FootprintContext";
import { InsightsPanel } from "./InsightsPanel";

function InitializeDietHeavyBaseline() {
  const { isHydrated, setBaseline } = useFootprint();

  useEffect(() => {
    if (isHydrated) {
      setBaseline({
        transport: 12,
        diet: 55,
        energy: 20
      });
    }
  }, [isHydrated, setBaseline]);

  return null;
}

describe("InsightsPanel", () => {
  it("renders category-specific tips for the highest emission category", async () => {
    render(
      <FootprintProvider>
        <InitializeDietHeavyBaseline />
        <InsightsPanel />
      </FootprintProvider>
    );

    await waitFor(() =>
      expect(screen.getByText("Focus on diet")).toBeInTheDocument()
    );

    expect(screen.getByText("Your largest category is Diet.")).toBeInTheDocument();
    expect(
      screen.getByText(/Choose two plant-based lunches this week/i)
    ).toBeInTheDocument();
  });
});

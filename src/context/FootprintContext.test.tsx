import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FootprintProvider, useFootprint } from "./FootprintContext";

function ContextProbe() {
  const {
    baselineTotalKg,
    currentDailyScoreKg,
    currentWeeklyScoreKg,
    highestCategory,
    isActionCompleted,
    isHydrated,
    setBaseline,
    todayReductionKg,
    toggleAction
  } = useFootprint();

  return (
    <div>
      <p data-testid="hydrated">{String(isHydrated)}</p>
      <p data-testid="baseline">{baselineTotalKg}</p>
      <p data-testid="daily">{currentDailyScoreKg}</p>
      <p data-testid="weekly">{currentWeeklyScoreKg}</p>
      <p data-testid="saved">{todayReductionKg}</p>
      <p data-testid="highest">{highestCategory}</p>
      <p data-testid="public-transit">
        {String(isActionCompleted("public-transit"))}
      </p>
      <button
        type="button"
        onClick={() =>
          setBaseline({
            transport: 70,
            diet: 20,
            energy: 10
          })
        }
      >
        Set baseline
      </button>
      <button type="button" onClick={() => toggleAction("public-transit")}>
        Toggle transit
      </button>
    </div>
  );
}

describe("FootprintContext", () => {
  it("calculates baseline totals and subtracts completed actions", async () => {
    const user = userEvent.setup();

    render(
      <FootprintProvider>
        <ContextProbe />
      </FootprintProvider>
    );

    await waitFor(() =>
      expect(screen.getByTestId("hydrated")).toHaveTextContent("true")
    );

    await user.click(screen.getByRole("button", { name: "Set baseline" }));

    expect(screen.getByTestId("baseline")).toHaveTextContent("100");
    expect(screen.getByTestId("highest")).toHaveTextContent("transport");

    await user.click(screen.getByRole("button", { name: "Toggle transit" }));

    expect(screen.getByTestId("saved")).toHaveTextContent("2.5");
    expect(screen.getByTestId("weekly")).toHaveTextContent("97.5");
    expect(screen.getByTestId("daily")).toHaveTextContent("11.79");
    expect(screen.getByTestId("public-transit")).toHaveTextContent("true");
  });
});

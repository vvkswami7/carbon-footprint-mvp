import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FootprintProvider, useFootprint } from "@/context/FootprintContext";
import { OnboardingCalculator } from "./OnboardingCalculator";

function BaselineProbe() {
  const { baselineTotalKg, highestCategory, isHydrated } = useFootprint();

  return (
    <div>
      <p data-testid="hydrated">{String(isHydrated)}</p>
      <p data-testid="baseline-total">{baselineTotalKg}</p>
      <p data-testid="highest-category">{highestCategory}</p>
    </div>
  );
}

describe("OnboardingCalculator", () => {
  it("saves a calculated baseline after completing the three steps", async () => {
    const user = userEvent.setup();

    render(
      <FootprintProvider>
        <OnboardingCalculator />
        <BaselineProbe />
      </FootprintProvider>
    );

    await waitFor(() =>
      expect(screen.getByTestId("hydrated")).toHaveTextContent("true")
    );

    const milesInput = screen.getByLabelText(
      "How many miles do you drive in a typical week?"
    );
    await user.clear(milesInput);
    await user.type(milesInput, "120");
    await user.click(screen.getByRole("button", { name: "Continue" }));

    await user.click(screen.getByLabelText("Meat a few times a week"));
    await user.click(screen.getByRole("button", { name: "Continue" }));

    const billInput = screen.getByDisplayValue("120");
    await user.clear(billInput);
    await user.type(billInput, "30");
    await user.click(screen.getByRole("button", { name: "View dashboard" }));

    await waitFor(() =>
      expect(screen.getByTestId("baseline-total")).not.toHaveTextContent("0")
    );
    expect(screen.getByTestId("highest-category")).toHaveTextContent(
      "transport"
    );
  });
});

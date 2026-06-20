import { useEffect } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FootprintProvider, useFootprint } from "@/context/FootprintContext";
import { ActionTracker } from "./ActionTracker";

function InitializeBaseline() {
  const { isHydrated, setBaseline } = useFootprint();

  useEffect(() => {
    if (isHydrated) {
      setBaseline({
        transport: 70,
        diet: 21,
        energy: 14
      });
    }
  }, [isHydrated, setBaseline]);

  return null;
}

describe("ActionTracker", () => {
  it("marks an action complete and updates daily savings", async () => {
    const user = userEvent.setup();

    render(
      <FootprintProvider>
        <InitializeBaseline />
        <ActionTracker />
      </FootprintProvider>
    );

    await waitFor(() => expect(screen.getByText("15 kg")).toBeInTheDocument());

    await user.click(
      screen.getByRole("button", { name: /took public transit/i })
    );

    expect(screen.getByText("12.5 kg")).toBeInTheDocument();
    expect(
      screen.getByText("1 of 5 actions completed today.")
    ).toBeInTheDocument();
  });
});

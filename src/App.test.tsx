import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import App from "@/App";
import "@/i18n";

describe("App", () => {
  it("renders the RollerIntel brand", () => {
    window.history.pushState({}, "", "/calculator");
    render(<App />);

    expect(screen.getByText("RollerIntel")).toBeInTheDocument();
  });
});

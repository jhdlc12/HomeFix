import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import ServiceCard from "./ServiceCard";

describe("ServiceCard", () => {
  it("should display service information", () => {
    render(
      <ServiceCard
        title="House Cleaning"
        description="Professional home cleaning service."
        category="Cleaning"
        location="Dagupan"
        price={500}
      />,
    );

    expect(
      screen.getByRole("heading", {
        name: "House Cleaning",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Professional home cleaning service."),
    ).toBeInTheDocument();
    expect(screen.getByTestId("service-category")).toHaveTextContent(
      "Cleaning",
    );
    expect(screen.getByText("📍 Dagupan")).toBeInTheDocument();
    expect(screen.getByText("₱500")).toBeInTheDocument();
  });
});

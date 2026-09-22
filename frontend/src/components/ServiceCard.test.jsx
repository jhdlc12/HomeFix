import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ServiceCard from "./ServiceCard";

describe("ServiceCard", () => {
  it("should display service information", () => {
    render(
      <MemoryRouter>
        <ServiceCard
          id="123"
          title="House Cleaning"
          description="Professional cleaning service."
          category="House Cleaning"
          location="Dagupan"
          price={500}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", {
        name: "House Cleaning",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Professional cleaning service."),
    ).toBeInTheDocument();
    expect(screen.getByTestId("service-category")).toHaveTextContent(
      "Cleaning",
    );
    expect(screen.getByText("📍 Dagupan")).toBeInTheDocument();
    expect(screen.getByText("₱500")).toBeInTheDocument();
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import ServiceDetails from "./ServiceDetails";
import { getServiceById } from "../services/serviceApi";

vi.mock("../services/serviceApi", () => ({
  getServiceById: vi.fn(),
}));

const renderServiceDetails = (id = "123") => {
  return render(
    <MemoryRouter initialEntries={[`/services/${id}`]}>
      <Routes>
        <Route path="/services/:id" element={<ServiceDetails />} />
      </Routes>
    </MemoryRouter>,
  );
};

describe("ServiceDetails", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should display loading state", () => {
    getServiceById.mockReturnValue(new Promise(() => {}));

    renderServiceDetails();

    expect(screen.getByText("Loading service...")).toBeInTheDocument();
  });

  it("should display service details after loading", async () => {
    getServiceById.mockResolvedValue({
      data: {
        _id: "123",
        title: "House Cleaning",
        description: "Professional cleaning service.",
        category: "House Cleaning",
        location: "Dagupan",
        price: 500,
        provider: {
          _id: "provider-123",
          firstname: "John",
          lastname: "Doe",
        },
        isActive: true,
      },
    });

    renderServiceDetails();

    await waitFor(() => {
      expect(
        screen.getByRole("heading", {
          name: "House Cleaning",
        }),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText("Professional cleaning service."),
    ).toBeInTheDocument();

    expect(screen.getByText("📍 Dagupan")).toBeInTheDocument();

    expect(screen.getByText("₱500")).toBeInTheDocument();

    expect(screen.getByText("John Doe")).toBeInTheDocument();

    expect(screen.getByText("Available")).toBeInTheDocument();

    expect(getServiceById).toHaveBeenCalledWith("123");
  });

  it("should display unavailable status for an inactive service", async () => {
    getServiceById.mockResolvedValue({
      data: {
        _id: "123",
        title: "House Cleaning",
        description: "Professional cleaning service.",
        category: "House Cleaning",
        location: "Dagupan",
        price: 500,
        provider: {
          _id: "provider-123",
          firstname: "John",
          lastname: "Doe",
        },
        isActive: false,
      },
    });

    renderServiceDetails();

    expect(await screen.findByText("Unavailable")).toBeInTheDocument();
  });

  it("should display an error when loading the service fails", async () => {
    getServiceById.mockRejectedValue({
      response: {
        data: {
          message: "Service not found",
        },
      },
    });

    renderServiceDetails();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Service not found",
    );
  });
});

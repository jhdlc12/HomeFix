import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import Home from "./Home";
import { getServices } from "../services/serviceApi";

vi.mock("../services/serviceApi", () => ({
  getServices: vi.fn(),
}));

vi.mock("../components/Navbar", () => ({
  default: () => <nav>Navbar</nav>,
}));

describe("Home", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should display services after loading", async () => {
    getServices.mockResolvedValue({
      data: [
        {
          _id: "1",
          title: "House Cleaning",
          description: "Professional home cleaning service.",
          category: "House Cleaning",
          location: "Dagupan",
          price: 500,
        },
      ],
    });

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(screen.getByText("Loading services...")).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByRole("heading", {
          name: "House Cleaning",
        }),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText("Professional home cleaning service."),
    ).toBeInTheDocument();
  });

  it("should display an error when loading services fails", async () => {
    getServices.mockRejectedValue(new Error("Network error"));

    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText("Failed to load services.")).toBeInTheDocument();
    });
  });

  it("should display an empty state when there are no services", async () => {
    getServices.mockResolvedValue({
      data: [],
    });

    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText("No services found.")).toBeInTheDocument();
    });
  });

  it("should search for services", async () => {
    const user = userEvent.setup();

    getServices.mockResolvedValue({
      data: [],
    });

    render(<Home />);

    const searchInput = screen.getByPlaceholderText("Search for a service...");

    await user.type(searchInput, "plumbing");

    await user.click(
      screen.getByRole("button", {
        name: "Search",
      }),
    );

    await waitFor(() => {
      expect(getServices).toHaveBeenLastCalledWith({
        search: "plumbing",
        category: undefined,
      });
    });
  });

  it("should filter services by category", async () => {
    const user = userEvent.setup();

    getServices.mockResolvedValue({
      data: [],
    });

    render(<Home />);

    await user.click(
      screen.getByRole("button", {
        name: "Plumbing",
      }),
    );

    await waitFor(() => {
      expect(getServices).toHaveBeenLastCalledWith({
        search: undefined,
        category: "Plumbing",
      });
    });
  });

  it("should clear the category when the selected category is clicked again", async () => {
    const user = userEvent.setup();

    getServices.mockResolvedValue({
      data: [],
    });

    render(<Home />);

    const plumbingButton = screen.getByRole("button", {
      name: "Plumbing",
    });

    await user.click(plumbingButton);

    await waitFor(() => {
      expect(getServices).toHaveBeenLastCalledWith({
        search: undefined,
        category: "Plumbing",
      });
    });

    await user.click(plumbingButton);

    await waitFor(() => {
      expect(getServices).toHaveBeenLastCalledWith({
        search: undefined,
        category: undefined,
      });
    });
  });
});

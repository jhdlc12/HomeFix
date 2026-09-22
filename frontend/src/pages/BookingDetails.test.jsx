import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BookingDetails from "./BookingDetails";

import {
  getBookingById,
  confirmBooking,
  rejectBooking,
  cancelBooking,
  completeBooking,
} from "../services/bookingApi";

import { createReview } from "../services/reviewApi";
import { useAuthStore } from "../stores/authStore";

// Mock router
vi.mock("react-router-dom", () => ({
  useParams: () => ({ id: "booking-123" }),
  useNavigate: () => vi.fn(),
}));

// Mock API services
vi.mock("../services/bookingApi", () => ({
  getBookingById: vi.fn(),
  confirmBooking: vi.fn(),
  rejectBooking: vi.fn(),
  cancelBooking: vi.fn(),
  completeBooking: vi.fn(),
}));

vi.mock("../services/reviewApi", () => ({
  createReview: vi.fn(),
}));

// Mock Zustand store
vi.mock("../stores/authStore", () => ({
  useAuthStore: vi.fn(),
}));

const customer = {
  _id: "customer-123",
  firstname: "John",
  lastname: "Doe",
};

const provider = {
  _id: "provider-123",
  firstname: "Jane",
  lastname: "Smith",
};

const createBooking = (status = "pending") => ({
  _id: "booking-123",
  customer,
  service: {
    _id: "service-123",
    title: "House Cleaning",
    category: "House Cleaning",
    description: "Professional house cleaning service.",
    location: "Calasiao",
    price: 1500,
    provider,
  },
  scheduledDate: "2026-09-25T10:00:00.000Z",
  status,
});

beforeEach(() => {
  vi.clearAllMocks();

  useAuthStore.mockImplementation((selector) =>
    selector({
      user: customer,
    }),
  );
});

describe("BookingDetails", () => {
  it("shows loading state while booking is being fetched", () => {
    getBookingById.mockReturnValue(new Promise(() => {}));

    render(<BookingDetails />);

    expect(screen.getByText("Loading booking...")).toBeInTheDocument();
  });

  it("renders booking details successfully", async () => {
    getBookingById.mockResolvedValue({
      data: createBooking("pending"),
    });

    render(<BookingDetails />);

    expect(
      await screen.findByRole("heading", {
        name: "Booking Details",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "House Cleaning" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("House Cleaning", { selector: "p" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, el) => el?.tagName === "P" && el.textContent.includes("Calasiao"),
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("₱1500")).toBeInTheDocument();

    expect(screen.getByText("John Doe")).toBeInTheDocument();

    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
  });

  it("shows an error when booking fetch fails", async () => {
    getBookingById.mockRejectedValue({
      response: {
        data: {
          message: "Booking not found",
        },
      },
    });

    render(<BookingDetails />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Booking not found",
    );
  });

  it("shows Cancel Booking for a customer with a pending booking", async () => {
    getBookingById.mockResolvedValue({
      data: createBooking("pending"),
    });

    render(<BookingDetails />);

    expect(
      await screen.findByRole("button", {
        name: "Cancel Booking",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Confirm Booking",
      }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Reject Booking",
      }),
    ).not.toBeInTheDocument();
  });

  it("cancels a pending booking after confirmation", async () => {
    const user = userEvent.setup();

    const cancelledBooking = createBooking("cancelled");

    getBookingById.mockResolvedValue({
      data: createBooking("pending"),
    });

    cancelBooking.mockResolvedValue({
      data: cancelledBooking,
    });

    vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<BookingDetails />);

    const cancelButton = await screen.findByRole("button", {
      name: "Cancel Booking",
    });

    await user.click(cancelButton);

    expect(cancelBooking).toHaveBeenCalledWith("booking-123");

    expect(await screen.findByText("cancelled")).toBeInTheDocument();

    window.confirm.mockRestore();
  });

  it("does not cancel when confirmation is declined", async () => {
    const user = userEvent.setup();

    getBookingById.mockResolvedValue({
      data: createBooking("pending"),
    });

    vi.spyOn(window, "confirm").mockReturnValue(false);

    render(<BookingDetails />);

    const cancelButton = await screen.findByRole("button", {
      name: "Cancel Booking",
    });

    await user.click(cancelButton);

    expect(cancelBooking).not.toHaveBeenCalled();

    window.confirm.mockRestore();
  });

  it("shows the review form for a customer with a completed booking", async () => {
    getBookingById.mockResolvedValue({
      data: createBooking("completed"),
    });

    render(<BookingDetails />);

    expect(
      await screen.findByRole("heading", {
        name: "Leave a Review",
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Rating")).toBeInTheDocument();

    expect(screen.getByLabelText("Comment")).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Submit Review",
      }),
    ).toBeInTheDocument();
  });

  it("submits a review successfully", async () => {
    const user = userEvent.setup();

    getBookingById.mockResolvedValue({
      data: createBooking("completed"),
    });

    createReview.mockResolvedValue({
      data: {
        _id: "review-123",
      },
    });

    render(<BookingDetails />);

    const rating = await screen.findByLabelText("Rating");
    const comment = screen.getByLabelText("Comment");

    await user.selectOptions(rating, "4");
    await user.type(comment, "Great service!");

    await user.click(
      screen.getByRole("button", {
        name: "Submit Review",
      }),
    );

    await waitFor(() => {
      expect(createReview).toHaveBeenCalledWith({
        booking: "booking-123",
        rating: 4,
        comment: "Great service!",
      });
    });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Review submitted successfully.",
    );
  });

  it("shows review submission errors", async () => {
    const user = userEvent.setup();

    getBookingById.mockResolvedValue({
      data: createBooking("completed"),
    });

    createReview.mockRejectedValue({
      response: {
        data: {
          message: "You have already reviewed this booking",
        },
      },
    });

    render(<BookingDetails />);

    const comment = await screen.findByLabelText("Comment");

    await user.type(comment, "Great service!");

    await user.click(
      screen.getByRole("button", {
        name: "Submit Review",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "You have already reviewed this booking",
    );
  });

  it("shows provider actions for a provider with a pending booking", async () => {
    useAuthStore.mockImplementation((selector) =>
      selector({
        user: provider,
      }),
    );

    getBookingById.mockResolvedValue({
      data: createBooking("pending"),
    });

    render(<BookingDetails />);

    expect(
      await screen.findByRole("button", {
        name: "Confirm Booking",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Reject Booking",
      }),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Cancel Booking",
      }),
    ).not.toBeInTheDocument();
  });

  it("confirms a pending booking", async () => {
    const user = userEvent.setup();

    useAuthStore.mockImplementation((selector) =>
      selector({
        user: provider,
      }),
    );

    getBookingById.mockResolvedValue({
      data: createBooking("pending"),
    });

    confirmBooking.mockResolvedValue({
      data: createBooking("confirmed"),
    });

    render(<BookingDetails />);

    await user.click(
      await screen.findByRole("button", {
        name: "Confirm Booking",
      }),
    );

    expect(confirmBooking).toHaveBeenCalledWith("booking-123");

    expect(await screen.findByText("confirmed")).toBeInTheDocument();
  });

  it("rejects a pending booking", async () => {
    const user = userEvent.setup();

    useAuthStore.mockImplementation((selector) =>
      selector({
        user: provider,
      }),
    );

    getBookingById.mockResolvedValue({
      data: createBooking("pending"),
    });

    rejectBooking.mockResolvedValue({
      data: createBooking("rejected"),
    });

    render(<BookingDetails />);

    await user.click(
      await screen.findByRole("button", {
        name: "Reject Booking",
      }),
    );

    expect(rejectBooking).toHaveBeenCalledWith("booking-123");

    expect(await screen.findByText("rejected")).toBeInTheDocument();
  });

  it("shows Mark as Completed for a provider with a confirmed booking", async () => {
    useAuthStore.mockImplementation((selector) =>
      selector({
        user: provider,
      }),
    );

    getBookingById.mockResolvedValue({
      data: createBooking("confirmed"),
    });

    render(<BookingDetails />);

    expect(
      await screen.findByRole("button", {
        name: "Mark as Completed",
      }),
    ).toBeInTheDocument();
  });

  it("completes a confirmed booking", async () => {
    const user = userEvent.setup();

    useAuthStore.mockImplementation((selector) =>
      selector({
        user: provider,
      }),
    );

    getBookingById.mockResolvedValue({
      data: createBooking("confirmed"),
    });

    completeBooking.mockResolvedValue({
      data: createBooking("completed"),
    });

    render(<BookingDetails />);

    await user.click(
      await screen.findByRole("button", {
        name: "Mark as Completed",
      }),
    );

    expect(completeBooking).toHaveBeenCalledWith("booking-123");

    expect(await screen.findByText("completed")).toBeInTheDocument();
  });

  it("shows action errors when a booking action fails", async () => {
    const user = userEvent.setup();

    useAuthStore.mockImplementation((selector) =>
      selector({
        user: provider,
      }),
    );

    getBookingById.mockResolvedValue({
      data: createBooking("pending"),
    });

    confirmBooking.mockRejectedValue({
      response: {
        data: {
          message: "Not authorized",
        },
      },
    });

    render(<BookingDetails />);

    await user.click(
      await screen.findByRole("button", {
        name: "Confirm Booking",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Not authorized",
    );
  });
});

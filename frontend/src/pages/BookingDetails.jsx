import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  cancelBooking,
  completeBooking,
  confirmBooking,
  getBookingById,
  rejectBooking,
} from "../services/bookingApi";
import { createReview } from "../services/reviewApi";

import { useAuthStore } from "../stores/authStore";

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const [booking, setBooking] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getBookingById(id);
        console.log("Booking Details Response:", response.data); // Debugging line
        setBooking(response.data);
      } catch (error) {
        setError(error.response?.data?.message || "Failed to load booking.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id]);

  const handleConfirm = async () => {
    try {
      setActionLoading(true);
      setActionError("");

      const response = await confirmBooking(id);

      setBooking(response.data);
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Failed to confirm booking.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      setActionLoading(true);
      setActionError("");

      const response = await rejectBooking(id);

      setBooking(response.data);
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Failed to reject booking.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      const response = await cancelBooking(id);

      setBooking(response.data);
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Failed to cancel booking.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      setActionLoading(true);
      setActionError("");

      const response = await completeBooking(id);

      setBooking(response.data);
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Failed to complete booking.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();

    try {
      setReviewLoading(true);
      setReviewError("");
      setReviewSuccess("");

      await createReview({
        booking: booking._id,
        rating: Number(rating),
        comment,
      });

      setReviewSuccess("Review submitted successfully.");
      setComment("");
      setRating(5);
    } catch (error) {
      setReviewError(
        error.response?.data?.message || "Failed to submit review.",
      );
    } finally {
      setReviewLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <p className="mx-auto max-w-4xl text-gray-600">Loading booking...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <section className="mx-auto max-w-4xl">
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
          >
            {error}
          </p>

          <button
            type="button"
            onClick={handleBack}
            className="mt-4 font-medium text-gray-900 underline"
          >
            ← Back
          </button>
        </section>
      </main>
    );
  }

  if (!booking) {
    return null;
  }

  const isCustomer = booking.customer._id === user?._id;

  const isProvider = booking.service.provider?._id?.toString() === user?._id;

  const customerName = `${booking.customer.firstname} ${booking.customer.lastname}`;

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <section className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={handleBack}
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          ← Back
        </button>

        <header className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
            HOMEFIX
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Booking Details
          </h1>

          <p className="mt-2 text-gray-600">
            Review the details of this booking.
          </p>
        </header>

        <article className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="p-8">
            {/* Booking Status */}
            <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-start">
              <div>
                <p className="text-sm font-medium text-gray-500">Service</p>

                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  {booking.service.title}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {booking.service.category}
                </p>
              </div>

              <span className="self-start rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold capitalize text-gray-700">
                {booking.status}
              </span>
            </div>

            {/* Service Information */}
            <section className="mt-8">
              <h3 className="text-lg font-semibold text-gray-900">
                Service Information
              </h3>

              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Description
                  </p>

                  <p className="mt-1 text-gray-700">
                    {booking.service.description}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Location</p>

                  <p className="mt-1 text-gray-700">
                    📍 {booking.service.location}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Price</p>

                  <p className="mt-1 text-xl font-bold text-gray-900">
                    ₱{booking.service.price}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Scheduled Date
                  </p>

                  <p className="mt-1 text-gray-700">
                    {new Date(booking.scheduledDate).toLocaleString()}
                  </p>
                </div>
              </div>
            </section>

            {/* People */}
            <section className="mt-8 border-t border-gray-100 pt-8">
              <h3 className="text-lg font-semibold text-gray-900">
                Booking Participants
              </h3>

              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                <div className="rounded-lg bg-gray-50 p-5">
                  <p className="text-sm font-medium text-gray-500">Customer</p>

                  <p className="mt-1 font-semibold text-gray-900">
                    {customerName}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-5">
                  <p className="text-sm font-medium text-gray-500">Provider</p>

                  <p className="mt-1 font-semibold text-gray-900">
                    {booking.service.provider.firstname}{" "}
                    {booking.service.provider.lastname}
                  </p>
                </div>
              </div>
            </section>

            {/* Current User Context */}
            <section className="mt-8 border-t border-gray-100 pt-8">
              <p className="text-sm text-gray-500">
                You are viewing this booking as:
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {isCustomer
                  ? "Customer"
                  : isProvider
                    ? "Provider"
                    : "Participant"}
              </p>
            </section>
            {isCustomer && booking.status === "completed" && (
              <div className="mt-8 border-t border-gray-100 pt-8">
                <h2 className="text-xl font-bold text-gray-900">
                  Leave a Review
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  Tell others about your experience with this service.
                </p>

                {reviewError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
                  >
                    {reviewError}
                  </p>
                )}

                {reviewSuccess && (
                  <p
                    role="status"
                    className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700"
                  >
                    {reviewSuccess}
                  </p>
                )}

                <form onSubmit={handleReviewSubmit} className="mt-6 space-y-5">
                  <div>
                    <label
                      htmlFor="rating"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Rating
                    </label>

                    <select
                      id="rating"
                      value={rating}
                      onChange={(event) => setRating(event.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-200"
                    >
                      <option value="5">5 — Excellent</option>
                      <option value="4">4 — Very good</option>
                      <option value="3">3 — Good</option>
                      <option value="2">2 — Fair</option>
                      <option value="1">1 — Poor</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="comment"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Comment
                    </label>

                    <textarea
                      id="comment"
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      required
                      maxLength={1000}
                      rows={5}
                      placeholder="Share your experience..."
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-200"
                    />

                    <p className="mt-1 text-right text-xs text-gray-500">
                      {comment.length}/1000
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={reviewLoading}
                    className="rounded-lg bg-gray-900 px-5 py-3 font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {reviewLoading ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              </div>
            )}

            {isProvider && booking.status === "pending" && (
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h2 className="text-lg font-bold text-gray-900">
                  Booking Actions
                </h2>

                {actionError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
                  >
                    {actionError}
                  </p>
                )}

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={actionLoading}
                    className="rounded-lg bg-gray-900 px-5 py-3 font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {actionLoading ? "Updating..." : "Confirm Booking"}
                  </button>

                  <button
                    type="button"
                    onClick={handleReject}
                    disabled={actionLoading}
                    className="rounded-lg border border-red-300 px-5 py-3 font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {actionLoading ? "Updating..." : "Reject Booking"}
                  </button>
                </div>
              </div>
            )}
            {isProvider && booking.status === "confirmed" && (
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h2 className="text-lg font-bold text-gray-900">
                  Booking Actions
                </h2>

                {actionError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
                  >
                    {actionError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleComplete}
                  disabled={actionLoading}
                  className="mt-4 rounded-lg bg-gray-900 px-5 py-3 font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading ? "Completing..." : "Mark as Completed"}
                </button>
              </div>
            )}
            {isCustomer && booking.status === "pending" && (
              <div className="mt-8 border-t border-gray-100 pt-6">
                <h2 className="text-lg font-bold text-gray-900">
                  Booking Actions
                </h2>

                {actionError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
                  >
                    {actionError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={actionLoading}
                  className="mt-4 rounded-lg border border-red-300 px-5 py-3 font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading ? "Cancelling..." : "Cancel Booking"}
                </button>
              </div>
            )}
          </div>
        </article>
      </section>
    </main>
  );
}

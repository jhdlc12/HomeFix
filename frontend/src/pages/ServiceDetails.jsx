import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { deleteService, getServiceById } from "../services/serviceApi";
import { createBooking } from "../services/bookingApi";
import { getServiceReviews } from "../services/reviewApi";
import { useAuthStore } from "../stores/authStore";

export default function ServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [scheduledDate, setScheduledDate] = useState("");
  const [booking, setBooking] = useState(false);

  const [error, setError] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getServiceById(id);

        setService(response.data);
      } catch (error) {
        setError(error.response?.data?.message || "Failed to load service.");
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);

        const response = await getServiceReviews(id);

        setReviews(response.data);
        setAverageRating(response.averageRating);
        setReviewCount(response.reviewCount);
      } catch {
        // Reviews should not prevent the service page from loading.
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id]);
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);
      setError("");

      await deleteService(id);

      navigate("/dashboard");
    } catch (error) {
      setError(error.response?.data?.message || "Failed to delete service.");
    } finally {
      setDeleting(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleBooking = async (event) => {
    event.preventDefault();

    try {
      setBooking(true);
      setBookingError("");
      setBookingSuccess("");

      await createBooking({
        service: id,
        scheduledDate,
      });

      setBookingSuccess("Booking request created successfully.");
      setScheduledDate("");
    } catch (error) {
      setBookingError(
        error.response?.data?.message || "Failed to create booking.",
      );
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <p className="mx-auto max-w-4xl text-gray-600">Loading service...</p>
      </main>
    );
  }

  if (error && !service) {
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
            className="mt-4 inline-block font-medium text-gray-900 underline"
          >
            ← Back
          </button>
        </section>
      </main>
    );
  }

  if (!service) {
    return null;
  }

  const providerName = `${service.provider.firstname} ${service.provider.lastname}`;

  const isOwner = user?._id === service.provider._id;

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

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
          >
            {error}
          </p>
        )}

        <article className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-700">
                  {service.category}
                </span>

                <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900">
                  {service.title}
                </h1>
              </div>

              <div className="flex flex-col gap-3 sm:items-end">
                <span
                  className={`self-start rounded-full px-3 py-1 text-sm font-medium ${
                    service.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {service.isActive ? "Available" : "Unavailable"}
                </span>

                {isOwner && (
                  <div className="flex gap-3">
                    <Link
                      to={`/services/${service._id}/edit`}
                      className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                    >
                      Edit Service
                    </Link>

                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={deleting}
                      className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deleting ? "Deleting..." : "Delete Service"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <p className="mt-6 text-lg leading-8 text-gray-600">
              {service.description}
            </p>

            <div className="mt-8 grid gap-6 border-t border-gray-100 pt-6 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-gray-500">Price</p>

                <p className="mt-1 text-2xl font-bold text-gray-900">
                  ₱{service.price}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Location</p>

                <p className="mt-1 text-gray-900">📍 {service.location}</p>
              </div>
            </div>

            <div className="mt-8 border-t border-gray-100 pt-6">
              <p className="text-sm font-medium text-gray-500">Provider</p>

              <p className="mt-2 text-lg font-semibold text-gray-900">
                {providerName}
              </p>
            </div>

            {!isOwner && service.isActive && (
              <div className="mt-8 border-t border-gray-100 pt-8">
                <h2 className="text-xl font-bold text-gray-900">
                  Book this service
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  Choose a date and time for your booking request.
                </p>

                <form onSubmit={handleBooking} className="mt-6">
                  {bookingError && (
                    <p
                      role="alert"
                      className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
                    >
                      {bookingError}
                    </p>
                  )}

                  {bookingSuccess && (
                    <p
                      role="status"
                      className="mb-4 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700"
                    >
                      {bookingSuccess}
                    </p>
                  )}

                  <div>
                    <label
                      htmlFor="scheduledDate"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Scheduled date and time
                    </label>

                    <input
                      id="scheduledDate"
                      name="scheduledDate"
                      type="datetime-local"
                      value={scheduledDate}
                      onChange={(event) => setScheduledDate(event.target.value)}
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-200"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={booking}
                    className="mt-4 w-full rounded-lg bg-gray-900 px-6 py-3 font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {booking ? "Booking..." : "Book Service"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </article>
      </section>
      <section className="mt-8 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Customer feedback
            </p>

            <h2 className="mt-1 text-2xl font-bold text-gray-900">Reviews</h2>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-2xl font-bold text-gray-900">
              {averageRating?.toFixed(1)} / 5.0
            </p>

            <p className="text-sm text-gray-500">
              {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
            </p>
          </div>
        </div>

        {reviewsLoading ? (
          <p className="mt-8 text-gray-600">Loading reviews...</p>
        ) : reviews?.length === 0 ? (
          <p className="mt-8 text-gray-600">No reviews yet.</p>
        ) : (
          <div className="mt-8 divide-y divide-gray-100">
            {reviews?.map((review) => (
              <article key={review._id} className="py-6 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-semibold text-gray-900">
                    {review.customer.firstname} {review.customer.lastname}
                  </p>

                  <p className="text-sm font-medium text-gray-700">
                    {review.rating} / 5
                  </p>
                </div>

                <p className="mt-3 leading-7 text-gray-600">{review.comment}</p>

                <p className="mt-3 text-xs text-gray-400">
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getBookingById } from "../services/bookingApi";
import { useAuthStore } from "../stores/authStore";

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const [booking, setBooking] = useState(null);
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

  const isProvider = booking.service.provider === user?._id;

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
          </div>
        </article>
      </section>
    </main>
  );
}

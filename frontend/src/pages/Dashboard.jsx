import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuthStore } from "../stores/authStore";
import { getMe } from "../services/userApi";
import { getMyBookings, getProviderBookings } from "../services/bookingApi";
import { getMyServices } from "../services/serviceApi";

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const setUser = useAuthStore((state) => state.setUser);

  const [bookings, setBookings] = useState([]);
  const [providerBookings, setProviderBookings] = useState([]);
  const [services, setServices] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const isAuthenticated = Boolean(accessToken);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [
          userResponse,
          bookingsResponse,
          servicesResponse,
          providerBookingsResponse,
        ] = await Promise.all([
          getMe(),
          getMyBookings(),
          getMyServices(),
          getProviderBookings(),
        ]);

        setUser(userResponse.data);
        setBookings(bookingsResponse.data);
        setServices(servicesResponse.data);
        setProviderBookings(providerBookingsResponse.data);
      } catch (error) {
        setError(
          error.response?.data?.message || "Failed to load dashboard data.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (accessToken) {
      loadDashboard();
    }
  }, [accessToken, setUser]);

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <section className="mx-auto max-w-5xl">
        {/* Dashboard Header */}
        <header>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
            HOMEFIX
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">Dashboard</h1>

          <p className="mt-2 text-gray-600">
            Welcome, {user?.firstname || "User"}.
          </p>

          {user?.email && (
            <p className="mt-1 text-sm text-gray-500">{user.email}</p>
          )}
        </header>

        {isLoading && (
          <div className="mt-8 rounded-lg bg-white p-6 shadow-sm">
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        )}

        {error && (
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-6">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {!isLoading && !error && (
          <>
            {/* My Bookings */}
            <section className="mt-12">
              <div className="mb-5 flex items-end justify-between gap-4 border-b border-gray-200 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
                    Customer
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-gray-900">
                    My Bookings
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Services you have requested from providers.
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-gray-900 px-3 py-1 text-sm font-semibold text-white">
                  {bookings.length}
                </span>
              </div>

              {bookings.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
                  <p className="text-gray-600">
                    You don't have any bookings yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <Link
                      key={booking._id}
                      to={`/bookings/${booking._id}`}
                      className="block rounded-lg bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {booking.service.title}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            {booking.service.category}
                          </p>
                        </div>

                        <span
                          className={`self-start rounded-full bg-gray-100 px-3 py-1 text-sm font-medium capitalize text-gray-700 ${
                            booking.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : booking.status === "confirmed"
                                ? "bg-green-100 text-green-700"
                                : booking.status === "completed"
                                  ? "bg-blue-100 text-blue-700"
                                  : booking.status === "rejected"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-3 text-sm text-gray-600 sm:grid-cols-3">
                        <p>
                          <span className="font-medium text-gray-900">
                            Location:
                          </span>{" "}
                          {booking.service.location}
                        </p>

                        <p>
                          <span className="font-medium text-gray-900">
                            Price:
                          </span>{" "}
                          ₱{booking.service.price}
                        </p>

                        <p>
                          <span className="font-medium text-gray-900">
                            Scheduled:
                          </span>{" "}
                          {new Date(booking.scheduledDate).toLocaleString()}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Provider Bookings */}
            <section className="mt-14">
              <div className="mb-5 flex items-end justify-between gap-4 border-b border-gray-200 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
                    Provider
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-gray-900">
                    Bookings for My Services
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Customers who have requested your services.
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-gray-900 px-3 py-1 text-sm font-semibold text-white">
                  {providerBookings.length}
                </span>
              </div>

              {providerBookings.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
                  <p className="text-gray-600">
                    No customers have booked your services yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {providerBookings.map((booking) => (
                    <Link
                      key={booking._id}
                      to={`/bookings/${booking._id}`}
                      className="block rounded-lg bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {booking.service.title}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            Customer: {booking.customer.firstname}{" "}
                            {booking.customer.lastname}
                          </p>
                        </div>

                        <span
                          className={`self-start rounded-full bg-gray-100 px-3 py-1 text-sm font-medium capitalize text-gray-700 ${
                            booking.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : booking.status === "confirmed"
                                ? "bg-green-100 text-green-700"
                                : booking.status === "completed"
                                  ? "bg-blue-100 text-blue-700"
                                  : booking.status === "rejected"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <div className="mt-5 grid gap-3 text-sm text-gray-600 sm:grid-cols-3">
                        <p>
                          <span className="font-medium text-gray-900">
                            Location:
                          </span>{" "}
                          {booking.service.location}
                        </p>

                        <p>
                          <span className="font-medium text-gray-900">
                            Price:
                          </span>{" "}
                          ₱{booking.service.price}
                        </p>

                        <p>
                          <span className="font-medium text-gray-900">
                            Scheduled:
                          </span>{" "}
                          {new Date(booking.scheduledDate).toLocaleString()}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* My Services */}
            <section className="mt-14">
              <div className="mb-5 flex items-end justify-between gap-4 border-b border-gray-200 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
                    Provider
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-gray-900">
                    My Services
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Services you provide to customers.
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-gray-900 px-3 py-1 text-sm font-semibold text-white">
                  {services.length}
                </span>
              </div>

              {services.length === 0 ? (
                <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
                  <p className="text-gray-600">
                    You haven't created any services yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {services.map((service) => (
                    <Link
                      key={service._id}
                      to={`/services/${service._id}`}
                      className="block rounded-lg bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row">
                        <div>
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            {service.category}
                          </span>

                          <h3 className="mt-3 text-lg font-semibold text-gray-900">
                            {service.title}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            {service.location}
                          </p>
                        </div>

                        <p className="text-lg font-bold text-gray-900">
                          ₱{service.price}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {!isAuthenticated && !isLoading && (
          <p className="mt-6 text-sm text-gray-500">
            You are not authenticated.
          </p>
        )}
      </section>
    </main>
  );
}

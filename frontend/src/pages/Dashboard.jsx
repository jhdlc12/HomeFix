import { useEffect, useState } from "react";

import { useAuthStore } from "../stores/authStore";
import { getMe } from "../services/userApi";
import { getMyBookings } from "../services/bookingApi";

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const setUser = useAuthStore((state) => state.setUser);

  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const isAuthenticated = Boolean(accessToken);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [userResponse, bookingsResponse] = await Promise.all([
          getMe(),
          getMyBookings(),
        ]);

        setUser(userResponse.data);
        setBookings(bookingsResponse.data);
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
        <header>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>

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
            <section className="mt-8 rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">
                My Bookings
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {bookings.length} booking
                {bookings.length !== 1 ? "s" : ""}
              </p>
            </section>

            {bookings.length === 0 ? (
              <section className="mt-6 rounded-lg bg-white p-6 text-center shadow-sm">
                <p className="text-gray-600">
                  You don't have any bookings yet.
                </p>
              </section>
            ) : (
              <section className="mt-6 space-y-4">
                {bookings.map((booking) => (
                  <article
                    key={booking._id}
                    className="rounded-lg bg-white p-6 shadow-sm"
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

                      <span className="self-start rounded-full bg-gray-100 px-3 py-1 text-sm font-medium capitalize text-gray-700">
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
                  </article>
                ))}
              </section>
            )}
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

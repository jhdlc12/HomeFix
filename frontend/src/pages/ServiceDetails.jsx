import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getServiceById } from "../services/serviceApi";

export default function ServiceDetails() {
  const { id } = useParams();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <p className="mx-auto max-w-4xl text-gray-600">Loading service...</p>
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

          <Link
            to="/"
            className="mt-4 inline-block font-medium text-gray-900 underline"
          >
            ← Back to services
          </Link>
        </section>
      </main>
    );
  }

  if (!service) {
    return null;
  }

  const providerName = `${service.provider.firstname} ${service.provider.lastname}`;

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <section className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          ← Back to services
        </Link>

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

              <span
                className={`self-start rounded-full px-3 py-1 text-sm font-medium ${
                  service.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {service.isActive ? "Available" : "Unavailable"}
              </span>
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
          </div>
        </article>
      </section>
    </main>
  );
}

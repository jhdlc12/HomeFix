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
          <p role="alert" className="text-red-600">
            {error}
          </p>

          <Link
            to="/"
            className="mt-4 inline-block font-medium text-gray-900 underline"
          >
            Back to services
          </Link>
        </section>
      </main>
    );
  }

  if (!service) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <section className="mx-auto max-w-4xl">
        <Link
          to="/"
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          ← Back to services
        </Link>

        <article className="mt-6 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          <span className="text-sm font-medium text-gray-500">
            {service.category}
          </span>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            {service.title}
          </h1>

          <p className="mt-4 text-gray-600">{service.description}</p>

          <div className="mt-8 space-y-3 border-t border-gray-100 pt-6">
            <p className="text-gray-700">📍 {service.location}</p>

            <p className="text-2xl font-bold text-gray-900">₱{service.price}</p>
          </div>
        </article>
      </section>
    </main>
  );
}

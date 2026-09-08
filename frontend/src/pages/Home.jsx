import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import ServiceCard from "../components/ServiceCard";
import { getServices } from "../services/serviceApi";

const categories = ["House Cleaning", "Plumbing", "Electrical", "Landscaping"];

export default function Home() {
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getServices({
          search: submittedSearch || undefined,
          category: category || undefined,
        });

        setServices(response.data);
      } catch (error) {
        setError("Failed to load services.");
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [submittedSearch, category]);

  const handleSearch = () => {
    setSubmittedSearch(search.trim());
  };

  const handleCategoryChange = (selectedCategory) => {
    setCategory((currentCategory) =>
      currentCategory === selectedCategory ? "" : selectedCategory,
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main>
        <section className="bg-gray-900 px-6 py-20 text-white">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-gray-400">
              HOMEFIX
            </p>

            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Find trusted services for your home
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-gray-300">
              Connect with local service providers for your home needs.
            </p>

            <div className="mt-8">
              <SearchBar
                value={search}
                onChange={setSearch}
                onSearch={handleSearch}
              />
            </div>
          </div>
        </section>

        <section className="border-b border-gray-200 bg-white px-6 py-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-2xl font-bold text-gray-900">
              Popular Categories
            </h2>

            <div className="mt-5 flex flex-wrap gap-3">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                    category === item
                      ? "border-gray-900 bg-gray-900 text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:border-gray-900 hover:text-gray-900"
                  }`}
                  onClick={() => handleCategoryChange(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-12">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">
                EXPLORE
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                Featured Services
              </h2>
            </div>

            {loading && <p className="text-gray-600">Loading services...</p>}

            {error && (
              <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>
            )}

            {!loading && !error && services.length === 0 && (
              <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600">
                No services found.
              </p>
            )}

            {!loading && !error && services.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <ServiceCard
                    key={service._id}
                    title={service.title}
                    description={service.description}
                    category={service.category}
                    location={service.location}
                    price={service.price}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

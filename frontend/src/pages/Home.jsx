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
    <>
      <Navbar />

      <main>
        <section className="hero">
          <div className="hero-content">
            <p className="hero-label">HOMEFIX</p>

            <h1>Find trusted services for your home</h1>

            <p className="hero-description">
              Connect with local service providers for your home needs.
            </p>

            <SearchBar
              value={search}
              onChange={setSearch}
              onSearch={handleSearch}
            />
          </div>
        </section>

        <section className="categories">
          <div className="section-container">
            <h2>Popular Categories</h2>

            <div className="category-list">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={category === item ? "active" : ""}
                  onClick={() => handleCategoryChange(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="featured-services">
          <div className="section-container">
            <div className="section-heading">
              <div>
                <p className="section-label">EXPLORE</p>
                <h2>Featured Services</h2>
              </div>
            </div>

            {loading && <p>Loading services...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && services.length === 0 && (
              <p>No services found.</p>
            )}

            {!loading && !error && services.length > 0 && (
              <div className="service-grid">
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
    </>
  );
}
